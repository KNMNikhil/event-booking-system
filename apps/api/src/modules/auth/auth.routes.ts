import { registerSchema } from '@ebs/shared';
import { Router } from 'express';
import { parseInput } from '../../shared/validation';
import type { AuthService } from './auth.service';

export function authRoutes(auth: AuthService): Router {
  const router = Router();

  router.post('/register', async (req, res) => {
    res.status(201).json(await auth.register(parseInput(registerSchema, req.body)));
  });

  return router;
}
