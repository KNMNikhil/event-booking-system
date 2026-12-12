import type { UserRole } from '@ebs/shared';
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
