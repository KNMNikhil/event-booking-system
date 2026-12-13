import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { anEvent, eventHandlers, pageOf } from '../../test/fixtures';
import { renderApp } from '../../test/renderApp';
import { server } from '../../test/server';

const tabs = () => within(screen.getByRole('navigation', { name: 'Sections' }));

describe('navbar', () => {
  beforeEach(() => server.use(...eventHandlers([anEvent()])));

  it('offers each section as a tab, starting on "For you"', async () => {
    renderApp('/', { role: 'user' });
    await screen.findByRole('article', { name: 'The Lantern Keeper' });

    for (const name of ['Movies', 'Theatre', 'Concerts', 'Comedy', 'Sports', 'Dining']) {
      expect(tabs().getByRole('link', { name })).toBeInTheDocument();
    }
    expect(tabs().getByRole('link', { name: 'For you' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('region', { name: 'Curated for you' })).toBeInTheDocument();
  });

  it('opens a section with its own heading', async () => {
    const { user } = renderApp('/', { role: 'user' });
    await screen.findByRole('article', { name: 'The Lantern Keeper' });

    await user.click(tabs().getByRole('link', { name: 'Movies' }));

    expect(screen.getByRole('heading', { level: 2, name: 'Movies' })).toBeInTheDocument();
    expect(tabs().getByRole('link', { name: 'Movies' })).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('region', { name: 'Curated for you' })).not.toBeInTheDocument();
  });

  it('narrows everything to the chosen city', async () => {
    const cities: (string | null)[] = [];
    server.use(
      http.get('*/api/events/search', ({ request }) => {
        cities.push(new URL(request.url).searchParams.get('city'));
        return HttpResponse.json(pageOf([anEvent()]));
      }),
    );
    const { user } = renderApp('/', { role: 'user' });
    await screen.findByRole('article', { name: 'The Lantern Keeper' });

    await user.selectOptions(screen.getByLabelText('City'), 'Hyderabad');

    await waitFor(() => expect(cities.at(-1)).toBe('Hyderabad'));
    expect(tabs().getByRole('link', { name: 'Theatre' })).toHaveAttribute(
      'href',
      '/?category=theatre&city=Hyderabad',
    );
  });
});
