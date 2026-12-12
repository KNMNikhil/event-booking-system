import { sql } from 'drizzle-orm';
import { Router } from 'express';
import type { Database } from '../db/client';

export function healthRoutes(db: Database): Router {
  return Router().get('/', async (_req, res) => {
    try {
      await db.execute(sql`select 1`);
      res.json({ status: 'ok', database: 'up' });
    } catch {
      res.status(503).json({ status: 'error', database: 'down' });
    }
  });
}
