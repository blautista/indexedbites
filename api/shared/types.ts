import { foods, ingredients } from "../db/schema.ts";

export type Food = typeof ingredients.$inferSelect;
export type FoodInsert = typeof foods.$inferInsert;

export type Ingredient = typeof ingredients.$inferSelect;
export type IngredientInsert = typeof ingredients.$inferInsert;
