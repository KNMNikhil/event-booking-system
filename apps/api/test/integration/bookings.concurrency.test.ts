import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { schema } from '../../src/db/client';
import { createEvent, signedIn } from '../helpers/factories';
import { createTestContext, type TestContext } from '../helpers/testApp';

/**
 * With TEST_DATABASE_URL set (as in CI) this runs against a real PostgreSQL server, where the
 * requests truly overlap. Embedded PGlite has a single connection and serialises them.
 */
describe('simultaneous bookings and cancellations', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestContext({ databaseUrl: process.env.TEST_DATABASE_URL });
    await ctx.reset();
  });
  afterAll(() => ctx.close());

  const theEvent = async () => (await ctx.db.select().from(schema.events))[0]!;

  it('never oversells and never returns seats twice', async () => {
    const event = await createEvent(ctx, { seatsAvailable: 5 });
    const buyers = await Promise.all(Array.from({ length: 20 }, () => signedIn(ctx)));

    const results = await Promise.all(
      buyers.map(({ auth }) =>
        ctx.api().post(`/api/events/${event.id}/book`).set(auth).send({ tickets: 1 }),
      ),
    );

    expect(results.filter((r) => r.status === 201)).toHaveLength(5);
    expect(results.filter((r) => r.status === 409)).toHaveLength(15);
    expect((await theEvent()).seatsAvailable).toBe(0);

    const winner = results.findIndex((r) => r.status === 201);
    const cancels = await Promise.all(
      Array.from({ length: 5 }, () =>
        ctx
          .api()
          .post(`/api/bookings/${results[winner]!.body.id}/cancel`)
          .set(buyers[winner]!.auth),
      ),
    );

    expect(cancels.filter((r) => r.status === 200)).toHaveLength(1);
    expect((await theEvent()).seatsAvailable).toBe(1);
  });
});
