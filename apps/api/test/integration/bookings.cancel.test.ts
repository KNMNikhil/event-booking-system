import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { schema } from '../../src/db/client';
import { createEvent, signedIn } from '../helpers/factories';
import { createTestContext, type TestContext } from '../helpers/testApp';

describe('POST /api/bookings/:id/cancel', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestContext();
  });
  afterEach(() => ctx.reset());
  afterAll(() => ctx.close());

  /** A user with a two-ticket booking on a ten-seat event. */
  const booked = async () => {
    const owner = await signedIn(ctx);
    const event = await createEvent(ctx, { seatsAvailable: 10 });
    const { body } = await ctx
      .api()
      .post(`/api/events/${event.id}/book`)
      .set(owner.auth)
      .send({ tickets: 2 });
    return { owner, event, bookingId: body.id as string };
  };
  const cancel = (id: string, auth: { Authorization: string }) =>
    ctx.api().post(`/api/bookings/${id}/cancel`).set(auth);
  const seatsLeft = async () => (await ctx.db.select().from(schema.events))[0]!.seatsAvailable;

  it('lets the owner cancel and returns the seats', async () => {
    const { owner, bookingId } = await booked();

    const res = await cancel(bookingId, owner.auth);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: bookingId,
      status: 'cancelled',
      cancelledAt: '2027-01-15T10:00:00.000Z',
    });
    expect(await seatsLeft()).toBe(10);
  });

  it('cannot be cancelled twice, so seats are not returned twice', async () => {
    const { owner, bookingId } = await booked();
    await cancel(bookingId, owner.auth);

    const res = await cancel(bookingId, owner.auth);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('BOOKING_ALREADY_CANCELLED');
    expect(await seatsLeft()).toBe(10);
  });

  it.each(['user', 'admin'] as const)("refuses another %s's attempt", async (role) => {
    const { bookingId } = await booked();
    const intruder = await signedIn(ctx, role);

    const res = await cancel(bookingId, intruder.auth);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('NOT_BOOKING_OWNER');
    expect(await seatsLeft()).toBe(8);
  });

  it('is refused once the event has started', async () => {
    const { owner, bookingId } = await booked();
    ctx.clock.set('2027-01-22T10:00:00.000Z');
    const later = await signedInAgain(owner.user.id);

    const res = await cancel(bookingId, later);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_ALREADY_STARTED');
    expect(await seatsLeft()).toBe(8);
  });

  // The clock jumped a week, so the original token has expired.
  const signedInAgain = async (userId: string) => {
    const { createTokenService } = await import('../../src/modules/auth/token');
    const tokens = createTokenService(ctx.config.jwtSecret, ctx.clock);
    return { Authorization: `Bearer ${await tokens.issue({ id: userId, role: 'user' })}` };
  };

  it('answers 404 for an unknown booking', async () => {
    const { auth } = await signedIn(ctx);
    const res = await cancel('00000000-0000-4000-8000-000000000000', auth);
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('BOOKING_NOT_FOUND');
  });

  it('requires a token', async () => {
    const res = await ctx.api().post('/api/bookings/00000000-0000-4000-8000-000000000000/cancel');
    expect(res.status).toBe(401);
  });
});
