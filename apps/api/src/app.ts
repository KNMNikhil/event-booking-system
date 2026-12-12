import express, { type Express } from 'express';
import helmet from 'helmet';
import type { Database } from './db/client';
import { authenticate } from './middleware/authenticate';
import { errorHandler, notFound } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';
import { authRoutes } from './modules/auth/auth.routes';
import { createAuthService } from './modules/auth/auth.service';
import { createPasswordHasher } from './modules/auth/password';
import { createTokenService } from './modules/auth/token';
import { createUserRepository } from './modules/auth/user.repository';
import { createBookingRepository } from './modules/bookings/booking.repository';
import { bookingRoutes } from './modules/bookings/booking.routes';
import { createBookingService } from './modules/bookings/booking.service';
import { createEventRepository } from './modules/events/event.repository';
import { eventRoutes, publicEventRoutes } from './modules/events/event.routes';
import { createEventService } from './modules/events/event.service';
import { healthRoutes } from './modules/health.routes';
import type { Clock } from './shared/clock';

export interface AppConfig {
  jwtSecret: string;
  bcryptCost: number;
  /** Login/register attempts allowed per IP in a 15 minute window. */
  authRateLimit: number;
  logLevel: 'silent' | 'info' | 'error';
}

export interface AppDependencies {
  db: Database;
  clock: Clock;
  config: AppConfig;
}

/** Builds the Express application without listening, so tests and serverless can both use it. */
export function createApp({ db, clock, config }: AppDependencies): Express {
  const users = createUserRepository(db);
  const tokens = createTokenService(config.jwtSecret, clock);
  const auth = createAuthService(users, createPasswordHasher(config.bcryptCost), tokens);
  const signedIn = authenticate(tokens, users);
  const eventRepository = createEventRepository(db);
  const events = createEventService(eventRepository, clock);
  const bookings = createBookingService(createBookingRepository(db), eventRepository, clock);

  const app = express();
  // Behind Vercel's proxy the client IP is in X-Forwarded-For; the rate limiter needs it.
  app.set('trust proxy', 1);
  app.use(requestLogger(config.logLevel));
  app.use(helmet());
  app.use(express.json({ limit: '10kb' }));

  app.use('/api/health', healthRoutes(db));
  app.use('/api/auth', authRoutes(auth, config.authRateLimit));
  app.use('/api/public/events', publicEventRoutes(events));
  app.use('/api/events', eventRoutes(events, signedIn));
  app.use('/api', bookingRoutes(bookings, signedIn));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
