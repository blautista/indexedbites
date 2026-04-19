import { sql } from "drizzle-orm";
import { db } from "../../db/db.ts";
import { ingredients } from "../../db/schema.ts";
import { DbErrorCodes, withDbResult } from "../../utils/dbError.ts";
import { IngredientInsert } from "../../shared/types.ts";
import {
  badRequest,
  BadRequestError,
  ServerError,
  serverError,
} from "../../utils/serviceErrors.ts";
import { err, ok, Result } from "../../utils/result.ts";

export function queryIngredientNames(query?: string) {
  return withDbResult(async () =>
    await db
      .select({
        id: ingredients.id,
        name: ingredients.name,
        score: sql<number>`word_similarity(${query}, ${ingredients.name})`,
      })
      .from(ingredients)
      .where(
        sql`${query} <% ${ingredients.name}`,
      )
      .orderBy(sql`
      word_similarity(${query}, split_part(${ingredients.name}, ',', 1)) DESC,
      word_similarity(${query}, ${ingredients.name}) DESC
    `)
      .limit(20)
  );
}

export async function insertIngredient(
  data: IngredientInsert,
): Promise<Result<null, BadRequestError | ServerError>> {
  const result = await withDbResult(() =>
    db.insert(ingredients).values({
      ...data,
      name: data.name.toLowerCase(),
    })
  );

  if (!result.ok) {
    if (result.err.code === DbErrorCodes.UNIQUE_CONSTRAINT) {
      return err(badRequest());
    }
    // TODO improve
    return err(serverError());
  }

  return ok(null);
}

export function getAllIngredients() {
  return withDbResult(() => db.select().from(ingredients));
}
