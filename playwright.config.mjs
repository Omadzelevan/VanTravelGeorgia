import { randomUUID } from 'node:crypto';
import { defineConfig } from '@playwright/test';
process.env.TEST_LOGIN ||= randomUUID();
const baseURL = 'http://127.0.0.1:5186';
export default defineConfig({
  testDir:'./tests', testMatch:'*.spec.mjs', workers:1, timeout:45000,
  use:{baseURL, actionTimeout:12000, reducedMotion:'reduce', launchOptions:{executablePath:process.env.CHROMIUM_PATH}},
  webServer:{command:'node tests/browser-server.mjs',url:baseURL+'/api/health',timeout:120000}
});
