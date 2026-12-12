import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createEvent, DAY_MS } from '../helpers/factories';
import { createTestContext, type TestContext } from '../helpers/testApp';

/** Visitors browse without an account. The /api/events routes stay protected. */
describe('GET /api/public/events', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestContext();
  });
  beforeEach(() => ctx.reset());
  afterAll(() => ctx.close());

  const names = (body: { data: { name: string }[] }) => body.data.map((event) => event.name);

  it('lists upcoming events without a token', async () => {
    await createEvent(ctx, { name: 'Tonight' });
    await createEvent(ctx, {
      name: 'Last week',
      startsAt: new Date(ctx.clock.now().getTime() - 7 * DAY_MS),
    });

    const response = await ctx.api().get('/api/public/events');

    expect(response.status).toBe(200);
    expect(names(response.body)).toEqual(['Tonight']);
  });

  it('accepts the same filters as the search endpoint', async () => {
    await createEvent(ctx, { name: 'A play', category: 'theatre' });
    await createEvent(ctx, { name: 'A gig', category: 'concert' });

    const response = await ctx.api().get('/api/public/events?category=concert');

    expect(names(response.body)).toEqual(['A gig']);
  });

  it('never shows past events to a visitor', async () => {
    const response = await ctx.api().get('/api/public/events?includePast=true');

    expect(response.status).toBe(403);
  });

  it('returns one event by id', async () => {
    const event = await createEvent(ctx, { name: 'Tonight' });

    const response = await ctx.api().get(`/api/public/events/${event.id}`);

    expect(response.body.name).toBe('Tonight');
  });

  it('is read only, and leaves the protected routes protected', async () => {
    const event = await createEvent(ctx);

    expect((await ctx.api().post('/api/public/events').send({})).status).toBe(404);
    expect((await ctx.api().get('/api/events')).status).toBe(401);
    expect((await ctx.api().post(`/api/events/${event.id}/book`).send({ tickets: 1 })).status).toBe(
      401,
    );
  });
});
