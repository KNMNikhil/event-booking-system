import { expect, test } from '@playwright/test';
import { accounts } from './accounts';
import { signIn } from './helpers';

test('the content security policy blocks nothing the app needs', async ({ page }) => {
  const problems: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text());
  });
  page.on('pageerror', (error) => problems.push(error.message));

  const response = await page.goto('/login');
  expect(response?.headers()['content-security-policy']).toContain("script-src 'self'");

  await signIn(page, accounts.admin);
  await page.getByRole('link', { name: 'Admin', exact: true }).click();
  await page.getByRole('button', { name: 'Add event' }).click();
  await page.getByRole('button', { name: 'Save event' }).click();
  await expect(page.getByText('Enter the event code.')).toBeVisible();

  expect(problems).toEqual([]);
});
