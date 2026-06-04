import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 45000,
  retries: 1,
  workers: 1,
  use: {
    baseURL: 'http://localhost:5173',
    actionTimeout: 15000,
    trace: 'on-first-retry',
    headless: true,
    viewport: { width: 1280, height: 800 },
  },
  webServer: {
    command: 'npx concurrently -k -s first "cd ../server && npx cross-env PORT=5001 npm start" "npm run dev -- --host 0.0.0.0 --port 5173"',
    port: 5173,
    reuseExistingServer: !!process.env.CI === false,
    timeout: 120000,
  },
});
