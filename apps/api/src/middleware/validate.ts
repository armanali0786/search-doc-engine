import type { ZodType } from 'zod';

/** Parses input against a schema; ZodError propagates to the global error handler. */
export function validate<T>(schema: ZodType<T>, input: unknown): T {
  return schema.parse(input);
}
