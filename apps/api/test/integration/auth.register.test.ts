import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { schema } from '../../src/db/client';
import { createTestContext, type TestContext } from '../helpers/testApp';

const valid = { name: 'Asha Rao', email: 'asha@example.com', password: 'correct-horse' };

describe('POST /api/auth/register', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestContext();
  });
  afterEach(() => ctx.reset());
  afterAll(() => ctx.close());

  const register = (body: object) => ctx.api().post('/api/auth/register').send(body);

  it('creates a user and returns a token without exposing the password', async () => {
    const res = await register(valid);

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({
      id: expect.any(String),
      name: 'Asha Rao',
      email: 'asha@example.com',
      role: 'user',
    });
  });

  it('stores a password hash, never the password', async () => {
    await register(valid);
    const [user] = await ctx.db.select().from(schema.users);
    expect(user!.passwordHash).not.toContain(valid.password);
    expect(user!.passwordHash).toMatch(/^\$2/);
  });

  it('rejects an email that is already registered, whatever its casing', async () => {
    await register(valid);
    const res = await register({ ...valid, email: '  ASHA@Example.com ' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
  });

  it.each([
    ['a missing name', { ...valid, name: '' }, 'name'],
    ['an invalid email', { ...valid, email: 'not-an-email' }, 'email'],
    ['a short password', { ...valid, password: 'short' }, 'password'],
    ['a password longer than bcrypt can hash', { ...valid, password: 'x'.repeat(73) }, 'password'],
  ])('rejects %s', async (_label, body, field) => {
    const res = await register(body);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details[0].field).toBe(field);
  });

  it('does not let a caller choose their own role', async () => {
    const res = await register({ ...valid, role: 'admin' });

    expect(res.status).toBe(400);
    expect(await ctx.db.select().from(schema.users)).toHaveLength(0);
  });
});
