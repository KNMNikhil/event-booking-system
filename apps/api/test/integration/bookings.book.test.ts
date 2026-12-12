import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { schema } from '../../src/db/client';
import { createEvent, signedIn } from '../helpers/factories';
import { createTestContext, type TestContext } from '../helpers/testApp';

describe('POST /api/events/:id/book', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestContext();
  });
  afterEach(() => ctx.reset());
  afterAll(() => ctx.close());

  const seatsOf = async (eventId: string) => {
    const rows = await ctx.db.select().from(schema.events);
    return rows.find((event) => event.id === eventId)!.seatsAvailable;
  };

  it('stores the booking with its total and takes the seats', async () => {
    const { user, auth } = await signedIn(ctx);
    const event = await createEvent(ctx, { seatsAvailable: 10, ticketPricePaise: 49_999 });

    const res = await ctx.api().post(`/api/events/${event.id}/book`).set(auth).send({ tickets: 3 });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      id: expect.any(String),
      userId: user.id,
      eventId: event.id,
      tickets: 3,
      unitPrice: 499.99,
      totalPrice: 1499.97,
      status: 'confirmed',
      bookedAt: '2027-01-15T10:00:00.000Z',
      cancelledAt: null,
    });
    expect(await seatsOf(event.id)).toBe(7);
    expect(await ctx.db.select().from(schema.bookings)).toHaveLength(1);
  });

  it('keeps the price paid when the ticket price changes later', async () => {
    const { auth } = await signedIn(ctx);
    const admin = await signedIn(ctx, 'admin');
    const event = await createEvent(ctx, { ticketPricePaise: 10_000 });
    await ctx.api().post(`/api/events/${event.id}/book`).set(auth).send({ tickets: 2 });

    await ctx.api().put(`/api/events/${event.id}`).set(admin.auth).send({ ticketPrice: 999 });

    const [booking] = await ctx.db.select().from(schema.bookings);
    expect(booking!.totalPricePaise).toBe(20_000);
  });

  it('requires a token', async () => {
    const event = await createEvent(ctx);
    const res = await ctx.api().post(`/api/events/${event.id}/book`).send({ tickets: 1 });
    expect(res.status).toBe(401);
  });
});
