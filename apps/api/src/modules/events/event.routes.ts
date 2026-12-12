import { createEventSchema, pageSchema } from '@ebs/shared';
import { Router, type RequestHandler } from 'express';
import { requireRole } from '../../middleware/authenticate';
import { parseId, parseInput } from '../../shared/validation';
import type { EventService } from './event.service';

/** Every event endpoint needs a signed-in user; changes additionally need the admin role. */
export function eventRoutes(events: EventService, signedIn: RequestHandler): Router {
  const router = Router();
  const adminOnly = [signedIn, requireRole('admin')];

  router.get('/', signedIn, async (req, res) => {
    res.json(await events.listUpcoming(parseInput(pageSchema, req.query)));
  });

  router.get('/:id', signedIn, async (req, res) => {
    res.json(await events.getById(parseId(req.params.id)));
  });

  router.post('/', ...adminOnly, async (req, res) => {
    res.status(201).json(await events.create(parseInput(createEventSchema, req.body)));
  });

  return router;
}
