import { defineConfig } from "drizzle-kit";
import { DATABASE_URL } from "./utils/constants.ts";

export default defineConfig({
  out: "./drizzle",
  schema: "./db/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: DATABASE_URL,
  },
  casing: "snake_case",
});
