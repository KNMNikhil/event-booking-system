/** `npm run screenshots` refreshes the images used in the README. */
import { expect, test, type Page } from '@playwright/test';
import { accounts } from './accounts';
import { signIn } from './helpers';

test.use({
  contextOptions: { reducedMotion: 'reduce' },
  viewport: { width: 1280, height: 800 },
});

/** Waits for the photographs on screen, so no card is captured blank. */
const picturesLoaded = (page: Page) =>
  page.waitForFunction(() =>
    [...document.images]
      .filter((image) => {
        const box = image.getBoundingClientRect();
        const vertical = box.bottom > 0 && box.top < window.innerHeight;
        // Rows scroll sideways; pictures parked off to the side are never fetched.
        return vertical && box.right > 0 && box.left < window.innerWidth && box.width > 0;
      })
      .every((image) => image.complete && image.naturalWidth > 0),
  );

const shot = async (page: Page, name: string) => {
  await page.evaluate(() => document.fonts.ready);
  await picturesLoaded(page);
  await page.screenshot({ path: `docs/screenshots/${name}.png`, animations: 'disabled' });
};

test('capture the main screens', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('article').first()).toBeVisible();
  await shot(page, '01-home');

  const curated = page.getByRole('region', { name: 'Curated for you' });
  await curated.evaluate((row) => {
    window.scrollTo(0, row.getBoundingClientRect().top + window.scrollY - 150);
  });
  await shot(page, '14-curated');

  await page
    .getByRole('navigation', { name: 'Sections' })
    .getByRole('link', { name: 'Movies' })
    .click();
  await expect(page.getByRole('heading', { level: 2, name: 'Movies' })).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(4);
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot(page, '15-movies');
  await page.getByRole('link', { name: 'For you' }).click();
  await expect(page.getByRole('article')).toHaveCount(19);

  await page.getByRole('heading', { name: 'Upcoming events' }).evaluate((heading) => {
    window.scrollTo(0, heading.getBoundingClientRect().top + window.scrollY - 90);
  });
  await shot(page, '02-filters-and-events');

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole('button', { name: 'Sign up' }).click();
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  await page.waitForTimeout(1500);
  await shot(page, '03-sign-up');
  await page.getByRole('button', { name: 'Close' }).click();

  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await page.waitForTimeout(1500);
  await shot(page, '05-log-in');
  await page.getByRole('button', { name: 'Close' }).click();

  await signIn(page, accounts.user);
  await page.getByRole('article', { name: 'The Lantern Keeper' }).getByRole('link').last().click();
  await expect(page.getByRole('heading', { level: 1, name: 'The Lantern Keeper' })).toBeVisible();
  await shot(page, '06-event-detail');

  await page.getByRole('button', { name: 'Book' }).click();
  await page.getByRole('button', { name: 'More tickets' }).click();
  await shot(page, '07-book-tickets');
  await page.getByRole('button', { name: 'Confirm booking' }).click();
  await expect(page.getByRole('button', { name: 'Tear off ticket' })).toBeVisible({
    timeout: 15_000,
  });
  await page.waitForTimeout(900);
  await shot(page, '13-booking-confirmed');
  await page.getByRole('button', { name: 'Tear off ticket' }).click();
  await page.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('link', { name: 'My Bookings' }).click();
  await page.getByRole('button', { name: 'View ticket' }).first().click();
  await expect(page.getByText('Admit 2')).toBeVisible();
  await page.waitForTimeout(600);
  await shot(page, '08-e-ticket');
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Cancel booking' })).toBeVisible();
  await shot(page, '09-my-bookings');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('article').first()).toBeVisible();
  await shot(page, '10-mobile');

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole('button', { name: 'Sign out' }).click();
  await signIn(page, accounts.admin);
  await expect(page.getByRole('row').nth(1)).toBeVisible();
  await shot(page, '11-admin');
  await page.getByRole('button', { name: 'Add event' }).click();
  await shot(page, '12-admin-add-event');
});
