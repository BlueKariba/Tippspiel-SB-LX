import { test, expect } from '@playwright/test';

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'test-admin';

function uniqueName() {
  return `Tester-${Date.now()}`;
}

test('submit pick and see it in overview', async ({ page }) => {
  const name = uniqueName();
  await page.goto('/');

  await page.getByPlaceholder('Name eingeben').fill(name);
  await page.getByRole('button', { name: 'Abgeben' }).click();

  await expect(page.getByText('Gesamtübersicht')).toBeVisible();
  await expect(page.getByText(name)).toBeVisible();
});

test('admin excel export works', async ({ page }) => {
  await page.goto('/admin');
  await page.getByPlaceholder('Admin Passwort').fill(ADMIN_PASSWORD);
  await page.getByRole('button', { name: 'Einloggen' }).click();

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Excel Export (.xlsx)' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toContain('.xlsx');
});
