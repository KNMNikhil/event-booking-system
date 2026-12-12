import type { z } from 'zod';
import { ValidationError } from './errors';

/** Validates untrusted input, turning schema failures into a 400 with per-field messages. */
export function parseInput<T extends z.ZodType>(
  schema: T,
  input: unknown,
  code?: string,
): z.output<T> {
  const result = schema.safeParse(input ?? {});
  if (result.success) return result.data;

  const details = result.error.issues.map((issue) => ({
    field: issue.path.join('.') || ('keys' in issue ? String(issue.keys[0]) : 'body'),
    message: issue.message,
  }));
  throw new ValidationError(details[0]!.message, code, details);
}
