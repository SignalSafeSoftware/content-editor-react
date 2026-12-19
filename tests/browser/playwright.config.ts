import { defineConfig } from '@playwright/test';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';

export default defineConfig({
    testDir: '.',
    testMatch: '**/*.spec.ts',
    fullyParallel: true,
    outputDir: '../../test-results',
    reporter: [['list'], ['html', {open:'never',outputFolder:fileURLToPath(new URL('../../playwright-report',import.meta.url))}], ['json', {outputFile:fileURLToPath(new URL('../../test-results/results.json',import.meta.url))}]],
    forbidOnly: Boolean(process.env.CI),
    workers: availableParallelism() >= 4 ? 2 : 1,
    retries: 0,
    timeout: 30000,
    use: { browserName: 'chromium', locale:'en-US',timezoneId:'UTC',colorScheme:'light',reducedMotion:'reduce', baseURL: 'http://127.0.0.1:4286', trace: 'retain-on-failure' },
    webServer: {
        cwd: fileURLToPath(new URL("../../",import.meta.url)),
        command: 'node node_modules/vite/bin/vite.js preview --config showcase/vite.config.ts --host 127.0.0.1 --port 4286 --strictPort',
        url: 'http://127.0.0.1:4286',
        reuseExistingServer: false,
    },
});
