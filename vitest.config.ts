import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync, readFileSync } from 'node:fs';
function record(value: unknown): value is Record<string, unknown> { return value !== null && typeof value === 'object' && !Array.isArray(value); }
const metadata: unknown = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
if (!record(metadata) || !record(metadata.exports)) throw new Error('Explicit package exports are required.');
const publicExports = metadata.exports;
const root = path.dirname(fileURLToPath(import.meta.url));
export default defineConfig({
    root,
    plugins: [react()],
    resolve: {
        dedupe: ['react', 'react-dom'],
        alias: Object.entries(publicExports).map(([specifier, target]) => {
            const runtime = typeof target === 'string' ? target : record(target) && typeof target.import === 'string' ? target.import : undefined;
            if (runtime === undefined) throw new Error(`Invalid export ${specifier}`);
            const source = path.join(root, runtime.replace('./dist/', 'src/'));
            const candidates = source.endsWith('.js') ? [source.slice(0, -3) + '.ts', source.slice(0, -3) + '.tsx'] : [source];
            const replacement = candidates.find(candidate => existsSync(candidate));
            if (!replacement) throw new Error(`Missing source for ${specifier}`);
            return { find: '@signalsafe/content-editor-react' + specifier.slice(1), replacement };
        }),
    },
    ssr: { noExternal: [/^@signalsafe\//] },
    test: {
        environment: 'jsdom',
        // Keep transform capacity available alongside isolated test workers on CI.
        maxWorkers: Math.min(4, Math.ceil(availableParallelism() * 0.75)),
        coverage: {
            include: ['src/**/*.{ts,tsx}', 'scripts/**/*.mjs', 'showcase/**/*.{ts,tsx,mjs}', 'eslint.config.mjs'],
            exclude: [
                '**/*.d.ts',
                '**/*.test.*', '**/*.spec.*',
            ],
            reporter: ['text', 'json', 'json-summary', 'lcov'],
            thresholds: { statements: 90, branches: 90, functions: 100, lines: 95 },
        },
        css: { include: [/content-editor\.css/] },
        globals: true,
        include: ['tests/**/*.test.{ts,tsx,mjs}'],
        setupFiles: ['tests/support/setup.ts'],
        server: {
            deps: {
                inline: ['@mdxeditor/editor'],
            },
        },
    },
});
