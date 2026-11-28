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
                find: /^@signalsafe\/content-editor-react\/(.*)$/,
                replacement: path.join(root, 'src/$1'),
            },
        ],
    },
    ssr: { noExternal: [/^@signalsafe\//] },
    test: {
        environment: 'jsdom',
        coverage: {
            include: ['src/**/*.{ts,tsx}', 'scripts/**/*.mjs'],
            exclude: ['src/contracts/**'],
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
