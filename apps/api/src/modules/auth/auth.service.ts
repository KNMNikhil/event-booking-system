import type { AuthResponse, LoginInput, RegisterInput } from '@ebs/shared';
import { ConflictError, UnauthorizedError } from '../../shared/errors';
import type { PasswordHasher } from './password';
import type { TokenService } from './token';
import type { User, UserRepository } from './user.repository';

export function createAuthService(
  users: UserRepository,
  passwords: PasswordHasher,
  tokens: TokenService,
) {
  const signIn = async ({ id, name, email, role }: User): Promise<AuthResponse> => ({
    token: await tokens.issue({ id, role }),
    user: { id, name, email, role },
  });

  // Verified against when the email is unknown, so both failures take about the same time.
  const decoyHash = passwords.hash('decoy-password-for-unknown-accounts');

  return {
    async login({ email, password }: LoginInput): Promise<AuthResponse> {
      const user = await users.findByEmail(email);
      const matches = await passwords.verify(password, user?.passwordHash ?? (await decoyHash));
      if (!user || !matches) {
        throw new UnauthorizedError('Incorrect email or password.', 'INVALID_CREDENTIALS');
      }
      return signIn(user);
    },

    async register({ name, email, password }: RegisterInput): Promise<AuthResponse> {
      const passwordHash = await passwords.hash(password);
      const user = await users.create({ name, email, passwordHash });
      if (!user) {
        throw new ConflictError('An account with this email already exists.', 'EMAIL_TAKEN');
      }
      return signIn(user);
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;
