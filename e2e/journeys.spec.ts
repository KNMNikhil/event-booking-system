import { expect, test } from '@playwright/test';
import { accounts } from './accounts';
import { signIn } from './helpers';

test('a visitor registers, finds a play, books, views the ticket and cancels', async ({ page }) => {
  await page.goto('/register');
  await page.getByLabel('Name').fill('Ravi Kumar');
  await page.getByLabel('Email').fill(`ravi.${Date.now()}@example.com`);
  await page.getByLabel('Password', { exact: true }).fill('a-long-passphrase');
  await page.getByRole('button', { name: 'Create account' }).click();

  await page.getByLabel('Search events').fill('Lantern');
  const card = page.getByRole('article', { name: 'The Lantern Keeper' });
  await expect(page.getByRole('article')).toHaveCount(1);

  await card.getByRole('button', { name: 'Book' }).click();
  await page.getByRole('button', { name: 'More tickets' }).click();
  await expect(page.getByTestId('total-price')).toHaveText('₹900.00');
  await page.getByRole('button', { name: 'Confirm booking' }).click();

  await page.getByRole('button', { name: 'Tear off ticket' }).click();
  await page.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('link', { name: 'My Bookings' }).click();
  await page.getByRole('button', { name: 'View ticket' }).first().click();
  const ticket = page.getByRole('dialog');
  await expect(ticket.getByText('Admit 2')).toBeVisible();
  await ticket.getByRole('button', { name: 'Close' }).click();

  await page.getByRole('button', { name: 'Cancel booking' }).click();
  await page.getByRole('button', { name: 'Yes, cancel it' }).click();
  await expect(page.getByRole('tab', { name: 'Cancelled (1)' })).toBeVisible();
});

test('sold-out events cannot be booked', async ({ page }) => {
  await signIn(page, accounts.user);
  const soldOut = page.getByRole('article', { name: 'Two Chairs, One Window' });
  await expect(soldOut.getByRole('button', { name: 'Sold out' })).toBeDisabled();
});

test('filters narrow the list by category and price', async ({ page }) => {
  await signIn(page, accounts.user);
  await page.getByRole('link', { name: 'Concerts', exact: true }).click();
  await expect(page.getByRole('article')).toHaveCount(2);
  await page.getByLabel('Max price').fill('1300');
  await expect(page.getByRole('article')).toHaveCount(1);
});

test('an admin adds, edits, grows and deletes an event', async ({ page }) => {
  await signIn(page, accounts.admin);
  const dialog = page.getByRole('dialog');

  await page.getByRole('button', { name: 'Add event' }).click();
  await dialog.getByLabel('Event code').fill('E2E-1');
  await dialog.getByLabel('Name').fill('Rehearsal Night');
  await dialog.getByLabel('Venue').fill('Town Hall');
  await dialog.getByLabel('Date and time').fill('2099-05-01T19:30');
  await dialog.getByLabel('Ticket price (₹)').fill('250');
  await dialog.getByLabel('Seats available').fill('40');
  await dialog.getByRole('button', { name: 'Save event' }).click();
  const row = page.getByRole('row', { name: /Rehearsal Night/ });
  await expect(row).toContainText('40');

  // A duplicate code is refused with a clear message.
  await page.getByRole('button', { name: 'Edit Rehearsal Night' }).click();
  await dialog.getByLabel('Event code').fill('THE-101');
  await dialog.getByRole('button', { name: 'Save event' }).click();
  await expect(dialog.getByRole('alert')).toContainText('already exists');
  await dialog.getByLabel('Event code').fill('E2E-1');
  await dialog.getByLabel('Venue').fill('Civic Theatre');
  await dialog.getByRole('button', { name: 'Save event' }).click();
  await expect(row).toContainText('Civic Theatre');

  await page.getByRole('button', { name: 'Add seats to Rehearsal Night' }).click();
  await dialog.getByLabel('Seats to add').fill('10');
  await dialog.getByRole('button', { name: 'Add seats' }).click();
  await expect(row).toContainText('50');

  await page.getByRole('button', { name: 'Delete Rehearsal Night' }).click();
  await dialog.getByRole('button', { name: 'Delete event' }).click();
  await expect(row).toHaveCount(0);
});

test('a visitor browses without an account and is asked to sign in to book', async ({ page }) => {
  await page.goto('/');
  const card = page.getByRole('article', { name: 'The Lantern Keeper' });
  await card.getByRole('button', { name: 'Book' }).click();

  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Use demo account' }).click();
  await dialog.getByRole('button', { name: 'Sign in' }).click();

  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
  await expect(dialog).toHaveCount(0);
  await card.getByRole('button', { name: 'Book' }).click();
  await expect(page.getByRole('button', { name: 'Confirm booking' })).toBeVisible();
});
