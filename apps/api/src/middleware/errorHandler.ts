import type { ErrorRequestHandler, RequestHandler } from 'express';
import { AppError, NotFoundError } from '../shared/errors';

export const notFound: RequestHandler = (req) => {
  throw new NotFoundError(`No route for ${req.method} ${req.path}.`);
};

/** Errors raised by Express's own body parser carry a `type` field. */
const BODY_PARSER_ERRORS: Record<string, AppError> = {
  'entity.parse.failed': new AppError(400, 'INVALID_JSON', 'The request body is not valid JSON.'),
  'entity.too.large': new AppError(413, 'PAYLOAD_TOO_LARGE', 'The request body is too large.'),
};

function toAppError(error: unknown): AppError | undefined {
  if (error instanceof AppError) return error;
  const type = (error as { type?: string } | null)?.type;
  return type ? BODY_PARSER_ERRORS[type] : undefined;
}

/** The single place where failures become HTTP responses, so every error has the same shape. */
export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  const known = toAppError(error);
  if (!known) {
    req.log?.error({ err: error }, 'Unhandled error');
    res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Something went wrong on our side.' },
    });
    return;
  }
  res.status(known.status).json({
    error: { code: known.code, message: known.message, details: known.details },
  });
};
