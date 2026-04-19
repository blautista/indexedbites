import { app } from "../../app.ts";
import { assertEquals } from "@std/assert";

import "./ingredients.controller.ts";
import { db, pool } from "../../db/db.ts";
import { ingredients } from "../../db/schema.ts";
import { IngredientInsert } from "../../shared/types.ts";

Deno.test.afterAll(() => {
  pool.end();
});

await db.delete(ingredients);
await db.insert(ingredients).values([
  {
    name: "onion",
    usdaId: "112333",
  },
  {
    name: "carrot",
    usdaId: "112334",
  },
]);

Deno.test("GET /ingredients", async () => {
  const res = await app.request("/ingredients");
  assertEquals(res.status, 200);
  assertEquals((await res.json()).length, 2);
});

Deno.test("POST /ingredients", async () => {
  const body: IngredientInsert = { name: "tomato", usdaId: "123456" };

  const res = await app.request("/ingredients", {
    method: "POST",
    body: JSON.stringify(body),
    headers: new Headers({ "Content-Type": "application/json" }),
  });

  assertEquals(res.status, 201);
  assertEquals((await (await app.request("/ingredients")).json()).length, 3);
});

Deno.test("POST duplicate ingredient", async () => {
  const body: IngredientInsert = { name: "Onion", usdaId: "123456" };

  const res = await app.request("/ingredients", {
    method: "POST",
    body: JSON.stringify(body),
    headers: new Headers({ "Content-Type": "application/json" }),
  });

  assertEquals(res.status, 400);
  assertEquals((await (await app.request("/ingredients")).json()).length, 3);
});
