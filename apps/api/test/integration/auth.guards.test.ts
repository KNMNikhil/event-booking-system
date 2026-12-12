import express from 'express';
import { SignJWT } from 'jose';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { authenticate, requireRole } from '../../src/middleware/authenticate';
import { errorHandler } from '../../src/middleware/errorHandler';
import { createTokenService } from '../../src/modules/auth/token';
import { createUserRepository } from '../../src/modules/auth/user.repository';
import { createTestContext, testConfig, type TestContext } from '../helpers/testApp';
import { createUser } from '../helpers/factories';

/** The guards are tested on a throwaway route so they can be proven before any real one exists. */
describe('authentication and role guards', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestContext();
  });
  afterAll(() => ctx.close());

  const guarded = () => {
    const tokens = createTokenService(ctx.config.jwtSecret, ctx.clock);
    const app = express();
    app.use(authenticate(tokens, createUserRepository(ctx.db)));
    app.get('/me', (_req, res) => void res.json(res.locals.auth));
    app.get('/admin', requireRole('admin'), (_req, res) => void res.json({ ok: true }));
    app.use(errorHandler);
    return { app, tokens };
  };

  it('accepts a valid bearer token', async () => {
    const { app, tokens } = guarded();
    const user = await createUser(ctx);

    const res = await request(app)
      .get('/me')
      .auth(await tokens.issue(user), { type: 'bearer' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ userId: user.id, role: 'user' });
  });

  it.each([
    ['no header', undefined],
    ['a non-bearer header', 'Basic abc'],
    ['a malformed token', 'Bearer not.a.token'],
  ])('rejects a request with %s', async (_label, header) => {
    const { app } = guarded();
    const req = request(app).get('/me');
    const res = await (header ? req.set('Authorization', header) : req);

    expect(res.status).toBe(401);
  });

  it('rejects a token signed with another secret', async () => {
    const { app } = guarded();
    const user = await createUser(ctx);
    const forged = await new SignJWT({ role: 'admin' })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(user.id)
      .setExpirationTime('1h')
      .sign(new TextEncoder().encode(testConfig.jwtSecret.replace('test', 'evil')));

    const res = await request(app).get('/admin').auth(forged, { type: 'bearer' });

    expect(res.status).toBe(401);
  });

  it('rejects an expired token', async () => {
    const { app, tokens } = guarded();
    const token = await tokens.issue(await createUser(ctx));
    ctx.clock.set('2027-02-15T10:00:00.000Z');

    const res = await request(app).get('/me').auth(token, { type: 'bearer' });

    expect(res.status).toBe(401);
  });

  it('rejects a token whose user no longer exists', async () => {
    const { app, tokens } = guarded();
    const token = await tokens.issue({ id: '00000000-0000-4000-8000-000000000000', role: 'user' });

    const res = await request(app).get('/me').auth(token, { type: 'bearer' });

    expect(res.status).toBe(401);
  });

  it('forbids a normal user from an admin route, even if their token claims admin', async () => {
    const { app, tokens } = guarded();
    const user = await createUser(ctx);
    const token = await tokens.issue({ id: user.id, role: 'admin' });

    const res = await request(app).get('/admin').auth(token, { type: 'bearer' });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('lets an admin through', async () => {
    const { app, tokens } = guarded();
    const admin = await createUser(ctx, { role: 'admin' });

    const res = await request(app)
      .get('/admin')
      .auth(await tokens.issue(admin), { type: 'bearer' });

    expect(res.status).toBe(200);
  });
});
