import { loginSchema, registerSchema } from '@ebs/shared';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { AppError } from '../../shared/errors';
import { parseInput } from '../../shared/validation';
import type { AuthService } from './auth.service';

export function authRoutes(auth: AuthService, attemptsPerWindow: number): Router {
  const router = Router();

  // Counters live in process memory, so on serverless each instance limits independently.
  router.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: attemptsPerWindow,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      handler: (_req, _res, next) =>
        next(new AppError(429, 'TOO_MANY_REQUESTS', 'Too many attempts. Try again later.')),
    }),
  );

  router.post('/login', async (req, res) => {
    res.json(await auth.login(parseInput(loginSchema, req.body)));
  });

  router.post('/register', async (req, res) => {
    res.status(201).json(await auth.register(parseInput(registerSchema, req.body)));
  });

  return router;
}
