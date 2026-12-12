import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createBooking, createEvent, DAY_MS, signedIn } from '../helpers/factories';
import { createTestContext, type TestContext } from '../helpers/testApp';

describe('GET /api/bookings/me', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestContext();
  });
  afterEach(() => ctx.reset());
  afterAll(() => ctx.close());

  it("lists only the caller's bookings, newest first, with their events", async () => {
    const me = await signedIn(ctx);
    const other = await signedIn(ctx);
    const hamlet = await createEvent(ctx, { name: 'Hamlet' });
    const macbeth = await createEvent(ctx, { name: 'Macbeth' });
    await createBooking(ctx, { userId: me.user.id, eventId: hamlet.id });
    ctx.clock.set('2027-01-15T11:00:00.000Z');
    await createBooking(ctx, { userId: me.user.id, eventId: macbeth.id, tickets: 2 });
    await createBooking(ctx, { userId: other.user.id, eventId: hamlet.id });

    const res = await ctx.api().get('/api/bookings/me').set(me.auth);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.data[0]).toMatchObject({
      tickets: 2,
      totalPrice: 1000,
      status: 'confirmed',
      cancellable: true,
      event: { id: macbeth.id, code: macbeth.code, name: 'Macbeth', venue: macbeth.venue },
    });
    expect(res.body.meta.total).toBe(2);
  });

  it('marks cancelled and started bookings as not cancellable', async () => {
    const me = await signedIn(ctx);
    const past = await createEvent(ctx, { startsAt: new Date(ctx.clock.now().getTime() - DAY_MS) });
    const future = await createEvent(ctx);
    await createBooking(ctx, { userId: me.user.id, eventId: past.id });
    await createBooking(ctx, { userId: me.user.id, eventId: future.id, status: 'cancelled' });

    const res = await ctx.api().get('/api/bookings/me').set(me.auth);

    expect(res.body.data.map((b: { cancellable: boolean }) => b.cancellable)).toEqual([
      false,
      false,
    ]);
  });

  it('requires a token', async () => {
    expect((await ctx.api().get('/api/bookings/me')).status).toBe(401);
  });
});
