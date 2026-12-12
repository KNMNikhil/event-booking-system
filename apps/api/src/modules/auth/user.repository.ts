import { eq } from 'drizzle-orm';
import type { Database } from '../../db/client';
import { users } from '../../db/schema';

export type User = typeof users.$inferSelect;
export type NewUser = Pick<User, 'name' | 'email' | 'passwordHash'>;

export interface UserRepository {
  /** Returns null when the email is already registered. */
  create(user: NewUser): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
}

export const createUserRepository = (db: Database): UserRepository => ({
  async create(user) {
    // The unique constraint decides, so two simultaneous sign-ups cannot both succeed.
    const [created] = await db.insert(users).values(user).onConflictDoNothing().returning();
    return created ?? null;
  },
  async findByEmail(email) {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user ?? null;
  },
  async findById(id) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user ?? null;
  },
});
