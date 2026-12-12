import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { schema } from '../../src/db/client';
import { createBooking, createEvent, DAY_MS, signedIn } from '../helpers/factories';
import { createTestContext, type TestContext } from '../helpers/testApp';

describe('DELETE /api/events/:id', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestContext();
  });
  afterEach(() => ctx.reset());
  afterAll(() => ctx.close());

  const remove = async (id: string, role: 'user' | 'admin' = 'admin') => {
    const { auth } = await signedIn(ctx, role);
    return ctx.api().delete(`/api/events/${id}`).set(auth);
  };
  const stored = () => ctx.db.select().from(schema.events);

  it('deletes an event without bookings', async () => {
    const event = await createEvent(ctx);
    const res = await remove(event.id);

    expect(res.status).toBe(204);
    expect(await stored()).toHaveLength(0);
  });

  it('protects ticket holders of an upcoming event', async () => {
    const { user } = await signedIn(ctx);
    const event = await createEvent(ctx);
    await createBooking(ctx, { userId: user.id, eventId: event.id });

    const res = await remove(event.id);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_HAS_ACTIVE_BOOKINGS');
    expect(await stored()).toHaveLength(1);
  });

  it('allows deletion once every booking is cancelled', async () => {
    const { user } = await signedIn(ctx);
    const event = await createEvent(ctx);
    await createBooking(ctx, { userId: user.id, eventId: event.id, status: 'cancelled' });

    expect((await remove(event.id)).status).toBe(204);
  });

  it('allows deleting a finished event together with its bookings', async () => {
    const { user } = await signedIn(ctx);
    const event = await createEvent(ctx, {
      startsAt: new Date(ctx.clock.now().getTime() - DAY_MS),
    });
    await createBooking(ctx, { userId: user.id, eventId: event.id });

    expect((await remove(event.id)).status).toBe(204);
    expect(await ctx.db.select().from(schema.bookings)).toHaveLength(0);
  });

  it('answers 404 for an unknown event', async () => {
    expect((await remove('00000000-0000-4000-8000-000000000000')).status).toBe(404);
  });

  it('is forbidden to normal users', async () => {
    const event = await createEvent(ctx);
    expect((await remove(event.id, 'user')).status).toBe(403);
    expect(await stored()).toHaveLength(1);
  });
});
