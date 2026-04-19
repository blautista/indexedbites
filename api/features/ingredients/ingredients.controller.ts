import { createInsertSchema } from "drizzle-zod";
import { app } from "../../app.ts";
import { ingredients } from "../../db/schema.ts";
import {
  BadRequestError,
  DuplicateError,
  ServerError,
} from "../../utils/serviceErrors.ts";
import { getAllIngredients, insertIngredient } from "./ingredients.service.ts";

app.get("/ingredients", async (c) => {
  const result = await getAllIngredients();

  if (!result.ok) {
    return c.json(null, { status: 500 });
  }

  return c.json(result.data);
});

const ingredientInsertSchema = createInsertSchema(ingredients);

app.post("/ingredients", async (c) => {
  const values = ingredientInsertSchema.safeParse(await c.req.json());

  if (!values.success) {
    return new Response(null, { status: 400 });
  }

  const result = await insertIngredient(values.data);

  if (!result.ok) {
    return createErrorResponse(result.err);
  }

  return new Response(null, { status: 201 });
});

function createErrorResponse(
  error: BadRequestError | DuplicateError | ServerError,
) {
  switch (error.kind) {
    case "bad_request": {
      return new Response(null, { status: 400 });
    }
    case "duplicate_error": {
      return new Response(null, { status: 409 });
    }
    default: {
      return new Response(null, { status: 500 });
    }
  }
}
