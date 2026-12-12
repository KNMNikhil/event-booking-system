import { bookTicketsSchema, pageSchema } from '@ebs/shared';
import { Router, type RequestHandler } from 'express';
import { authOf } from '../../middleware/authenticate';
import { parseId, parseInput } from '../../shared/validation';
import type { BookingService } from './booking.service';

export function bookingRoutes(bookings: BookingService, signedIn: RequestHandler): Router {
  const router = Router();

  router.post('/events/:id/book', signedIn, async (req, res) => {
    const eventId = parseId(req.params.id);
    const { tickets } = parseInput(bookTicketsSchema, req.body, 'INVALID_TICKET_COUNT');
    res.status(201).json(await bookings.book(authOf(res).userId, eventId, tickets));
  });

  router.get('/bookings/me', signedIn, async (req, res) => {
    res.json(await bookings.listMine(authOf(res).userId, parseInput(pageSchema, req.query)));
  });

  router.post('/bookings/:id/cancel', signedIn, async (req, res) => {
    res.json(await bookings.cancel(authOf(res).userId, parseId(req.params.id)));
  });

  return router;
}
