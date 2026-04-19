import { app } from "./app.ts";
import "./features/foods/foods.controller.ts";
import "./features/ingredients/ingredients.controller.ts";

Deno.serve(app.fetch);
