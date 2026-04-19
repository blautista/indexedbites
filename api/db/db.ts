import { drizzle } from "drizzle-orm/node-postgres";
import { DATABASE_URL } from "../utils/constants.ts";
import { Pool } from "pg";

export const pool = new Pool({
  connectionString: DATABASE_URL,
});

export const db = drizzle({
  client: pool,
  casing: "snake_case",
});
