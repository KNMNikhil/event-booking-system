import { bookTicketsSchema } from '@ebs/shared';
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

  return router;
}
