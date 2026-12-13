import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url));
export default defineConfig({
    root,
    plugins: [react()],
    resolve: {
        dedupe: ['react', 'react-dom'],
        alias: [
            {
                find: '@signalsafe/content-editor-react/styles.css',
                replacement: path.join(root, 'src/content-editor.css'),
            },
            {
                find: /^@signalsafe\/content-editor-react\/(.*)$/,
                replacement: path.join(root, 'src/$1'),
            },
        ],
    },
    ssr: { noExternal: [/^@signalsafe\//] },
    test: {
        environment: 'jsdom',
        coverage: {
            include: ['src/**/*.{ts,tsx}', 'scripts/**/*.mjs', 'showcase/**/*.{ts,tsx,mjs}'],
            exclude: [
                '**/*.d.ts',
                '**/*.test.*', '**/*.spec.*',
                // Playwright-only fixtures and assertion helpers are test code, not showcase implementation.
                'showcase/canvas-menu.ts', 'showcase/canvas-width.ts',
                'showcase/component-guide-fixture.ts', 'showcase/component-guide-inspection.ts',
                'showcase/component-picker.ts', 'showcase/compound-fixture.ts',
                'showcase/control-icons.ts', 'showcase/editor-fixtures.ts',
                'showcase/overlay-browser.ts', 'showcase/panels-menu.ts',
                'showcase/reference-fixture.ts', 'showcase/site-menu.ts',
                'showcase/text-contrast.ts', 'showcase/toolbar-geometry.ts',
                'showcase/visual-test.ts', 'showcase/playwright.config.ts',
            ],
            reporter: ['text', 'json', 'json-summary', 'lcov'],
            thresholds: { statements: 90, branches: 90, functions: 100, lines: 95 },
        },
        css: { include: [/content-editor\.css/] },
        globals: true,
        include: ['tests/**/*.test.{ts,tsx,mjs}'],
        setupFiles: ['tests/setup.ts'],
        server: {
            deps: {
                inline: ['@mdxeditor/editor'],
            },
        },
    },
});
