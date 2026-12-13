import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { anEvent, eventHandlers, pageOf } from '../../test/fixtures';
import { renderApp } from '../../test/renderApp';
import { server } from '../../test/server';

const events = [
  anEvent({ id: 'a', name: 'First Night', ticketPrice: 900 }),
  anEvent({ id: 'b', name: 'Second Night', ticketPrice: 400 }),
];
const slides = () => within(screen.getByRole('region', { name: 'Featured events' }));
const showing = () => slides().getByRole('heading', { level: 2 }).textContent;
const loaded = () => screen.findByRole('region', { name: 'Featured events' });

/** Records the search parameters of every filtered request. */
function recordSearches() {
  const searches: URLSearchParams[] = [];
  server.use(
    http.get('*/api/events', () => HttpResponse.json(pageOf(events))),
    http.get('*/api/events/search', ({ request }) => {
      searches.push(new URL(request.url).searchParams);
      return HttpResponse.json(pageOf(events));
    }),
  );
  return searches;
}

describe('featured slideshow', () => {
  afterEach(() => vi.useRealTimers());

  it('loops in both directions', async () => {
    server.use(...eventHandlers(events));
    const { user } = renderApp('/', { role: 'user' });
    await loaded();
    const next = slides().getByRole('button', { name: 'Next featured event' });
    const previous = slides().getByRole('button', { name: 'Previous featured event' });

    expect(showing()).toBe('First Night');
    await user.click(previous);
    expect(showing()).toBe('Second Night');
    await user.click(next);
    await user.click(next);
    expect(showing()).toBe('Second Night');
    await user.click(next);
    expect(showing()).toBe('First Night');
  });

  it('advances by itself every few seconds, until paused', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    server.use(...eventHandlers(events));
    renderApp('/', { role: 'user' });
    await loaded();

    act(() => vi.advanceTimersByTime(6000));
    expect(showing()).toBe('Second Night');

    fireEvent.click(slides().getByRole('button', { name: 'Pause slideshow' }));
    act(() => vi.advanceTimersByTime(20_000));
    expect(showing()).toBe('Second Night');
  });
});

describe('filters', () => {
  it('picks a date range by clicking two days', async () => {
    const searches = recordSearches();
    const { user } = renderApp('/', { role: 'user' });
    await loaded();
    const days = within(screen.getByRole('group', { name: 'Choose dates' })).getAllByRole('button');

    await user.click(days[1]!);
    await user.click(days[4]!);

    await waitFor(() => expect(searches.at(-1)?.get('to')).toBeTruthy());
    await waitFor(() =>
      expect(searches.at(-1)!.get('from')! < searches.at(-1)!.get('to')!).toBe(true),
    );
  });

  it('sets the highest price with a slider', async () => {
    const searches = recordSearches();
    renderApp('/', { role: 'user' });
    await loaded();

    fireEvent.change(screen.getByLabelText('Max price'), { target: { value: '500' } });

    await waitFor(() => expect(searches.at(-1)?.get('maxPrice')).toBe('500'));
  });

  it('leaves the slideshow and rows where they are while filtering', async () => {
    server.use(...eventHandlers(events));
    const { user } = renderApp('/', { role: 'user' });
    await loaded();

    await user.click(screen.getByRole('button', { name: 'Next 7 days' }));

    expect(screen.getByRole('region', { name: 'Featured events' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Curated for you' })).toBeInTheDocument();
  });
});

describe('page chrome', () => {
  it('greets the user by first name and has no demonstration note', async () => {
    server.use(...eventHandlers(events));
    renderApp('/', { role: 'user' });
    await loaded();

    expect(within(screen.getByRole('banner')).getByText('Asha')).toBeInTheDocument();
    expect(screen.queryByText('Asha Rao')).not.toBeInTheDocument();
    expect(screen.queryByText(/demonstration project/i)).not.toBeInTheDocument();
  });
});
