import { existsSync } from 'node:fs';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { schema } from '../../src/db/client';
import { seedDatabase } from '../../src/db/seedData';
import { createTestContext, type TestContext } from '../helpers/testApp';

const accounts = {
  admin: { email: 'admin@example.com', password: 'Admin-demo-2026' },
  user: { email: 'demo@example.com', password: 'Demo-user-2026' },
};

describe('seedDatabase', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestContext();
  });
  afterEach(() => ctx.reset());
  afterAll(() => ctx.close());

  const seed = () => seedDatabase(ctx.db, accounts, ctx.clock, 4);

  it('creates an admin who can sign in, and a normal demo user', async () => {
    await seed();

    const admin = await ctx.api().post('/api/auth/login').send(accounts.admin);
    const user = await ctx.api().post('/api/auth/login').send(accounts.user);

    expect(admin.body.user.role).toBe('admin');
    expect(user.body.user.role).toBe('user');
    expect(user.body.user.name).toBe('Ananya Sharma');
  });

  it('adds the public demo admin when one is given', async () => {
    const demoAdmin = { email: 'admin-demo@example.com', password: 'Demo-admin-2026' };
    await seedDatabase(ctx.db, { ...accounts, demoAdmin }, ctx.clock, 4);

    const res = await ctx.api().post('/api/auth/login').send(demoAdmin);

    expect(res.body.user.role).toBe('admin');
  });

  it('creates events of several categories, led by theatre, including edge cases', async () => {
    await seed();
    const events = await ctx.db.select().from(schema.events);
    const inCategory = (name: string) => events.filter((e) => e.category === name).length;

    expect(inCategory('theatre')).toBeGreaterThan(inCategory('concert'));
    expect(inCategory('concert')).toBeGreaterThan(0);
    expect(inCategory('conference')).toBeGreaterThan(0);
    expect(inCategory('sports')).toBeGreaterThan(0);
    expect(inCategory('movies')).toBeGreaterThan(0);
    expect(inCategory('dining')).toBeGreaterThan(0);
    expect(events.some((e) => e.seatsAvailable === 0)).toBe(true);
    expect(events.some((e) => e.startsAt < ctx.clock.now())).toBe(true);
  });

  it('gives events pictures that ship with the site, in every size', async () => {
    await seed();
    const events = await ctx.db.select().from(schema.events);
    const published = new URL('../../../web/public', import.meta.url).pathname;

    for (const { imageUrl } of events.filter((event) => event.imageUrl)) {
      expect(imageUrl).toMatch(/^\/photos\/[\w-]+\.webp$/);
      for (const width of [400, 800, 1600]) {
        expect(existsSync(published + imageUrl!.replace('.webp', `-${width}.webp`))).toBe(true);
      }
    }
  });

  it('can be run twice without duplicating anything', async () => {
    await seed();
    const before = (await ctx.db.select().from(schema.events)).length;
    await seed();

    expect(await ctx.db.select().from(schema.events)).toHaveLength(before);
    expect(await ctx.db.select().from(schema.users)).toHaveLength(2);
  });
});
