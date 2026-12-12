import {
  createEventSchema,
  pageSchema,
  searchSchema,
  updateEventSchema,
  addSeatsSchema,
} from '@ebs/shared';
import { Router, type RequestHandler } from 'express';
import { authOf, requireRole } from '../../middleware/authenticate';
import { parseId, parseInput } from '../../shared/validation';
import type { EventService } from './event.service';

/**
 * Read-only browsing for visitors who have not signed in. It runs as a normal user, so past
 * events stay hidden.
 */
export function publicEventRoutes(events: EventService): Router {
  const router = Router();

  router.get('/', async (req, res) => {
    res.json(await events.search(parseInput(searchSchema, req.query), 'user'));
  });

  router.get('/:id', async (req, res) => {
    res.json(await events.getById(parseId(req.params.id)));
  });

  return router;
}

/** Every event endpoint needs a signed-in user; changes additionally need the admin role. */
export function eventRoutes(events: EventService, signedIn: RequestHandler): Router {
  const router = Router();
  const adminOnly = [signedIn, requireRole('admin')];

  router.get('/', signedIn, async (req, res) => {
    res.json(await events.listUpcoming(parseInput(pageSchema, req.query)));
  });

  // Registered before `/:id`, otherwise "search" would be read as an event id.
  router.get('/search', signedIn, async (req, res) => {
    res.json(await events.search(parseInput(searchSchema, req.query), authOf(res).role));
  });

  router.get('/:id', signedIn, async (req, res) => {
    res.json(await events.getById(parseId(req.params.id)));
  });

  router.post('/', ...adminOnly, async (req, res) => {
    res.status(201).json(await events.create(parseInput(createEventSchema, req.body)));
  });

  router.put('/:id', ...adminOnly, async (req, res) => {
    const id = parseId(req.params.id);
    res.json(await events.update(id, parseInput(updateEventSchema, req.body)));
  });

  router.delete('/:id', ...adminOnly, async (req, res) => {
    await events.remove(parseId(req.params.id));
    res.status(204).end();
  });

  router.post('/:id/add-seats', ...adminOnly, async (req, res) => {
    const id = parseId(req.params.id);
    res.json(await events.addSeats(id, parseInput(addSeatsSchema, req.body).seats));
  });

  return router;
}
