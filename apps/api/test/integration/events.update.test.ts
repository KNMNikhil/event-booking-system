import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createEvent, signedIn } from '../helpers/factories';
import { createTestContext, type TestContext } from '../helpers/testApp';

describe('PUT /api/events/:id', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestContext();
  });
  afterEach(() => ctx.reset());
  afterAll(() => ctx.close());

  const update = async (id: string, body: object, role: 'user' | 'admin' = 'admin') => {
    const { auth } = await signedIn(ctx, role);
    return ctx.api().put(`/api/events/${id}`).set(auth).send(body);
  };

  it('changes only the fields that were sent', async () => {
    const event = await createEvent(ctx, { name: 'Hamlet', ticketPricePaise: 30_000 });

    const res = await update(event.id, { name: 'Hamlet (revival)', ticketPrice: 450.5 });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      name: 'Hamlet (revival)',
      ticketPrice: 450.5,
      code: event.code,
      venue: event.venue,
      seatsAvailable: 100,
    });
  });

  it('accepts a picture that ships with the site, and no other local path', async () => {
    const event = await createEvent(ctx);

    expect((await update(event.id, { imageUrl: '/photos/abc-123.webp' })).status).toBe(200);
    expect((await update(event.id, { imageUrl: '/photos/../secret.webp' })).status).toBe(400);
  });

  it('lets an event keep its own code', async () => {
    const event = await createEvent(ctx, { code: 'HAM-1' });
    const res = await update(event.id, { code: 'ham-1', venue: 'New Hall' });
    expect(res.status).toBe(200);
  });

  it("rejects another event's code and leaves the event unchanged", async () => {
    await createEvent(ctx, { code: 'HAM-1' });
    const other = await createEvent(ctx, { code: 'MAC-1', venue: 'Old Hall' });

    const res = await update(other.id, { code: ' ham-1 ', venue: 'New Hall' });
    const after = await update(other.id, { name: 'check' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EVENT_CODE_TAKEN');
    expect(after.body).toMatchObject({ code: 'MAC-1', venue: 'Old Hall' });
  });

  it('refuses to set the seat count, pointing to add-seats instead', async () => {
    const event = await createEvent(ctx);
    const res = await update(event.id, { seatsAvailable: 5 });

    expect(res.status).toBe(400);
    expect(res.body.error.message).toContain('add-seats');
  });

  it.each([{}, { name: '' }, { ticketPrice: -5 }])('rejects %j', async (body) => {
    const event = await createEvent(ctx);
    expect((await update(event.id, body)).status).toBe(400);
  });

  it('rejects moving an event into the past', async () => {
    const event = await createEvent(ctx);
    const res = await update(event.id, { startsAt: '2026-01-01T00:00:00Z' });
    expect(res.body.error.code).toBe('EVENT_IN_PAST');
  });

  it('answers 404 for an unknown event', async () => {
    const res = await update('00000000-0000-4000-8000-000000000000', { name: 'x' });
    expect(res.status).toBe(404);
  });

  it('is forbidden to normal users', async () => {
    const event = await createEvent(ctx);
    expect((await update(event.id, { name: 'x' }, 'user')).status).toBe(403);
  });
});
