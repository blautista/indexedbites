import { z, ZodType } from "zod/v4";
import { err, ok, Result } from "./result.ts";
import { HonoRequest } from "@hono/hono";

export function formDataStringEntries(data: FormData) {
  return Object.fromEntries(data.entries()) as Record<
    string,
    string | undefined
  >;
}

export async function parseFormData<TFormDataSchema extends ZodType>(
  req: Request | HonoRequest,
  schema: TFormDataSchema,
): Promise<Result<z.core.output<TFormDataSchema>, unknown>> {
  try {
    const formData = await req.formData();
    const data = schema.parse(formDataStringEntries(formData));
    return ok(data);
  } catch (e) {
    return err(e);
  }
}
