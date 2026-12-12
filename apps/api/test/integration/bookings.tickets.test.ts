import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { schema } from '../../src/db/client';
import { createEvent, signedIn } from '../helpers/factories';
import { createTestContext, type TestContext } from '../helpers/testApp';

/** Rule: tickets are a whole number from 1 up to the seats left, and failures change nothing. */
describe('booking ticket count rules', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestContext();
  });
  afterEach(() => ctx.reset());
  afterAll(() => ctx.close());

  const bookOnEventWithSeats = async (seats: number, body: object) => {
    const { auth } = await signedIn(ctx);
    const event = await createEvent(ctx, { seatsAvailable: seats });
    const res = await ctx.api().post(`/api/events/${event.id}/book`).set(auth).send(body);
    const [after] = await ctx.db.select().from(schema.events);
    const stored = await ctx.db.select().from(schema.bookings);
    return { res, seatsAfter: after!.seatsAvailable, stored: stored.length };
  };

  it.each([
    ['zero', { tickets: 0 }],
    ['negative', { tickets: -2 }],
    ['fractional', { tickets: 1.5 }],
    ['a string', { tickets: '2' }],
    ['null', { tickets: null }],
    ['missing', {}],
    ['absurdly large', { tickets: 1e15 }],
  ])('rejects a ticket count that is %s', async (_label, body) => {
    const { res, seatsAfter, stored } = await bookOnEventWithSeats(10, body);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_TICKET_COUNT');
    expect(res.body.error.message).toBeTruthy();
    expect(seatsAfter).toBe(10);
    expect(stored).toBe(0);
  });

  it('rejects more tickets than there are seats', async () => {
    const { res, seatsAfter, stored } = await bookOnEventWithSeats(3, { tickets: 4 });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatchObject({
      code: 'INSUFFICIENT_SEATS',
      message: 'Only 3 seats left for this event.',
    });
    expect(seatsAfter).toBe(3);
    expect(stored).toBe(0);
  });

  it('says so when the event is sold out', async () => {
    const { res } = await bookOnEventWithSeats(0, { tickets: 1 });
    expect(res.body.error.message).toBe('This event is sold out.');
  });

  it('allows booking exactly the last seats', async () => {
    const { res, seatsAfter } = await bookOnEventWithSeats(2, { tickets: 2 });
    expect(res.status).toBe(201);
    expect(seatsAfter).toBe(0);
  });

  it('answers 404 for an unknown event', async () => {
    const { auth } = await signedIn(ctx);
    const res = await ctx
      .api()
      .post('/api/events/00000000-0000-4000-8000-000000000000/book')
      .set(auth)
      .send({ tickets: 1 });
    expect(res.status).toBe(404);
  });
});
