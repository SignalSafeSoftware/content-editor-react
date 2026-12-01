import { defineConfig } from '@playwright/test';

export default defineConfig({
    testDir: '.',
    testMatch: '*.spec.ts',
    forbidOnly: Boolean(process.env.CI),
    workers: 1,
    retries: 0,
    timeout: 30000,
    use: { browserName: 'chromium', baseURL: 'http://127.0.0.1:4186', trace: 'retain-on-failure' },
    webServer: {
        command: 'npm run showcase:preview',
        url: 'http://127.0.0.1:4186',
        reuseExistingServer: !process.env.CI,
    },
});
