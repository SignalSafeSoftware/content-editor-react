// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { fileURLToPath } from 'node:url';
import { convertSandstone } from '../../showcase/reference/convert.mjs';

const io = vi.hoisted(() => ({ files: new Map(), writes: [] }));
vi.mock('node:fs/promises', async importOriginal => {
    const actual = await importOriginal();
    const filename = value => value instanceof URL ? fileURLToPath(value) : String(value);
    return {
        ...actual,
        readFile: async (value, ...args) => io.files.has(filename(value)) ? io.files.get(filename(value)) : actual.readFile(value, ...args),
        writeFile: async (value, text, ...args) => {
            if (io.files.has(filename(value))) { io.writes.push([filename(value), text]); return; }
            return actual.writeFile(value, text, ...args);
        },
        stat: async (value, ...args) => io.files.has(filename(value)) ? { isFile: () => true } : actual.stat(value, ...args),
    };
});

const originalArgv = process.argv;
const name = relative => fileURLToPath(new URL(`../../showcase/${relative}`, import.meta.url));
const html = '<section class="bs-docs-section"><h1>Example</h1><svg viewBox="0 0 1 1"></svg></section>';
beforeEach(() => {
    vi.resetModules(); io.files.clear(); io.writes.length = 0;
    io.files.set(name('reference/sandstone.html'), html);
    io.files.set(name('reference/sandstone.json'), JSON.stringify(convertSandstone(html), null, 2) + '\n');
    io.files.set(name('../assets/public/sandstone-placeholder.svg'), '<svg viewBox="0 0 1 1"></svg>\n');
    vi.spyOn(console, 'log').mockImplementation(() => {});
});
afterEach(() => { process.argv = originalArgv; vi.restoreAllMocks(); });

it('writes reproducible reference and placeholder artifacts from the retained HTML input', async () => {
    process.argv = [process.execPath, name('reference/convert.mjs')];
    await import('../../showcase/reference/convert.mjs');
    expect(io.writes).toEqual([
        [name('reference/sandstone.json'), io.files.get(name('reference/sandstone.json'))],
        [name('../assets/public/sandstone-placeholder.svg'), io.files.get(name('../assets/public/sandstone-placeholder.svg'))],
    ]);
    expect(console.log).toHaveBeenCalledWith(expect.stringContaining('1 sections'));
});

it('checks existing artifacts without writing and diagnoses both kinds of drift', async () => {
    process.argv = [process.execPath, name('reference/convert.mjs'), '--check'];
    await import('../../showcase/reference/convert.mjs');
    expect(io.writes).toEqual([]);
    vi.resetModules();
    io.files.set(name('reference/sandstone.json'), '{}');
    await expect(import('../../showcase/reference/convert.mjs')).rejects.toThrow('Sandstone fixture drift');
    vi.resetModules();
    io.files.set(name('reference/sandstone.json'), JSON.stringify(convertSandstone(html), null, 2) + '\n');
    io.files.set(name('../assets/public/sandstone-placeholder.svg'), '<svg/>');
    await expect(import('../../showcase/reference/convert.mjs')).rejects.toThrow('Reference image drift');
});

it('rejects reference inputs that lose the required placeholder image', async () => {
    io.files.set(name('reference/sandstone.html'), '<section class="bs-docs-section"><h1>Missing image</h1></section>');
    process.argv = [process.execPath, name('reference/convert.mjs')];
    await expect(import('../../showcase/reference/convert.mjs')).rejects.toThrow('Missing reference placeholder');
});

it('does not run CLI side effects when imported without an argv script', async () => {
    process.argv = [process.execPath];
    await import('../../showcase/reference/convert.mjs');
    await import('../../showcase/check-build.mjs');
    expect(io.writes).toEqual([]);
    expect(console.log).not.toHaveBeenCalled();
});

it('checks the default built showcase directory when invoked as its CLI', async () => {
    const root = name('dist');
    io.files.set(`${root}/index.html`, '<title>Content editor</title><meta name="viewport"><script src="./main.js"></script>');
    io.files.set(`${root}/main.js`, 'export {};');
    for (const theme of ['sandstone', 'bootstrap', 'flatly', 'darkly', 'litera', 'lux', 'minty', 'slate', 'superhero', 'cyborg']) io.files.set(`${root}/${theme}.min.css`, '.btn{}');
    io.files.set(`${root}/THEME-LICENSE.txt`, 'MIT');
    process.argv = [process.execPath, name('check-build.mjs')];
    await import('../../showcase/check-build.mjs');
    expect(console.log).toHaveBeenCalledWith('Content editor Pages assets and relative URLs verified.');
});
