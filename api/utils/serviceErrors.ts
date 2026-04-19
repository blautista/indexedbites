// deno-lint-ignore ban-types
export type ServiceError<T extends string, Extra = {}> = { kind: T } & Extra;

export type ServerError = ServiceError<"server_error">;
export function serverError(): ServerError {
  return { kind: "server_error" };
}

export type BadRequestError = ServiceError<"bad_request">;
export function badRequest(): BadRequestError {
  return { kind: "bad_request" };
}

export type DuplicateError = ServiceError<
  "duplicate_error",
  { column?: string }
>;
export function duplicateError(column?: string): DuplicateError {
  return { kind: "duplicate_error", column };
}
