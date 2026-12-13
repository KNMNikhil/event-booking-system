import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { anEvent, apiError, eventHandlers, pageOf } from '../../test/fixtures';
import { renderApp } from '../../test/renderApp';
import { server } from '../../test/server';

const home = (path = '/') => renderApp(path, { role: 'user' });
const card = async (name: string) => (await screen.findByRole('article', { name })) as HTMLElement;

describe('discover page', () => {
  it('shows no filters until For you is ready to sit above them', async () => {
    server.use(...eventHandlers([anEvent()]));
    home();

    expect(screen.queryByLabelText('Venue')).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Upcoming events' })).not.toBeInTheDocument();
    expect(await screen.findByLabelText('Venue')).toBeInTheDocument();
  });

  it('shows each upcoming event with its venue and price', async () => {
    server.use(...eventHandlers([anEvent()]));
    home();

    const lantern = within(await card('The Lantern Keeper'));

    expect(lantern.getByText('Marigold Playhouse, Hyderabad')).toBeInTheDocument();
    expect(lantern.getByText('₹450')).toBeInTheDocument();
    expect(lantern.getByRole('button', { name: 'Book' })).toBeEnabled();
  });

  it.each([
    ['Sold out', { seatsAvailable: 0 }],
    ['Event started', { startsAt: '2001-01-01T10:00:00.000Z' }],
  ])('disables booking and says "%s"', async (label, overrides) => {
    server.use(...eventHandlers([anEvent(overrides)]));
    home();

    const lantern = within(await card('The Lantern Keeper'));

    expect(lantern.getByRole('button', { name: label })).toBeDisabled();
  });

  it('warns when few seats remain', async () => {
    server.use(...eventHandlers([anEvent({ seatsAvailable: 4 })]));
    home();
    expect(within(await card('The Lantern Keeper')).getByText('4 seats left')).toBeInTheDocument();
  });

  it('asks the search endpoint when filters are set, using the URL', async () => {
    const queries: string[] = [];
    server.use(
      http.get('*/api/events/search', ({ request }) => {
        queries.push(new URL(request.url).search);
        return HttpResponse.json(pageOf([anEvent()]));
      }),
      http.get('*/api/events', () => HttpResponse.json(pageOf([anEvent()]))),
    );
    const { user } = home('/?category=theatre');
    await card('The Lantern Keeper');

    await user.type(screen.getByLabelText('Venue'), 'Marigold');
    // The slider tops out at the dearest ticket, here ₹450, so choose less than that.
    fireEvent.change(screen.getByLabelText('Max price'), { target: { value: '400' } });

    await waitFor(() =>
      expect(queries.at(-1)).toBe('?category=theatre&venue=Marigold&maxPrice=400'),
    );
    expect(screen.getByRole('link', { name: 'Theatre' })).toHaveAttribute('aria-current', 'page');
  });

  it('searches by any term from the header', async () => {
    const queries: string[] = [];
    server.use(
      http.get('*/api/events', () => HttpResponse.json(pageOf([anEvent()]))),
      http.get('*/api/events/search', ({ request }) => {
        queries.push(new URL(request.url).searchParams.get('q') ?? '');
        return HttpResponse.json(pageOf([]));
      }),
    );
    const { user } = home();
    await card('The Lantern Keeper');

    await user.type(screen.getByLabelText('Search events'), 'jazz');

    expect(await screen.findByText('No events match')).toBeInTheDocument();
    expect(queries).toContain('jazz');
  });

  it('clears the filters but stays in the section', async () => {
    server.use(...eventHandlers([anEvent()]));
    const { user } = home('/?venue=Nowhere&category=concert');

    await user.click(await screen.findByRole('button', { name: 'Clear filters' }));

    expect(screen.getByLabelText('Venue')).toHaveValue('');
    expect(screen.getByRole('link', { name: 'Concerts' })).toHaveAttribute('aria-current', 'page');
  });

  it('offers a retry when loading fails', async () => {
    server.use(http.get('*/api/events', () => apiError(500, 'INTERNAL_ERROR', 'Server trouble.')));
    const { user } = home();
    expect(await screen.findByText('Server trouble.')).toBeInTheDocument();

    server.use(...eventHandlers([anEvent()]));
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await card('The Lantern Keeper')).toBeInTheDocument();
  });
});
