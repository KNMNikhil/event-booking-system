/** `npm run screenshots` refreshes the images used in the README. */
import { expect, test, type Page } from '@playwright/test';
import { accounts } from './accounts';
import { signIn } from './helpers';

test.use({ contextOptions: { reducedMotion: 'reduce' }, viewport: { width: 1280, height: 800 } });

const shot = async (page: Page, name: string) => {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `docs/screenshots/${name}.png`, animations: 'disabled' });
};

test('capture the main screens', async ({ page }) => {
  await page.goto('/login');
  await shot(page, '01-sign-in');

  await signIn(page, accounts.user);
  await expect(page.getByRole('article').first()).toBeVisible();
  await shot(page, '02-discover');
  await page.getByRole('heading', { name: 'Upcoming events' }).scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 560);
  await page.waitForTimeout(300);
  await shot(page, '03-event-grid');

  await page.goto('/');
  await page.getByRole('article', { name: 'The Lantern Keeper' }).getByRole('link').last().click();
  await expect(page.getByRole('heading', { level: 1, name: 'The Lantern Keeper' })).toBeVisible();
  await shot(page, '04-event-detail');

  await page.getByRole('button', { name: 'Book' }).click();
  await page.getByRole('button', { name: 'More tickets' }).click();
  await shot(page, '05-book-tickets');
  await page.getByRole('button', { name: 'Confirm booking' }).click();
  await page.getByRole('link', { name: 'View ticket' }).click();
  await expect(page.getByText('Admits 2')).toBeVisible();
  await shot(page, '06-e-ticket');
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Cancel booking' })).toBeVisible();
  await shot(page, '07-my-bookings');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('article').first()).toBeVisible();
  await shot(page, '08-mobile-discover');

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole('button', { name: 'Sign out' }).click();
  await signIn(page, accounts.admin);
  await page.goto('/admin/events');
  await expect(page.getByRole('row').nth(1)).toBeVisible();
  await shot(page, '09-admin');
  await page.getByRole('button', { name: 'Add event' }).click();
  await shot(page, '10-admin-add-event');
});
