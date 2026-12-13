import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { anEvent, eventHandlers } from '../../test/fixtures';
import { renderApp, sessionFor } from '../../test/renderApp';
import { server } from '../../test/server';

const lantern = async () => within(await screen.findByRole('article', { name: /Lantern/ }));

describe('browsing as a visitor', () => {
  beforeEach(() => server.use(...eventHandlers([anEvent()])));

  it('opens on the home page with events and no sign-in prompt', async () => {
    renderApp('/');

    expect((await lantern()).getByRole('button', { name: 'Book' })).toBeEnabled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Log in' })).toBeInTheDocument();
  });

  it('opens and closes the sign-in window over the page', async () => {
    const { user } = renderApp('/');

    await user.click(screen.getByRole('button', { name: 'Log in' }));
    const dialog = within(screen.getByRole('dialog'));
    expect(dialog.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();

    await user.click(dialog.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('switches between signing up and signing in', async () => {
    const { user } = renderApp('/');

    await user.click(screen.getByRole('button', { name: 'Sign up' }));
    const dialog = within(screen.getByRole('dialog'));
    expect(dialog.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument();

    await user.click(dialog.getByRole('link', { name: 'Sign in' }));
    expect(dialog.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });

  it('introduces newcomers differently from returning users', async () => {
    const { user } = renderApp('/');

    await user.click(screen.getByRole('button', { name: 'Sign up' }));
    const dialog = within(screen.getByRole('dialog'));
    expect(dialog.getByText('Pick your seats')).toBeInTheDocument();

    await user.click(dialog.getByRole('link', { name: 'Sign in' }));
    expect(dialog.queryByText('Pick your seats')).not.toBeInTheDocument();
  });

  it('asks a visitor to sign in before booking, then stays on the page', async () => {
    server.use(http.post('*/api/auth/login', () => HttpResponse.json(sessionFor())));
    const { user } = renderApp('/');

    await user.click((await lantern()).getByRole('button', { name: 'Book' }));
    const dialog = within(screen.getByRole('dialog'));
    await user.type(dialog.getByLabelText('Email'), 'asha@example.com');
    await user.type(dialog.getByLabelText('Password'), 'correct-horse');
    await user.click(dialog.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('button', { name: 'Sign out' })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('switches to the dark theme and remembers it', async () => {
    const { user } = renderApp('/');

    await user.click(screen.getByRole('button', { name: 'Switch to dark theme' }));

    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('ebs.theme')).toBe('dark');
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument();
  });
});
