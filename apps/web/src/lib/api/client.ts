export const UNAUTHORIZED_EVENT = 'ebs:unauthorized';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export async function api<T = unknown>(
  _path: string,
  _options: { method?: string; body?: unknown } = {},
): Promise<T> {
  throw new Error('not implemented');
}
