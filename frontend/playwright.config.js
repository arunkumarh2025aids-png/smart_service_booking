import { defineConfig } from '@playwright/test';

const mongoUri =
  process.env.MONGODB_URI ||
  'mongodb://127.0.0.1:27018/smart_service_booking_e2e';
const jwtSecret =
  process.env.JWT_SECRET || 'playwright-test-only-secret-not-for-production';

process.env.MONGODB_URI = mongoUri;
process.env.JWT_SECRET = jwtSecret;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  globalSetup: './e2e/global-setup.cjs',
  globalTeardown: './e2e/global-teardown.cjs',
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://127.0.0.1:5174',
    browserName: 'chromium',
    headless: true,
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command: 'node ../backend/server.js',
      url: 'http://127.0.0.1:5001/api/health',
      timeout: 120_000,
      reuseExistingServer: false,
      env: {
        PORT: '5001',
        NODE_ENV: 'test',
        MONGODB_URI: mongoUri,
        JWT_SECRET: jwtSecret,
        CLIENT_URL: 'http://127.0.0.1:5174',
      },
    },
    {
      command: 'npm run dev -- --host 127.0.0.1 --port 5174',
      url: 'http://127.0.0.1:5174',
      timeout: 60_000,
      reuseExistingServer: false,
      env: {
        VITE_API_BASE_URL: '/api',
        VITE_API_PROXY_TARGET: 'http://127.0.0.1:5001',
      },
    },
  ],
});
