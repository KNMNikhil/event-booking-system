import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { sessionStore } from '../../lib/api/session';
import { apiError, eventHandlers, anEvent } from '../../test/fixtures';
import { renderApp, sessionFor } from '../../test/renderApp';
import { server } from '../../test/server';

describe('signing in and out', () => {
  beforeEach(() => server.use(...eventHandlers([])));

  it('sends signed-out visitors to the login screen', async () => {
    renderApp('/bookings');
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });

  it('logs in and returns to the page that was asked for', async () => {
    server.use(
      http.post('*/api/auth/login', () => HttpResponse.json(sessionFor())),
      http.get('*/api/bookings/me', () => HttpResponse.json({ data: [], meta: {} })),
    );
    const { user } = renderApp('/bookings');

    await user.type(screen.getByLabelText('Email'), 'asha@example.com');
    await user.type(screen.getByLabelText('Password'), 'correct-horse');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('heading', { name: 'My bookings' })).toBeInTheDocument();
    expect(sessionStore.load()?.token).toBe('jwt');
  });

  it('takes an admin straight to the admin panel', async () => {
    server.use(
      ...eventHandlers([]),
      http.post('*/api/auth/login', () => HttpResponse.json(sessionFor('admin'))),
    );
    const { user } = renderApp('/login');

    await user.type(screen.getByLabelText('Email'), 'asha@example.com');
    await user.type(screen.getByLabelText('Password'), 'correct-horse');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('heading', { name: 'Manage events' })).toBeInTheDocument();
  });

  it('shows why a login failed', async () => {
    server.use(
      http.post('*/api/auth/login', () =>
        apiError(401, 'INVALID_CREDENTIALS', 'Incorrect email or password.'),
      ),
    );
    const { user } = renderApp('/login');

    await user.type(screen.getByLabelText('Email'), 'asha@example.com');
    await user.type(screen.getByLabelText('Password'), 'nope-nope');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect email or password.');
  });

  it('validates the registration form before calling the API', async () => {
    const { user } = renderApp('/register');

    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByText('Enter your name.')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Use at least 8 characters.')).toBeInTheDocument();
  });

  it('registers and lands on the home page', async () => {
    server.use(http.post('*/api/auth/register', () => HttpResponse.json(sessionFor())));
    const { user } = renderApp('/register');

    await user.type(screen.getByLabelText('Name'), 'Asha Rao');
    await user.type(screen.getByLabelText('Email'), 'asha@example.com');
    await user.type(screen.getByLabelText('Password'), 'correct-horse');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByRole('button', { name: 'Sign out' })).toBeInTheDocument();
  });

  it('fills in the demo account on request', async () => {
    const { user } = renderApp('/login');

    await user.click(screen.getByRole('button', { name: 'Use demo account' }));

    expect(screen.getByLabelText('Email')).toHaveValue('demo@example.com');
  });

  it('signs out', async () => {
    const { user } = renderApp('/', { role: 'user' });

    await user.click(await screen.findByRole('button', { name: 'Sign out' }));

    // Signing out by choice returns to the home page, without asking to sign straight back in.
    expect(await screen.findByRole('button', { name: 'Log in' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(sessionStore.load()).toBeNull();
  });

  it('signs out when the server says the session has expired', async () => {
    server.use(
      http.get('*/api/bookings/me', () => apiError(401, 'UNAUTHORIZED', 'Session expired.')),
    );
    renderApp('/bookings', { role: 'user' });

    await waitFor(() => expect(sessionStore.load()).toBeNull());
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });

  it('keeps normal users out of the admin console', async () => {
    renderApp('/admin/events', { role: 'user' });

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });

  it('shows the admin link only to admins', async () => {
    renderApp('/', { role: 'admin' });
    expect(await screen.findByRole('link', { name: 'Admin' })).toBeInTheDocument();
  });
});

describe('admins manage events rather than booking them', () => {
  it('offers an admin no My Bookings link', async () => {
    renderApp('/', { role: 'admin' });
    expect(await screen.findByRole('link', { name: 'Admin' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'My Bookings' })).not.toBeInTheDocument();
  });

  it('sends an admin who opens My Bookings to the admin panel', async () => {
    server.use(...eventHandlers([]));
    renderApp('/bookings', { role: 'admin' });
    expect(await screen.findByRole('heading', { name: 'Manage events' })).toBeInTheDocument();
  });

  it('gives an admin no way to book', async () => {
    server.use(...eventHandlers([anEvent()]));
    renderApp('/', { role: 'admin' });
    const card = within(await screen.findByRole('article', { name: 'The Lantern Keeper' }));
    expect(card.getByRole('button', { name: 'Customers only' })).toBeDisabled();
  });
});

describe('admin panel link in the footer', () => {
  it('asks a visitor to sign in, then fills in the demo admin and opens the panel', async () => {
    let sent: unknown;
    server.use(
      ...eventHandlers([]),
      http.post('*/api/auth/login', async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json(sessionFor('admin'));
      }),
    );
    const { user } = renderApp('/');

    await user.click(await screen.findByRole('link', { name: 'Admin panel' }));
    await user.click(await screen.findByRole('button', { name: 'Use admin account' }));

    expect(await screen.findByRole('heading', { name: 'Manage events' })).toBeInTheDocument();
    expect(sent).toEqual({ email: 'admin-demo@example.com', password: 'Demo-admin-2026' });
  });

  it('is not offered to a signed-in customer', async () => {
    server.use(...eventHandlers([]));
    renderApp('/', { role: 'user' });
    expect(await screen.findByRole('contentinfo')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Admin panel' })).not.toBeInTheDocument();
  });
});
