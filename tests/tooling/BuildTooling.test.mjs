// @vitest-environment node
import { createHash } from 'node:crypto';
import { access, cp, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { expect, it, vi } from 'vitest';

const fixture = vi.hoisted(() => ({ root: null }));
// Execute the original build module against real disposable inputs and outputs.
vi.mock('node:url', async importOriginal => {
    const actual = await importOriginal();
    return { ...actual, fileURLToPath: (value, ...args) => actual.fileURLToPath(
        fixture.root && String(value) === new URL('../../scripts/build.mjs', import.meta.url).href
            ? new URL('scripts/build.mjs', fixture.root) : value, ...args) };
});
vi.mock('node:fs/promises', async importOriginal => {
    const actual = await importOriginal();
    return { ...actual, writeFile: (value, ...args) => actual.writeFile(
        fixture.root && value instanceof URL && value.href === new URL('../../src/themes/canvas-themes.css', import.meta.url).href
            ? new URL('src/themes/canvas-themes.css', fixture.root) : value, ...args) };
});

it('builds portable modules and scoped themes, removes stale output and fingerprints every authority', async () => {
    const source = new URL("../../", import.meta.url);
    const root = pathToFileURL(await mkdtemp(join(tmpdir(), 'content-build-')) + '/');
    fixture.root = root;
    const obsolete = new URL('dist/obsolete.js', root);
    try {
        for (const entry of ['src', 'scripts', 'assets', 'package.json', 'tsconfig.json'])
            await cp(new URL(entry, source), new URL(entry, root), { recursive: true });
        await symlink(fileURLToPath(new URL('node_modules', source)), new URL('node_modules', root), 'dir');
        await mkdir(new URL('dist/', root), { recursive: true });
        await writeFile(obsolete, 'stale');
        await import('../../scripts/build.mjs');
        await expect(access(obsolete)).rejects.toMatchObject({ code: 'ENOENT' });
        const manifest = JSON.parse(await readFile(new URL('dist/source-manifest.json', root), 'utf8'));
        expect(manifest).toHaveProperty('scripts/canvas-themes.mjs');
        for (const [filename, hash] of Object.entries(manifest)) {
            expect(createHash('sha256').update(await readFile(new URL(filename, root))).digest('hex'), filename).toBe(hash);
            if (filename.startsWith('src/')) {
                const relative = filename.slice(4);
                const emitted = relative.endsWith('.d.ts') ? relative : relative.replace(/\.tsx?$/, '.js');
                await expect(access(new URL(`dist/${emitted}`, root))).resolves.toBeUndefined();
                if (relative.endsWith('.d.ts')) expect(await readFile(new URL(`dist/${emitted}`, root), 'utf8')).toBe(await readFile(new URL(filename, root), 'utf8'));
                if (/\.tsx?$/.test(relative) && !relative.endsWith('.d.ts')) await expect(access(new URL(`dist/${relative.replace(/\.tsx?$/, '.d.ts')}`, root))).resolves.toBeUndefined();
            }
        }
        const themes = await readFile(new URL('dist/themes/canvas-themes.css', root), 'utf8');
        expect(themes).toContain('@scope (.content-authoring-canvas[data-canvas-theme="Sandstone"]');
        expect(themes).toContain('canvas-palette-Cyborg');
        expect(await readFile(new URL('dist/rich-text/MarkdownEditor.js', root), 'utf8')).toContain("'../appearance/CanvasTheme.js'");
    } finally {
        fixture.root = null;
        await rm(root, { recursive: true, force: true });
    }
}, 60000);
