// deno-lint-ignore-file no-explicit-any
import { db } from "../db/db.ts";
import { foods } from "../db/schema.ts";

// i dont import with type: json because typescript
// dies trying to infer the type
//
// and i dont feel like typing it
const { SRLegacyFoods } = JSON.parse(Deno.readTextFileSync(
  new URL("../vendor/legacy_foods.json", import.meta.url),
));

const { FoundationFoods } = JSON.parse(Deno.readTextFileSync(
  new URL("../vendor/foundation_foods.json", import.meta.url),
));

type FoodInsert = typeof foods.$inferInsert;

const parsedFoods: FoodInsert[] = [];

const FAT_ID = "204";
const CARBS_ID = "205";
const PROTEINS_ID = "203";
const KCAL_ID = "208";

const allFoods = [...FoundationFoods, ...SRLegacyFoods];

function buildNutrientMap(food: any) {
  const nutrientMap = new Map<string, number>();

  for (const nutrient of food.foodNutrients) {
    nutrientMap.set(nutrient.nutrient.number, nutrient.amount);
  }

  return nutrientMap;
}

function transformFood(food: any): FoodInsert {
  const nutrientMap = buildNutrientMap(food);

  return {
    id: String(food.fdcId),
    name: food.description,
    fat: nutrientMap.get(FAT_ID),
    foundation: food.dataType === "Foundation",
    carbs: nutrientMap.get(CARBS_ID),
    protein: nutrientMap.get(PROTEINS_ID),
    kcal: nutrientMap.get(KCAL_ID),
  };
}

await db.delete(foods);

for (const food of allFoods) {
  parsedFoods.push(transformFood(food));
}

try {
  await db.insert(foods).values(parsedFoods).onConflictDoNothing();
  console.log("inserted " + parsedFoods.length + " foods");
} catch (e) {
  console.error(e);
}
