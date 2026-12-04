import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export async function checkContentSite(directory) {
    const root = path.resolve(directory);
    const html = await readFile(path.join(root, 'index.html'), 'utf8');
    assert.match(html, /<title>Content editor<\/title>/, 'Missing main-page title');
    assert.match(html, /name="viewport"/, 'Missing responsive viewport');
    assert.ok(!html.includes('%BASE_URL%'), 'Unresolved build base URL');
    const references = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)].map(match => match[1]);
    const local = references.filter(reference => !/^(?:https?:|data:|#)/.test(reference));
    assert.ok(local.some(reference => /\.js(?:\?|$)/.test(reference)), 'Missing JavaScript entry');
    await Promise.all(local.map(async reference => {
        assert.ok(!reference.startsWith('/'), `Asset URL escapes a GitHub Pages project path: ${reference}`);
        const file = path.resolve(root, decodeURIComponent(reference.split(/[?#]/)[0]));
        assert.ok(file.startsWith(root + path.sep), `Asset escapes the site directory: ${reference}`);
        assert.ok((await stat(file)).isFile(), `Missing built asset: ${reference}`);
    }));
    const themes = ['sandstone.min.css', 'bootstrap.min.css', 'flatly.min.css', 'darkly.min.css', 'litera.min.css', 'lux.min.css', 'minty.min.css', 'slate.min.css', 'superhero.min.css', 'cyborg.min.css'];
    await Promise.all(themes.map(async name => {
        const css = await readFile(path.join(root, name), 'utf8');
        assert.match(css, /\.btn[\s{.:]/, `Missing Bootstrap component styles in ${name}`);
    }));
    assert.ok((await readFile(path.join(root, 'THEME-LICENSE.txt'), 'utf8')).length > 0, 'Missing theme licenses');
    return local;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    await checkContentSite(fileURLToPath(new URL('./dist/', import.meta.url)));
    console.log('Content editor Pages assets and relative URLs verified.');
}
