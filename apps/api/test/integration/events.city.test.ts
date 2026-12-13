import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createEvent } from '../helpers/factories';
import { createTestContext, type TestContext } from '../helpers/testApp';

describe('browsing by city, and the movie and dining categories', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestContext();
  });
  beforeEach(async () => {
    await ctx.reset();
    await createEvent(ctx, {
      name: 'Neon Harbour',
      category: 'movies' as never,
      venue: 'Lumen Cinema, Chennai',
    });
    await createEvent(ctx, {
      name: 'The Long Table',
      category: 'dining' as never,
      venue: 'Chennai House, Mumbai',
    });
  });
  afterAll(() => ctx.close());

  const search = async (query: Record<string, string>) => {
    const response = await ctx.api().get('/api/public/events').query(query);
    expect(response.status).toBe(200);
    return (response.body.data as { name: string }[]).map((event) => event.name);
  };

  it('keeps only events in the chosen city, not ones merely named after it', async () => {
    expect(await search({ city: 'chennai' })).toEqual(['Neon Harbour']);
  });

  it('filters by the new categories', async () => {
    expect(await search({ category: 'movies' })).toEqual(['Neon Harbour']);
    expect(await search({ category: 'dining' })).toEqual(['The Long Table']);
  });

  it.each([
    ['film', 'Neon Harbour'],
    ['cinema', 'Neon Harbour'],
    ['food', 'The Long Table'],
  ])('finds "%s" in the search box', async (q, expected) => {
    expect(await search({ q })).toEqual([expected]);
  });
});
