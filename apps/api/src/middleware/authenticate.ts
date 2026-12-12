import type { UserRole } from '@ebs/shared';
import type { RequestHandler } from 'express';
import type { TokenService } from '../modules/auth/token';
import type { UserRepository } from '../modules/auth/user.repository';
import { ForbiddenError, UnauthorizedError } from '../shared/errors';

export interface AuthContext {
  userId: string;
  role: UserRole;
}

/** Reads the caller's identity set by `authenticate`. */
export const authOf = (res: { locals: Record<string, unknown> }) => res.locals.auth as AuthContext;

export function authenticate(tokens: TokenService, users: UserRepository): RequestHandler {
  return async (req, res, next) => {
    const [scheme, token] = req.headers.authorization?.split(' ') ?? [];
    if (scheme !== 'Bearer' || !token) throw new UnauthorizedError();

    const userId = await tokens.verify(token);
    // The role comes from the database, so demoting or deleting a user takes effect at once.
    const user = userId ? await users.findById(userId) : null;
    if (!user) throw new UnauthorizedError('Your session is invalid or has expired.');

    res.locals.auth = { userId: user.id, role: user.role } satisfies AuthContext;
    next();
  };
}

export function requireRole(role: UserRole): RequestHandler {
  return (_req, res, next) => {
    if (authOf(res).role !== role) throw new ForbiddenError();
    next();
  };
}
