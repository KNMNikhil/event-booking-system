import type { UserRole } from '@ebs/shared';
import { jwtVerify, SignJWT } from 'jose';
import type { Clock } from '../../shared/clock';

export interface TokenService {
  issue(user: { id: string; role: UserRole }): Promise<string>;
  /** Returns the user id, or null if the token is forged, malformed or expired. */
  verify(token: string): Promise<string | null>;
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
    async verify(token) {
      try {
        const { payload } = await jwtVerify(token, key, {
          algorithms: ['HS256'],
          currentDate: clock.now(),
        });
        return payload.sub ?? null;
      } catch {
        return null;
      }
    },
  };
}
