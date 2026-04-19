import { sql } from "drizzle-orm";
import { db } from "../../db/db.ts";
import { foods } from "../../db/schema.ts";
import { withDbResult } from "../../utils/dbError.ts";

export function queryFoodNames(query?: string) {
  return withDbResult(() =>
    db
      .select({
        id: foods.id,
        name: foods.name,
        score: sql<number>`word_similarity(${query}, ${foods.name})`,
      })
      .from(foods)
      .where(
        sql`${query} <% ${foods.name}`,
      )
      .orderBy(sql`
      ${foods.foundation} DESC,
      word_similarity(${query}, split_part(${foods.name}, ',', 1)) DESC,
      word_similarity(${query}, ${foods.name}) DESC
    `)
      .limit(20)
  );
}
