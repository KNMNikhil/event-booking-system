import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { schema } from '../../src/db/client';
import { signedIn } from '../helpers/factories';
import { createTestContext, type TestContext } from '../helpers/testApp';

const hamlet = {
  code: 'ham-001',
  name: 'Hamlet',
  venue: 'Ravindra Bharathi',
  category: 'theatre',
  startsAt: '2027-03-01T13:30:00.000Z',
  ticketPrice: 499.99,
  seatsAvailable: 120,
};

describe('POST /api/events', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestContext();
  });
  afterEach(() => ctx.reset());
  afterAll(() => ctx.close());

  const create = async (body: object, role: 'user' | 'admin' = 'admin') => {
    const { auth } = await signedIn(ctx, role);
    return ctx.api().post('/api/events').set(auth).send(body);
  };

  it('lets an admin add an event, normalising the code', async () => {
    const res = await create(hamlet);

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      ...hamlet,
      id: expect.any(String),
      code: 'HAM-001',
      description: null,
      imageUrl: null,
    });
  });

  it('requires a token', async () => {
    const res = await ctx.api().post('/api/events').send(hamlet);
    expect(res.status).toBe(401);
  });

  it('is forbidden to normal users', async () => {
    const res = await create(hamlet, 'user');
    expect(res.status).toBe(403);
    expect(await ctx.db.select().from(schema.events)).toHaveLength(0);
  });

  it('rejects a duplicate event code regardless of case or spacing', async () => {
    await create(hamlet);
    const res = await create({ ...hamlet, name: 'Another show', code: '  HAM-001 ' });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatchObject({ code: 'EVENT_CODE_TAKEN' });
    expect(res.body.error.message).toContain('HAM-001');
    expect(await ctx.db.select().from(schema.events)).toHaveLength(1);
  });

  it('accepts a category written in any case', async () => {
    const res = await create({ ...hamlet, category: 'Concert' });
    expect(res.body.category).toBe('concert');
  });

  it.each([
    ['a blank code', { code: '  ' }, 'code'],
    ['a blank name', { name: '' }, 'name'],
    ['a blank venue', { venue: '' }, 'venue'],
    ['an unknown category', { category: 'opera-house' }, 'category'],
    ['an unreadable date', { startsAt: 'tomorrow' }, 'startsAt'],
    ['a negative price', { ticketPrice: -1 }, 'ticketPrice'],
    ['a price with three decimals', { ticketPrice: 10.005 }, 'ticketPrice'],
    ['fractional seats', { seatsAvailable: 1.5 }, 'seatsAvailable'],
    ['negative seats', { seatsAvailable: -5 }, 'seatsAvailable'],
    ['a non-https image', { imageUrl: 'javascript:alert(1)' }, 'imageUrl'],
  ])('rejects %s', async (_label, change, field) => {
    const res = await create({ ...hamlet, ...change });

    expect(res.status).toBe(400);
    expect(res.body.error.details[0].field).toBe(field);
  });

  it('rejects an event dated in the past', async () => {
    const res = await create({ ...hamlet, startsAt: '2026-01-01T00:00:00.000Z' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('EVENT_IN_PAST');
  });
});
