import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL: 'http://127.0.0.1:5173',
    trace: 'on-first-retry',
    headless: true,           // 默认无头（CI 快速跑）
    // launchOptions: {
    //   slowMo: 500,         // 延迟演示，建议用test:e2e:debug
    // },
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: true,
    timeout: 60_000,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  reporter: [
    ['list'],    // 终端里逐行打印
    ['html', { outputFolder: 'playwright-report', open: 'never' }],  // HTML 报告
  ],
})