import { randomUUID } from 'node:crypto';
import { test, expect } from '@playwright/test';

test('signing out clears drafts before an editor signs in', async ({ page }) => {
  const button = name => page.getByRole('button', { name, exact: true });
  const editorPassword = randomUUID();
  await page.goto('/admin?lang=en');
  await page.fill('#admin-password', process.env.TEST_LOGIN);
  await button('Sign in').click();
  await button('Users').click();
  await page.getByLabel('Username').fill('tour-editor');
  await page.getByLabel('Temporary password', { exact: false }).fill(editorPassword);
  await button('Create account').click();
  await expect(page.getByRole('cell', { name: 'tour-editor' })).toBeVisible();
  await button('Tours').click();
  await button('Add tour').click();
  await page.getByLabel('Title', { exact: true }).fill('Private draft');

  await page.route('**/admin/logout', route => route.fulfill({ status: 503 }), { times: 1 });
  await button('Sign out').click();
  await expect(page.getByRole('alert')).toContainText('Sign out failed');
  await button('Sign out').click();
  await page.fill('#admin-username', 'tour-editor');
  await page.fill('#admin-password', editorPassword);
  await button('Sign in').click();
  await expect(page.getByText('Signed in as tour-editor (editor)')).toBeVisible();
  await expect(button('Users')).toHaveCount(0);
  await expect(button('Bookings')).toHaveCount(0);
  await expect(page.locator('.tour-editor')).toHaveCount(0);
  await button('Add tour').click();
  await expect(page.getByLabel('Title', { exact: true })).toHaveValue('');
});
