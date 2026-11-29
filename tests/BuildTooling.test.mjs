// @vitest-environment node
import { createHash } from 'node:crypto';
import { access, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { expect, it } from 'vitest';

it('builds portable modules and scoped themes, removes stale output and fingerprints every authority', async () => {
    const root = new URL('../', import.meta.url);
    const obsolete = new URL('dist/obsolete.js', root);
    await mkdir(new URL('dist/', root), { recursive: true });
    await writeFile(obsolete, 'stale');
    try {
        await import('../scripts/build.mjs');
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
        expect(await readFile(new URL('dist/MarkdownEditor.js', root), 'utf8')).toContain("'./CanvasTheme.js'");
    } finally {
        await rm(obsolete, { force: true });
    }
}, 60000);
