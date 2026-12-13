import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { anEvent, eventHandlers } from '../../test/fixtures';
import { renderApp } from '../../test/renderApp';
import { server } from '../../test/server';

const titles = () =>
  screen.getAllByRole('article').map((card) => card.querySelector('h3')?.textContent);

describe('refining the list', () => {
  beforeEach(() =>
    server.use(
      ...eventHandlers([
        anEvent({ id: 'a', name: 'Dear', ticketPrice: 900 }),
        anEvent({ id: 'b', name: 'Cheap', ticketPrice: 200 }),
        anEvent({ id: 'c', name: 'Gone', ticketPrice: 500, seatsAvailable: 0 }),
      ]),
    ),
  );

  it('sorts by price', async () => {
    const { user } = renderApp('/', { role: 'user' });
    await screen.findByRole('article', { name: 'Dear' });

    await user.selectOptions(screen.getByLabelText('Sort by'), 'Price: low to high');

    expect(titles()).toEqual(['Cheap', 'Gone', 'Dear']);
  });

  it('can hide sold-out events', async () => {
    const { user } = renderApp('/', { role: 'user' });
    await screen.findByRole('article', { name: 'Gone' });

    await user.click(screen.getByLabelText('Hide sold out'));

    expect(titles()).toEqual(['Dear', 'Cheap']);
    expect(screen.getByText('2 events')).toBeInTheDocument();
  });

  it('removes one filter at a time', async () => {
    const { user } = renderApp('/?venue=Marigold&maxPrice=1000', { role: 'user' });

    await user.click(await screen.findByRole('button', { name: 'Remove filter: Venue Marigold' }));

    expect(screen.getByLabelText('Venue')).toHaveValue('');
    expect(screen.getByLabelText('Max price')).toHaveValue('1000');
  });
});
