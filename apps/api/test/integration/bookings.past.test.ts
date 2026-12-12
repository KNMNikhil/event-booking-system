import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { schema } from '../../src/db/client';
import { createEvent, signedIn } from '../helpers/factories';
import { createTestContext, type TestContext } from '../helpers/testApp';

describe('booking a past event', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestContext();
  });
  afterEach(() => ctx.reset());
  afterAll(() => ctx.close());

  it.each([
    ['has already taken place', '2027-01-14T10:00:00.000Z'],
    ['is starting this very moment', '2027-01-15T10:00:00.000Z'],
  ])('is rejected when it %s', async (_label, startsAt) => {
    const { auth } = await signedIn(ctx);
    const event = await createEvent(ctx, { startsAt: new Date(startsAt), seatsAvailable: 10 });

    const res = await ctx.api().post(`/api/events/${event.id}/book`).set(auth).send({ tickets: 1 });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_ALREADY_STARTED');
    const [after] = await ctx.db.select().from(schema.events);
    expect(after!.seatsAvailable).toBe(10);
  });
});
