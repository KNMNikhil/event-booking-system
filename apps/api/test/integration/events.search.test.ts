import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createEvent, signedIn } from '../helpers/factories';
import { createTestContext, type TestContext } from '../helpers/testApp';

describe('GET /api/events/search', () => {
  let ctx: TestContext;
  let userAuth: { Authorization: string };
  let adminAuth: { Authorization: string };

  beforeAll(async () => {
    ctx = await createTestContext();
    userAuth = (await signedIn(ctx)).auth;
    adminAuth = (await signedIn(ctx, 'admin')).auth;

    const at = (iso: string) => new Date(iso);
    await createEvent(ctx, {
      name: 'Hamlet',
      venue: 'Ravindra Bharathi',
      category: 'theatre',
      startsAt: at('2027-02-01T13:30:00Z'),
      ticketPricePaise: 30_000,
    });
    await createEvent(ctx, {
      name: 'Monsoon Jazz Night',
      venue: 'Phoenix Arena',
      category: 'concert',
      startsAt: at('2027-03-10T14:00:00Z'),
      ticketPricePaise: 120_000,
    });
    await createEvent(ctx, {
      name: '100% Product Summit',
      venue: 'HICC',
      category: 'conference',
      startsAt: at('2027-04-20T04:00:00Z'),
      ticketPricePaise: 250_000,
    });
    await createEvent(ctx, {
      name: 'Old Hamlet revival',
      venue: 'Ravindra Bharathi',
      category: 'theatre',
      startsAt: at('2026-12-01T13:30:00Z'),
      ticketPricePaise: 20_000,
    });
  });
  afterAll(() => ctx.close());

  const search = (query: string, auth = userAuth) =>
    ctx.api().get(`/api/events/search?${query}`).set(auth);
  const names = async (query: string) =>
    (await search(query)).body.data.map((event: { name: string }) => event.name);

  it('matches part of a name, ignoring case, among upcoming events only', async () => {
    expect(await names('name=hamLET')).toEqual(['Hamlet']);
  });

  it('matches part of a venue', async () => {
    expect(await names('venue=arena')).toEqual(['Monsoon Jazz Night']);
  });

  it('filters by category', async () => {
    expect(await names('category=Theatre')).toEqual(['Hamlet']);
  });

  it('includes both ends of a date range', async () => {
    expect(await names('from=2027-02-01&to=2027-03-10')).toEqual(['Hamlet', 'Monsoon Jazz Night']);
  });

  it('accepts exact date-times as range ends', async () => {
    expect(await names('from=2027-03-10T14:00:00Z&to=2027-03-10T14:00:00Z')).toEqual([
      'Monsoon Jazz Night',
    ]);
  });

  it('includes both ends of a price range', async () => {
    expect(await names('minPrice=1200&maxPrice=2500')).toEqual([
      'Monsoon Jazz Night',
      '100% Product Summit',
    ]);
  });

  it('combines filters', async () => {
    expect(await names('category=concert&maxPrice=1000')).toEqual([]);
  });

  it('treats wildcard characters as ordinary text', async () => {
    expect(await names(`name=${encodeURIComponent('100%')}`)).toEqual(['100% Product Summit']);
    expect(await names('name=_')).toEqual([]);
  });

  it('ignores empty parameters', async () => {
    expect(await names('name=&category=&minPrice=&from=')).toHaveLength(3);
  });

  it('reports the total for pagination', async () => {
    const res = await search('limit=2');
    expect(res.body.meta).toEqual({ page: 1, limit: 2, total: 3 });
  });

  it.each([
    'from=2027-05-01&to=2027-01-01',
    'minPrice=500&maxPrice=100',
    'category=magic',
    'from=yesterday',
    'minPrice=-1',
  ])('rejects %s', async (query) => {
    const res = await search(query);
    expect(res.status).toBe(400);
  });

  it('lets only admins include past events', async () => {
    const asUser = await search('includePast=true');
    const asAdmin = await search('includePast=true', adminAuth);

    expect(asUser.status).toBe(403);
    expect(asAdmin.body.meta.total).toBe(4);
  });

  it('requires a token', async () => {
    const res = await ctx.api().get('/api/events/search');
    expect(res.status).toBe(401);
  });
});
