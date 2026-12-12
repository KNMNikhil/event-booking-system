import type { UserRole } from '@ebs/shared';
import { SignJWT } from 'jose';
import type { Clock } from '../../shared/clock';

export interface TokenService {
  issue(user: { id: string; role: UserRole }): Promise<string>;
}

const LIFETIME_SECONDS = 60 * 60 * 24;

export function createTokenService(secret: string, clock: Clock): TokenService {
  const key = new TextEncoder().encode(secret);
  return {
    issue({ id, role }) {
      const issuedAt = Math.floor(clock.now().getTime() / 1000);
      return new SignJWT({ role })
        .setProtectedHeader({ alg: 'HS256' })
        .setSubject(id)
        .setIssuedAt(issuedAt)
        .setExpirationTime(issuedAt + LIFETIME_SECONDS)
        .sign(key);
    },
  };
}
