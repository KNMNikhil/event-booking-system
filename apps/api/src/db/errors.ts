const UNIQUE_VIOLATION = '23505';

/** Drizzle wraps driver errors, so the PostgreSQL error code may be on the cause. */
export function isUniqueViolation(error: unknown): boolean {
  const { code, cause } = (error ?? {}) as { code?: string; cause?: unknown };
  return code === UNIQUE_VIOLATION || (cause !== undefined && isUniqueViolation(cause));
}
