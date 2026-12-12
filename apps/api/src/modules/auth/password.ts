import bcrypt from 'bcryptjs';

export interface PasswordHasher {
  hash(password: string): Promise<string>;
  verify(password: string, hash: string): Promise<boolean>;
}

export const createPasswordHasher = (cost: number): PasswordHasher => ({
  hash: (password) => bcrypt.hash(password, cost),
  verify: (password, hash) => bcrypt.compare(password, hash),
});
