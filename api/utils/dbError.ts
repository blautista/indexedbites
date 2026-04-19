import { DrizzleError, DrizzleQueryError } from "drizzle-orm";
import { DatabaseError } from "pg";
import { err, ok, Result } from "./result.ts";

export type DbError = {
  code?: string;
  message: string;
  constraint: string | null;
};

// Defines the shape of the error handler functions
type ErrorHandler = (
  error: DatabaseError,
) => DbError;

export const DbErrorCodes = {
  UNIQUE_CONSTRAINT: "23505",
};

// Maps PostgreSQL error codes to specific handler functions
const PostgresErrorHandlers: Record<string, ErrorHandler> = {
  [DbErrorCodes.UNIQUE_CONSTRAINT]: (error) => ({
    message: "A duplicate entry was found for a unique field.",
    constraint: error.constraint || null,
    code: error.code,
  }),
};

/**
 * Extracts a user-friendly message and constraint from a Drizzle ORM error.
 * @param error The error object from Drizzle.
 * @returns An object with the main error message and constraint name (if applicable).
 */
export function getDbErrorMessage(
  error: unknown,
): DbError {
  if (
    error instanceof DrizzleQueryError && error.cause instanceof DatabaseError
  ) {
    const originalError = error.cause;
    const handler = PostgresErrorHandlers[originalError.code ?? "default"];

    if (handler) {
      return handler(originalError);
    }

    // Default case for any other unhandled DatabaseError
    return {
      message: `A database error occurred: ${originalError.message}`,
      constraint: null,
    };
  }

  // Fallback for generic Drizzle errors or other Error instances
  if (error instanceof DrizzleError || error instanceof Error) {
    return {
      message: error.message || "An unexpected error occurred.",
      constraint: null,
    };
  }

  // Final fallback for unknown error types
  return { message: "An unknown error occurred.", constraint: null };
}

export async function withDbResult<T>(
  promise: () => Promise<T>,
): Promise<Result<T, DbError>> {
  try {
    return ok(await promise());
  } catch (e) {
    console.error(e);
    return err(getDbErrorMessage(e));
  }
}
