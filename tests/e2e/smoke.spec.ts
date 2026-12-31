import { test, expect } from '@playwright/test';

const routes = [
  ['/tools/merge', 'Unir PDF'], ['/tools/split', 'Dividir PDF'], ['/tools/organize', 'Organizar PDF'],
  ['/tools/rotate', 'Rotar PDF'], ['/tools/delete-pages', 'Eliminar páginas de PDF'], ['/tools/jpg-to-pdf', 'JPG a PDF'],
  ['/tools/pdf-to-jpg', 'PDF a JPG'], ['/tools/watermark', 'Marca de agua'], ['/tools/page-numbers', 'Numerar páginas'], ['/tools/sign', 'Firmar PDF'],
] as const;

test('foundation loads', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'PDF Studio, inicio' })).toBeVisible();
});

test('all ten tool routes expose functional accessible workflows', async ({ page }) => {
  for (const [route, heading] of routes) {
    await page.goto(`/#${route}`);
    await expect(page.getByRole('heading', { name: heading })).toBeVisible();
    await expect(page.locator('body')).not.toContainText('estará disponible en el flujo');
    await expect(page.locator('button').first()).toBeVisible();
  }
});
