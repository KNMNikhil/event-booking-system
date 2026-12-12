import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createEvent, DAY_MS, signedIn } from '../helpers/factories';
import { createTestContext, type TestContext } from '../helpers/testApp';

describe('reading events', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestContext();
  });
  afterEach(() => ctx.reset());
  afterAll(() => ctx.close());

  const get = async (path: string) => {
    const { auth } = await signedIn(ctx);
    return ctx.api().get(path).set(auth);
  };
  const daysFromNow = (days: number) => new Date(ctx.clock.now().getTime() + days * DAY_MS);

  it('requires a token', async () => {
    const res = await ctx.api().get('/api/events');
    expect(res.status).toBe(401);
  });

  it('lists only upcoming events, soonest first', async () => {
    await createEvent(ctx, { name: 'Later', startsAt: daysFromNow(9) });
    await createEvent(ctx, { name: 'Sooner', startsAt: daysFromNow(2) });
    await createEvent(ctx, { name: 'Over', startsAt: daysFromNow(-1) });
    await createEvent(ctx, { name: 'Starting right now', startsAt: ctx.clock.now() });

    const res = await get('/api/events');

    expect(res.status).toBe(200);
    expect(res.body.data.map((e: { name: string }) => e.name)).toEqual(['Sooner', 'Later']);
    expect(res.body.meta).toEqual({ page: 1, limit: 100, total: 2 });
  });

  it('paginates', async () => {
    for (let day = 1; day <= 3; day += 1) await createEvent(ctx, { startsAt: daysFromNow(day) });

    const res = await get('/api/events?page=2&limit=2');

    expect(res.body.data).toHaveLength(1);
    expect(res.body.meta).toEqual({ page: 2, limit: 2, total: 3 });
  });

  it('rejects an oversized page', async () => {
    const res = await get('/api/events?limit=500');
    expect(res.status).toBe(400);
  });

  it('returns one event by id', async () => {
    const event = await createEvent(ctx, { name: 'Hamlet', ticketPricePaise: 49_999 });

    const res = await get(`/api/events/${event.id}`);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: event.id, name: 'Hamlet', ticketPrice: 499.99 });
  });

  it('answers 404 for an unknown id and 400 for a malformed one', async () => {
    const missing = await get('/api/events/00000000-0000-4000-8000-000000000000');
    const malformed = await get('/api/events/abc');

    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('EVENT_NOT_FOUND');
    expect(malformed.status).toBe(400);
    expect(malformed.body.error.code).toBe('INVALID_ID');
  });
});
