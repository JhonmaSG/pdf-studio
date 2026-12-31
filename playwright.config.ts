import { defineConfig, devices, firefox } from '@playwright/test';
import fs from 'node:fs';

const edgeCandidates = [
  process.env.PLAYWRIGHT_EDGE_PATH,
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].filter((path): path is string => Boolean(path));
const hasEdge = edgeCandidates.some((path) => fs.existsSync(path));

const projects: Array<{ name: string; use: Record<string, unknown> }> = [
  { name: 'chromium', use: { ...devices['Desktop Chrome'], browserName: 'chromium' } },
];
if (fs.existsSync(firefox.executablePath())) {
  projects.push({ name: 'firefox', use: { ...devices['Desktop Firefox'], browserName: 'firefox' } });
}
if (hasEdge) {
  projects.push({ name: 'edge', use: { ...devices['Desktop Chrome'], channel: 'msedge' } });
}

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://127.0.0.1:4173', trace: 'retain-on-failure' },
  webServer: { command: 'npm run preview -- --host 127.0.0.1', port: 4173, reuseExistingServer: true },
  projects,
});
