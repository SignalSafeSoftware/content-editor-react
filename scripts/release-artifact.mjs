import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Seal the normal archive and validate the package's publication contract. */
export function sealArchive({ root, packedPath, refType, refName }) {
    const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
    const [packed] = JSON.parse(readFileSync(packedPath, 'utf8'));
    assert.equal(packed.name, '@signalsafe/content-editor-react');
    assert.equal(packed.version, pkg.version);
    assert.equal(packed.filename, `signalsafe-content-editor-react-${pkg.version}.tgz`);
    assert.equal(pkg.repository.url, 'git+https://github.com/SignalSafeSoftware/content-editor-react.git');
    assert.equal(pkg.publishConfig.access, 'public');
    assert.equal(pkg.license, 'MIT');
    const paths = new Set(packed.files.map(file => file.path));
    for (const required of ['LICENSE', 'README.md', 'CHANGELOG.md', 'RELEASING.md', 'docs/current-state-summary.md']) {
        assert.ok(paths.has(required), `Missing package documentation: ${required}`);
    }
    if (refType === 'tag') assert.equal(refName, `v${pkg.version}`);
    const digest = createHash('sha256').update(readFileSync(path.join(root, packed.filename))).digest('hex');
    writeFileSync(path.join(root, 'release.sha256'), `${digest}  ${packed.filename}\n`);
}

/** Validate the downloaded sealed archive before the existing publisher runs. */
export function verifyArchive({ root, directory, refName }) {
    const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
    const archive = `signalsafe-content-editor-react-${pkg.version}.tgz`;
    assert.equal(refName, `v${pkg.version}`);
    assert.deepEqual(new Set(readdirSync(directory)), new Set(['release.sha256', archive]));
    const packed = JSON.parse(execFileSync('/usr/bin/tar', ['-xOf', archive, 'package/package.json'], { cwd: directory, encoding: 'utf8', env: { ...process.env, PATH: '/usr/bin:/bin' } }));
    assert.equal(packed.name, '@signalsafe/content-editor-react');
    assert.equal(packed.version, pkg.version);
    assert.equal(packed.repository.url, pkg.repository.url);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const [operation, input] = process.argv.slice(2);
    const root = process.cwd();
    if (operation === 'seal') {
        sealArchive({ root, packedPath: input, refType: process.env.GITHUB_REF_TYPE, refName: process.env.GITHUB_REF_NAME });
    } else {
        assert.equal(operation, 'verify', 'Choose seal or verify');
        verifyArchive({ root, directory: input, refName: process.env.GITHUB_REF_NAME });
    }
}
