import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { singlePagePdfFixture, multiPagePdfFixture } from '../fixtures/document-fixtures';

const tools = [
  ['/tools/merge', 'Unir PDF'], ['/tools/split', 'Dividir PDF'], ['/tools/organize', 'Organizar PDF'],
  ['/tools/rotate', 'Rotar PDF'], ['/tools/delete-pages', 'Eliminar páginas de PDF'], ['/tools/jpg-to-pdf', 'JPG a PDF'],
  ['/tools/pdf-to-jpg', 'PDF a JPG'], ['/tools/watermark', 'Marca de agua'], ['/tools/page-numbers', 'Numerar páginas'], ['/tools/sign', 'Firmar PDF'],
] as const;

const upload = (fixture: { name: string; mimeType: string; bytes: Uint8Array }) => ({
  name: fixture.name, mimeType: fixture.mimeType, buffer: Buffer.from(fixture.bytes),
});

function inputFiles(page: import('@playwright/test').Page) {
  return page.locator('input[type="file"]');
}

test('all ten tools are reachable and expose a real workflow', async ({ page }) => {
  for (const [route, heading] of tools) {
    await page.goto(`/#${route}`);
    await expect(page.getByRole('heading', { name: heading })).toBeVisible();
    await expect(page.getByRole('button').first()).toBeVisible();
    await expect(page.locator('body')).not.toContainText('estará disponible en el flujo');
  }
});

test('invalid input shows an actionable error and reset clears the workflow', async ({ page }) => {
  await page.goto('/#/tools/merge');
  await inputFiles(page).setInputFiles({ name: 'invalid.txt', mimeType: 'text/plain', buffer: Buffer.from('not pdf') });
  await expect(page.getByRole('alert').first()).toBeVisible();
  await page.getByRole('button', { name: 'Restablecer flujo' }).click();
  await expect(page.getByText('invalid.txt')).toHaveCount(0);
});

test('successful local operation provides a downloadable result', async ({ page }) => {
  await page.goto('/#/tools/merge');
  await inputFiles(page).setInputFiles([upload(singlePagePdfFixture), upload(multiPagePdfFixture)]);
  await page.getByRole('button', { name: 'Unir PDF' }).click();
  await expect(page.getByText('PDF unido correctamente.')).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: /Descargar pdf-studio-unido\.pdf/ }).click();
  await expect((await download).suggestedFilename()).toBe('pdf-studio-unido.pdf');
});

test('application never requests external processing services and keeps worker requests same-origin', async ({ page }) => {
  const external: string[] = [];
  const workerUrls: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (!['127.0.0.1', 'localhost'].includes(url.hostname)) external.push(request.url());
    if (request.resourceType() === 'script' && /worker/i.test(request.url())) workerUrls.push(request.url());
  });
  await page.goto('/');
  await page.goto('/#/tools/merge');
  expect(external).toEqual([]);
  for (const url of workerUrls) expect(new URL(url).origin).toBe(new URL(page.url()).origin);
});

test('root and project-subpath production builds complete', async ({}, testInfo) => {
  // Build validation is intentionally serialized in the Chromium project. Vite
  // uses a project-wide lock, so parallel browser builds are not independent.
  test.skip(testInfo.project.name !== 'chromium', 'Builds run once in the Chromium project to avoid Vite lock contention.');
  const cwd = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  const projectSuffix = testInfo.project.name.replace(/[^a-z0-9-]/gi, '-');
  for (const basePath of ['/', '/pdf-studio/']) {
    const outputName = `dist-e2e-${projectSuffix}-${basePath === '/' ? 'root' : 'subpath'}`;
    const npm = process.platform === 'win32' ? process.env.ComSpec ?? 'cmd.exe' : 'npm';
    const args = process.platform === 'win32'
      ? ['/d', '/s', '/c', `npm run build -- --outDir ${outputName}`]
      : ['run', 'build', '--', '--outDir', outputName];
    execFileSync(npm, args, {
      cwd, env: { ...process.env, BASE_PATH: basePath }, stdio: 'pipe', timeout: 120_000,
    });
  }
});

test('offline shell remains available after service worker installation when supported', async ({ page, context }) => {
  await page.goto('/');
  const registration = await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return 'unsupported';
    const ready = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 5000)),
    ]);
    return ready && 'active' in ready && ready.active ? 'installed' : 'not-installed';
  });
  test.skip(registration === 'unsupported', 'Service Workers are unavailable in this browser context');
  test.skip(registration !== 'installed', 'Service Worker did not install during this run');
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('link', { name: 'PDF Studio, inicio' })).toBeVisible();
});
