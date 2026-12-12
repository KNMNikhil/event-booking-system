import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createTestContext, type TestContext } from '../helpers/testApp';

const account = { name: 'Asha Rao', email: 'asha@example.com', password: 'correct-horse' };

describe('POST /api/auth/login', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestContext();
  });
  afterEach(() => ctx.reset());
  afterAll(() => ctx.close());

  const login = (body: object) => ctx.api().post('/api/auth/login').send(body);
  const register = () => ctx.api().post('/api/auth/register').send(account);

  it('returns a token and the user for the right credentials', async () => {
    await register();
    const res = await login({ email: 'ASHA@example.com', password: account.password });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ email: account.email, role: 'user' });
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    await register();
    const wrongPassword = await login({ email: account.email, password: 'wrong-password' });
    const unknownEmail = await login({ email: 'who@example.com', password: account.password });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body).toEqual(unknownEmail.body);
    expect(wrongPassword.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('rejects a request without a password', async () => {
    const res = await login({ email: account.email });
    expect(res.status).toBe(400);
  });

  it('limits repeated attempts to slow down password guessing', async () => {
    const strict = await createTestContext({ config: { authRateLimit: 2 } });
    const attempt = () =>
      strict.api().post('/api/auth/login').send({ email: account.email, password: 'guess' });

    await attempt();
    await attempt();
    const blocked = await attempt();

    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('TOO_MANY_REQUESTS');
    await strict.close();
  });
});
