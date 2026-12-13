import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, expect, it } from 'vitest';
import { checkContentSite } from '../../showcase/check-build.mjs';
const directories = [];
afterEach(async () => { await Promise.all(directories.splice(0).map(directory => rm(directory, { recursive: true, force: true }))); });
async function fixture(script = './assets/main.js') {
    const root = await mkdtemp(path.join(tmpdir(), 'content-pages-')); directories.push(root);
    await mkdir(path.join(root, 'assets'));
    await Promise.all([
        writeFile(path.join(root, 'index.html'), `<title>Content editor</title><meta name="viewport" content="width=device-width"><link href="./sandstone.min.css"><script src="${script}"></script>`),
        writeFile(path.join(root, 'assets/main.js'), 'export {};'),
        writeFile(path.join(root, 'sandstone.min.css'), '.btn{display:block}'),
        ...['bootstrap', 'flatly', 'darkly', 'litera', 'lux', 'minty', 'slate', 'superhero', 'cyborg'].map(theme => writeFile(path.join(root, `${theme}.min.css`), '.btn{display:block}')),
        writeFile(path.join(root, 'THEME-LICENSE.txt'), 'MIT licenses'),
    ]);
    return root;
}
it('checks a project-subdirectory-compatible main page and all bundled themes', async () => {
    expect(await checkContentSite(await fixture())).toEqual(['./sandstone.min.css', './assets/main.js']);
});
it('rejects host-root assets, missing chunks and lost theme assets', async () => {
    await expect(checkContentSite(await fixture('/assets/main.js'))).rejects.toThrow('project path');
    await expect(checkContentSite(await fixture('./assets/missing.js'))).rejects.toThrow();
    const root = await fixture(); await rm(path.join(root, 'bootstrap.min.css'));
    await expect(checkContentSite(root)).rejects.toThrow();
});
