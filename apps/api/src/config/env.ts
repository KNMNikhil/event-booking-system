import { z } from 'zod';
import type { AppConfig } from '../app';

const envSchema = z
  .object({
    NODE_ENV: z.string().default('development'),
    DATABASE_URL: z.string().optional(),
    JWT_SECRET: z
      .string('JWT_SECRET is required.')
      .min(32, 'JWT_SECRET must be at least 32 characters.'),
    PORT: z.coerce.number().int().default(4000),
    BCRYPT_COST: z.coerce.number().int().min(4).max(15).default(12),
    AUTH_RATE_LIMIT: z.coerce.number().int().min(1).default(20),
    LOG_LEVEL: z.enum(['silent', 'info', 'error']).default('info'),
  })
  .refine((env) => env.NODE_ENV !== 'production' || env.DATABASE_URL, {
    message: 'DATABASE_URL is required in production.',
  });

export interface Env {
  /** Unset means "use the embedded PostgreSQL". */
  databaseUrl: string | undefined;
  port: number;
  config: AppConfig;
}

/** Reads and validates configuration once at start-up, failing loudly if something is wrong. */
export function loadEnv(source: Record<string, string | undefined>): Env {
  // `KEY=` in a .env file means "not set".
  const present = Object.fromEntries(Object.entries(source).filter(([, value]) => value));
  const result = envSchema.safeParse(present);
  if (!result.success) {
    const problems = result.error.issues.map((issue) => issue.message).join(' ');
    throw new Error(`Invalid environment: ${problems}`);
  }
  const env = result.data;
  return {
    databaseUrl: env.DATABASE_URL,
    port: env.PORT,
    config: {
      jwtSecret: env.JWT_SECRET,
      bcryptCost: env.BCRYPT_COST,
      authRateLimit: env.AUTH_RATE_LIMIT,
      logLevel: env.LOG_LEVEL,
    },
  };
}
