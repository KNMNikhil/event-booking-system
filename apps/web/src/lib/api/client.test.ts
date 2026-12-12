import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '../../test/server';
import { api, ApiError, UNAUTHORIZED_EVENT } from './client';
import { sessionStore } from './session';

const session = {
  token: 'jwt-123',
  user: { id: '1', name: 'Asha', email: 'asha@example.com', role: 'user' as const },
};

describe('api client', () => {
  it('sends the stored token and returns the JSON body', async () => {
    sessionStore.save(session);
    server.use(
      http.get('*/api/events', ({ request }) =>
        HttpResponse.json({ seen: request.headers.get('authorization') }),
      ),
    );

    await expect(api('/events')).resolves.toEqual({ seen: 'Bearer jwt-123' });
  });

  it('sends a JSON body', async () => {
    server.use(
      http.post('*/api/auth/login', async ({ request }) => HttpResponse.json(await request.json())),
    );

    await expect(api('/auth/login', { method: 'POST', body: { a: 1 } })).resolves.toEqual({ a: 1 });
  });

  it('handles an empty 204 response', async () => {
    server.use(http.delete('*/api/events/1', () => new HttpResponse(null, { status: 204 })));
    await expect(api('/events/1', { method: 'DELETE' })).resolves.toBeUndefined();
  });

  it('turns the error envelope into an ApiError', async () => {
    server.use(
      http.post('*/api/events/1/book', () =>
        HttpResponse.json(
          { error: { code: 'INSUFFICIENT_SEATS', message: 'Only 1 seat left for this event.' } },
          { status: 409 },
        ),
      ),
    );

    const failure = api('/events/1/book', { method: 'POST', body: { tickets: 2 } });

    await expect(failure).rejects.toBeInstanceOf(ApiError);
    await expect(failure).rejects.toMatchObject({
      status: 409,
      code: 'INSUFFICIENT_SEATS',
      message: 'Only 1 seat left for this event.',
    });
  });

  it('copes with an error that is not JSON', async () => {
    server.use(http.get('*/api/events', () => new HttpResponse('Bad gateway', { status: 502 })));
    await expect(api('/events')).rejects.toMatchObject({ status: 502, code: 'UNKNOWN' });
  });

  it('announces an expired session, but not a failed login attempt', async () => {
    const listener = vi.fn();
    window.addEventListener(UNAUTHORIZED_EVENT, listener);
    server.use(
      http.all('*/api/*', () =>
        HttpResponse.json({ error: { code: 'UNAUTHORIZED', message: 'no' } }, { status: 401 }),
      ),
    );

    await api('/auth/login', { method: 'POST', body: {} }).catch(() => undefined);
    expect(listener).not.toHaveBeenCalled();

    sessionStore.save(session);
    await api('/events').catch(() => undefined);
    expect(listener).toHaveBeenCalledOnce();
    window.removeEventListener(UNAUTHORIZED_EVENT, listener);
  });
});
