import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createEvent } from '../helpers/factories';
import { createTestContext, type TestContext } from '../helpers/testApp';

/** One search box: `q` looks at names, places, kinds of event and dates at once. */
describe('searching by any term', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestContext();
  });
  beforeEach(async () => {
    await ctx.reset();
    await createEvent(ctx, {
      name: 'The Lantern Keeper',
      category: 'theatre',
      venue: 'Marigold Playhouse, Hyderabad',
      startsAt: new Date('2027-01-22T14:30:00Z'), // Friday 8 pm in India
    });
    await createEvent(ctx, {
      name: 'Small Talk',
      category: 'comedy',
      venue: 'The Cedar Room, Mumbai',
      startsAt: new Date('2027-02-06T14:30:00Z'),
    });
    await createEvent(ctx, {
      name: 'City Finals',
      category: 'sports',
      venue: 'Riverside Stadium, Chennai',
      startsAt: new Date('2027-03-12T10:30:00Z'),
    });
  });
  afterAll(() => ctx.close());

  const search = async (q: string) => {
    const response = await ctx.api().get('/api/public/events').query({ q });
    expect(response.status).toBe(200);
    return (response.body.data as { name: string }[]).map((event) => event.name);
  };

  it.each([
    ['lantern', 'The Lantern Keeper'],
    ['mumbai', 'Small Talk'],
    ['theater', 'The Lantern Keeper'],
    ['plays', 'The Lantern Keeper'],
    ['comedy', 'Small Talk'],
    ['sport', 'City Finals'],
    ['matches', 'City Finals'],
    ['february', 'Small Talk'],
    ['friday', 'The Lantern Keeper'],
    ['22 Jan', 'The Lantern Keeper'],
    ['2027-03-12', 'City Finals'],
    ['6th feb', 'Small Talk'],
  ])('finds "%s"', async (term, expected) => {
    expect(await search(term)).toEqual([expected]);
  });

  it('requires every word to match', async () => {
    expect(await search('comedy mumbai')).toEqual(['Small Talk']);
    expect(await search('comedy chennai')).toEqual([]);
  });

  it('treats wildcard characters as ordinary text', async () => {
    expect(await search('%')).toEqual([]);
  });

  it('keeps the signed-in search route protected', async () => {
    const response = await ctx.api().get('/api/events/search?q=mumbai');

    expect(response.status).toBe(401);
  });
});
