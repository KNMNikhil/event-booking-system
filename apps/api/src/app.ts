import express, { type Express } from 'express';
import type { Database } from './db/client';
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

export function createApp(_dependencies: AppDependencies): Express {
  return express();
}
