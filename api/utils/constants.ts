export const IS_TEST = Deno.env.get("IS_TEST");

export const DATABASE_URL = IS_TEST
  ? Deno.env.get("DATABASE_URL_TEST")!
  : Deno.env.get("DATABASE_URL")!;

if (!DATABASE_URL) throw new Error("DATABASE_URL environment variable not set");

export const TOKEN_COOKIE_NAME = "token";
