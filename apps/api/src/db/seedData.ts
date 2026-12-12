import type { Clock } from '../shared/clock';
import type { Database } from './client';

export interface SeedAccounts {
  admin: { email: string; password: string };
  user: { email: string; password: string };
}

export async function seedDatabase(
  _db: Database,
  _accounts: SeedAccounts,
  _clock: Clock,
  _bcryptCost: number,
): Promise<void> {
  throw new Error('not implemented');
}
