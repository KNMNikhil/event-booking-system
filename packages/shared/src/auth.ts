import { z } from 'zod';
import type { UserRole } from './enums';

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('Enter a valid email address.').max(254));

export const registerSchema = z.strictObject({
  name: z.string().trim().min(1, 'Enter your name.').max(100, 'That name is too long.'),
  email,
  password: z
    .string()
    .min(8, 'Use at least 8 characters.')
    // bcrypt ignores everything after 72 bytes, so longer passwords are refused.
    .refine((value) => new TextEncoder().encode(value).length <= 72, 'That password is too long.'),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.strictObject({
  email,
  password: z.string().min(1, 'Enter your password.').max(200),
});
export type LoginInput = z.infer<typeof loginSchema>;

export interface UserDto {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  token: string;
  user: UserDto;
}

/**
 * A public admin account, so the admin panel can be tried in one click. It is meant to be known to
 * everyone; a real deployment would leave it out and keep only its own ADMIN_EMAIL account.
 */
export const DEMO_ADMIN = { email: 'admin-demo@example.com', password: 'Demo-admin-2026' } as const;
