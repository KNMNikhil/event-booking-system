import { createTokenService } from '../../src/modules/auth/token';
import type { EventCategory, UserRole } from '@ebs/shared';
import { schema } from '../../src/db/client';
import type { TestContext } from './testApp';

let sequence = 0;

/** Inserts a user directly. The password hash is a placeholder: these users never log in. */
export async function createUser(ctx: TestContext, overrides: { role?: UserRole } = {}) {
  sequence += 1;
  const [user] = await ctx.db
    .insert(schema.users)
    .values({
      name: `User ${sequence}`,
      email: `user${sequence}@example.com`,
      passwordHash: 'not-a-real-hash',
      role: overrides.role ?? 'user',
    })
    .returning();
  return user!;
}

/** A stored user together with a valid token for them. */
export async function signedIn(ctx: TestContext, role: UserRole = 'user') {
  const user = await createUser(ctx, { role });
  const token = await createTokenService(ctx.config.jwtSecret, ctx.clock).issue(user);
  return { user, token, auth: { Authorization: `Bearer ${token}` } };
}

export const DAY_MS = 24 * 60 * 60 * 1000;

/** Inserts an event directly; by default it starts a week after the test clock's "now". */
export async function createEvent(
  ctx: TestContext,
  overrides: Partial<{
    code: string;
    name: string;
    venue: string;
    category: EventCategory;
    startsAt: Date;
    ticketPricePaise: number;
    seatsAvailable: number;
  }> = {},
) {
  sequence += 1;
  const [event] = await ctx.db
    .insert(schema.events)
    .values({
      code: `EVT-${sequence}`,
      name: `Event ${sequence}`,
      venue: 'Ravindra Bharathi',
      category: 'theatre',
      startsAt: new Date(ctx.clock.now().getTime() + 7 * DAY_MS),
      ticketPricePaise: 50_000,
      seatsAvailable: 100,
      ...overrides,
    })
    .returning();
  return event!;
}
