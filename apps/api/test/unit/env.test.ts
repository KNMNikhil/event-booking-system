import { describe, expect, it } from 'vitest';
import { loadEnv } from '../../src/config/env';

const secret = 'a-secret-that-is-at-least-32-characters';

describe('loadEnv', () => {
  it('applies defaults and treats an empty DATABASE_URL as unset', () => {
    expect(loadEnv({ JWT_SECRET: secret, DATABASE_URL: '' })).toMatchObject({
      databaseUrl: undefined,
      port: 4000,
      config: { jwtSecret: secret, bcryptCost: 12, authRateLimit: 20, logLevel: 'info' },
    });
  });

  it.each([
    ['is missing', {}],
    ['is too short', { JWT_SECRET: 'short' }],
  ])('fails fast when JWT_SECRET %s', (_label, env) => {
    expect(() => loadEnv(env)).toThrow(/JWT_SECRET/);
  });

  it('requires a real database in production', () => {
    expect(() => loadEnv({ JWT_SECRET: secret, NODE_ENV: 'production' })).toThrow(/DATABASE_URL/);
  });
});
