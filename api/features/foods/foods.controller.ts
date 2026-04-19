import { app } from "../../app.ts";
import { queryFoodNames } from "./foods.service.ts";

app.get("/foods/:query", async (c) => {
  const query = c.req.param("query");

  if (!query || query.length < 3) {
    return c.json({ message: "query too short" }, {
      status: 400,
    });
  }

  const result = await queryFoodNames(query);

  if (!result.ok) {
    return new Response(null, { status: 500 });
  }

  return c.json(result.data);
});
