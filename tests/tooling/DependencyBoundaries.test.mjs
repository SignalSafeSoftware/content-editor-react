// @vitest-environment node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { build } from 'vite';

it('keeps production builds project-relative and deduplicates the two React peers', async () => {
    const { default: config } = await import('../../showcase/vite.config');
    expect(config.root).toBe(fileURLToPath(new URL('../../showcase/', import.meta.url)));
    expect(config.base).toBe('./');
    expect(config.resolve.dedupe).toEqual(['react', 'react-dom']);
    const { rolldownOptions, ...buildOptions } = config.build;
    expect(rolldownOptions.output.strictExecutionOrder).toBe(true);
    expect(buildOptions).toEqual({ outDir: 'dist', emptyOutDir: true, cssMinify: 'esbuild' });
});

it('keeps patch application and Puck CLI dependency paths out of the actual browser bundle', async () => {
    const root = fileURLToPath(new URL("../../", import.meta.url));
    const buildResult = await build({
        configFile: path.join(root, 'showcase/vite.config.ts'),
        logLevel: 'silent',
        build: { write: false },
    });
    const chunks = buildResult.output.filter(output => output.type === 'chunk');
    const modules = Object.fromEntries(chunks.flatMap(chunk => Object.entries(chunk.modules)));
    const comparison = Object.entries(modules).filter(([id]) => id.endsWith('/node_modules/diff/lib/index.mjs'));
    expect(comparison).toHaveLength(1);
    const [, diff] = comparison[0];
    expect(diff.renderedExports).toContain('diffLines');
    expect(diff.renderedExports).not.toContain('applyPatches');
    expect(diff.code).toContain('function diffLines(');
    expect(diff.code).not.toMatch(/\bapplyPatches\b/);
    for (const id of Object.keys(modules)) {
        expect(id).not.toContain('/node_modules/unidiff/');
        expect(id).not.toContain('/node_modules/@puckeditor/cli/');
        expect(id).not.toContain('/node_modules/picomatch/');
        expect(id).not.toContain('/node_modules/uri-js/');
        expect(id).not.toContain('/node_modules/undici/');
    }
    const control = await build({
        configFile: path.join(root, 'showcase/vite.config.ts'),
        logLevel: 'silent',
        build: {
            write: false,
            rolldownOptions: { input: comparison[0][0], preserveEntrySignatures: 'strict' },
        },
    });
    const controlModules = control.output.filter(output => output.type === 'chunk')
        .flatMap(chunk => Object.entries(chunk.modules));
    const [, retainedDiff] = controlModules.find(([id]) => id === comparison[0][0]);
    expect(retainedDiff.renderedExports).toContain('applyPatches');
    expect(retainedDiff.code).toMatch(/\bapplyPatches\b/);
}, 60000);
