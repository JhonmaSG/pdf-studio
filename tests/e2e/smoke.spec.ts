import { test, expect } from '@playwright/test';

test('foundation loads', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'PDF Studio, inicio' })).toBeVisible();
});
