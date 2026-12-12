import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createEvent, signedIn } from '../helpers/factories';
import { createTestContext, type TestContext } from '../helpers/testApp';

describe('POST /api/events/:id/add-seats', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestContext();
  });
  afterEach(() => ctx.reset());
  afterAll(() => ctx.close());

  const addSeats = async (id: string, body: object, role: 'user' | 'admin' = 'admin') => {
    const { auth } = await signedIn(ctx, role);
    return ctx.api().post(`/api/events/${id}/add-seats`).set(auth).send(body);
  };

  it('adds to the seats available', async () => {
    const event = await createEvent(ctx, { seatsAvailable: 10 });

    const res = await addSeats(event.id, { seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body.seatsAvailable).toBe(60);
  });

  it.each([{ seats: 0 }, { seats: -5 }, { seats: 1.5 }, { seats: '5' }, {}])(
    'rejects %j',
    async (body) => {
      const event = await createEvent(ctx);
      expect((await addSeats(event.id, body)).status).toBe(400);
    },
  );

  it('answers 404 for an unknown event', async () => {
    const res = await addSeats('00000000-0000-4000-8000-000000000000', { seats: 1 });
    expect(res.status).toBe(404);
  });

  it('is forbidden to normal users', async () => {
    const event = await createEvent(ctx);
    expect((await addSeats(event.id, { seats: 1 }, 'user')).status).toBe(403);
  });
});
