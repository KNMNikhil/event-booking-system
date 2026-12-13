import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { accounts } from './accounts';
import { signIn } from './helpers';

/** Entry animations are switched off so contrast is measured on the settled page. */
test.use({ contextOptions: { reducedMotion: 'reduce' } });

const violations = async (page: Page) =>
  (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()).violations.map(
    (violation) => `${violation.id}: ${violation.nodes.map((node) => node.target).join(', ')}`,
  );

test('main screens have no WCAG A or AA violations', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('article').first()).toBeVisible();
  expect(await violations(page)).toEqual([]);

  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  expect(await violations(page)).toEqual([]);

  await signIn(page, accounts.admin);
  await expect(page.getByRole('row').nth(1)).toBeVisible();
  expect(await violations(page)).toEqual([]);

  await page.getByRole('button', { name: 'Sign out' }).click();
  await signIn(page, accounts.user);
  await page.getByRole('article').first().getByRole('button', { name: 'Book' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(await violations(page)).toEqual([]);
  await page.getByRole('button', { name: 'Confirm booking' }).click();
  await expect(page.getByRole('button', { name: 'Tear off ticket' })).toBeVisible();
  expect(await violations(page)).toEqual([]);
  await page.getByRole('button', { name: 'Tear off ticket' }).click();
  await expect(page.getByRole('button', { name: 'Print ticket' })).toBeVisible();
  expect(await violations(page)).toEqual([]);

  await page.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('link', { name: 'My Bookings' }).click();
  await page.getByRole('button', { name: 'View ticket' }).first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(await violations(page)).toEqual([]);
});
