import { randomUUID } from 'node:crypto';
import { pino } from 'pino';
import { pinoHttp } from 'pino-http';

/** Structured request logs. Each request gets an id that is also returned to the client. */
export const requestLogger = (level: 'silent' | 'info' | 'error') =>
  pinoHttp({
    logger: pino({ level, redact: ['req.headers.authorization', 'req.headers.cookie'] }),
    genReqId: (_req, res) => {
      const id = randomUUID();
      res.setHeader('X-Request-Id', id);
      return id;
    },
  });
