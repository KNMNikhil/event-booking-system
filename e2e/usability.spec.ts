import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { accounts } from './accounts';
import { signIn } from './helpers';

test('editing in the middle of a filter keeps the cursor there', async ({ page }) => {
  await page.goto('/');
  const venue = page.getByLabel('Venue', { exact: true });
  await venue.pressSequentially('Marigold', { delay: 40 });
  for (let i = 0; i < 4; i++) await venue.press('ArrowLeft');
  await venue.pressSequentially('XY', { delay: 60 });
  await expect(venue).toHaveValue('MariXYgold');
});

test('moving to another section starts at its top', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('article').first()).toBeVisible();
  await page.getByRole('contentinfo').getByRole('link', { name: 'Sports tickets' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Sports' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('the admin page never scrolls sideways on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await signIn(page, accounts.admin);
  await page.getByRole('link', { name: 'Admin', exact: true }).click();
  await expect(page.getByRole('row').nth(1)).toBeVisible();
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(extra).toBeLessThanOrEqual(0);
});

test('the header gives the screen back on a phone, keeping the tabs', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await expect(page.getByRole('article').first()).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 1200));
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeInViewport();
  await expect(page.getByLabel('Search events')).not.toBeInViewport();
});

test('an event page has no accessibility violations', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('article').first().getByRole('link').last().click();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.waitForTimeout(900);
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  const listRules = await new AxeBuilder({ page })
    .withRules(['definition-list', 'dlitem'])
    .analyze();
  expect([...violations, ...listRules.violations].map((violation) => violation.id)).toEqual([]);
});

test('the logo and account buttons share one row on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await signIn(page, accounts.admin);
  await page.getByLabel('City', { exact: true }).selectOption('Hyderabad');
  const middle = async (name: 'CUE' | 'Sign out') => {
    const target =
      name === 'CUE'
        ? page.getByRole('banner').getByRole('link').first()
        : page.getByRole('button', { name });
    const box = (await target.boundingBox())!;
    return box.y + box.height / 2;
  };
  expect(Math.abs((await middle('CUE')) - (await middle('Sign out')))).toBeLessThan(6);
});

test('the home page loads its pictures from this site only', async ({ page }) => {
  const elsewhere: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (request.resourceType() === 'image' && url.hostname !== 'localhost') {
      elsewhere.push(url.hostname);
    }
  });
  await page.goto('/');
  await expect(page.getByRole('article').first()).toBeVisible();
  await page.waitForTimeout(1500);
  expect(elsewhere).toEqual([]);
});

test('a page that fails to download says so and can be reloaded', async ({ page }) => {
  await page.route('**/assets/AdminEventsPage-*.js', (route) => route.abort());
  await signIn(page, accounts.admin);
  await page.getByRole('link', { name: 'Admin', exact: true }).click();

  await expect(page.getByRole('heading', { name: 'This page did not load' })).toBeVisible();
  await page.unroute('**/assets/AdminEventsPage-*.js');
  await page.getByRole('button', { name: 'Reload' }).click();
  await expect(page.getByRole('heading', { name: 'Manage events' })).toBeVisible();
});
