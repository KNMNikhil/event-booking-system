import type { UserRole } from '@ebs/shared';
import type { RequestHandler } from 'express';
import type { TokenService } from '../modules/auth/token';
import type { UserRepository } from '../modules/auth/user.repository';

export function authenticate(_tokens: TokenService, _users: UserRepository): RequestHandler {
  return (_req, _res, next) => next(new Error('not implemented'));
}

export function requireRole(_role: UserRole): RequestHandler {
  return (_req, _res, next) => next(new Error('not implemented'));
}
