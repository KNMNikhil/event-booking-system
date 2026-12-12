import { sessionStore } from './session';

export const UNAUTHORIZED_EVENT = 'ebs:unauthorized';

/** A failed request, carrying the API's stable error code and human-readable message. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface ErrorBody {
  error?: { code?: string; message?: string };
}

export async function api<T = unknown>(
  path: string,
  { method = 'GET', body }: { method?: string; body?: unknown } = {},
): Promise<T> {
  const session = sessionStore.load();
  const response = await fetch(new URL(`/api${path}`, window.location.origin), {
    method,
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(session ? { Authorization: `Bearer ${session.token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (response.status === 204) return undefined as T;
  const data: unknown = await response.json().catch(() => null);
  if (response.ok) return data as T;

  // Only an existing session can expire; a 401 while signing in is just a wrong password.
  if (response.status === 401 && session) window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
  const error = (data as ErrorBody | null)?.error;
  throw new ApiError(
    response.status,
    error?.code ?? 'UNKNOWN',
    error?.message ?? 'Something went wrong. Please try again.',
  );
}
