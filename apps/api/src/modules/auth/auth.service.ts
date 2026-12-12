import type { AuthResponse, RegisterInput } from '@ebs/shared';
import { ConflictError } from '../../shared/errors';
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

  return {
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
