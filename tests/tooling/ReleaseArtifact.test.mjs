// @vitest-environment node
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, expect, it, vi } from 'vitest';
import { sealArchive, verifyArchive } from '../../scripts/release-artifact.mjs';

vi.mock('node:child_process', async importOriginal => {
    const actual = await importOriginal();
    return { ...actual, execFileSync: (command, args, options) => {
        if (args[0] === '-xOf') {
            expect(command).toBe('/usr/bin/tar');
            expect(options.env.PATH).toBe('/usr/bin:/bin');
        }
        return actual.execFileSync(command, args, options);
    } };
});

const directories = [];
const documentation = ['LICENSE', 'README.md', 'CHANGELOG.md', 'RELEASING.md', 'docs/current-state-summary.md'];
afterEach(() => {
    for (const directory of directories.splice(0)) rmSync(directory, { recursive: true, force: true });
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
});
function fixture() {
    const root = mkdtempSync(path.join(tmpdir(), 'content-release-test-'));
    directories.push(root);
    const pkg = { name: '@signalsafe/content-editor-react', version: '0.1.19', license: 'MIT', repository: { url: 'git+https://github.com/SignalSafeSoftware/content-editor-react.git' }, publishConfig: { access: 'public' } };
    writeFileSync(path.join(root, 'package.json'), JSON.stringify(pkg));
    const packed = { name: pkg.name, version: pkg.version, filename: 'signalsafe-content-editor-react-0.1.19.tgz', files: documentation.map(file => ({ path: file })) };
    const packedPath = path.join(root, 'packed.json');
    writeFileSync(packedPath, JSON.stringify([packed]));
    writeFileSync(path.join(root, packed.filename), 'archive bytes');
    return { root, pkg, packed, packedPath };
}
it.each(['branch', 'tag'])('seals the actual normal archive for a matching %s build', refType => {
    const value = fixture();
    sealArchive({ ...value, refType, refName: 'v0.1.19' });
    const digest = createHash('sha256').update('archive bytes').digest('hex');
    expect(readFileSync(path.join(value.root, 'release.sha256'), 'utf8')).toBe(`${digest}  ${value.packed.filename}\n`);
});
it.each([
    ['missing documentation', value => { value.packed.files.pop(); }, 'Missing package documentation'],
    ['wrong package', value => { value.packed.name = '@unexpected/package'; }, '@unexpected/package'],
    ['wrong version', value => { value.packed.version = '0.1.18'; }, '0.1.18'],
    ['wrong archive', value => { value.packed.filename = 'unexpected.tgz'; }, 'unexpected.tgz'],
    ['wrong repository', value => { value.pkg.repository.url = 'unexpected'; }, 'unexpected'],
    ['private access', value => { value.pkg.publishConfig.access = 'restricted'; }, 'restricted'],
    ['wrong license', value => { value.pkg.license = 'unexpected'; }, 'unexpected'],
])('rejects %s before writing a seal', (_label, change, expected) => {
    const value = fixture();
    change(value);
    writeFileSync(value.packedPath, JSON.stringify([value.packed]));
    writeFileSync(path.join(value.root, 'package.json'), JSON.stringify(value.pkg));
    expect(() => sealArchive({ ...value, refType: 'branch' })).toThrow(expected);
    expect(existsSync(path.join(value.root, 'release.sha256'))).toBe(false);
});
it('rejects a mismatched release tag before sealing', () => {
    const value = fixture();
    expect(() => sealArchive({ ...value, refType: 'tag', refName: 'v0.1.18' })).toThrow('v0.1.18');
    expect(existsSync(path.join(value.root, 'release.sha256'))).toBe(false);
});
function archiveFixture() {
    const value = fixture();
    const directory = path.join(value.root, 'release');
    mkdirSync(directory);
    const packageDirectory = path.join(value.root, 'package');
    mkdirSync(packageDirectory);
    writeFileSync(path.join(packageDirectory, 'package.json'), JSON.stringify(value.pkg));
    execFileSync('tar', ['-czf', path.join(directory, value.packed.filename), '-C', value.root, 'package']);
    writeFileSync(path.join(directory, 'release.sha256'), 'already checked by sha256sum --check');
    return { ...value, directory, packageDirectory, refName: 'v0.1.19' };
}
it('verifies the downloaded archive identity and exact release directory', () => {
    const value = archiveFixture();
    expect(() => verifyArchive(value)).not.toThrow();
    writeFileSync(path.join(value.directory, 'extra.txt'), 'unexpected');
    expect(() => verifyArchive(value)).toThrow('extra.txt');
});
it.each(['name', 'version', 'repository'])('rejects archive %s drift from the verified package', field => {
    const value = archiveFixture();
    if (field === 'repository') value.pkg.repository.url = 'unexpected';
    else value.pkg[field] = 'unexpected';
    writeFileSync(path.join(value.packageDirectory, 'package.json'), JSON.stringify(value.pkg));
    execFileSync('tar', ['-czf', path.join(value.directory, value.packed.filename), '-C', value.root, 'package']);
    expect(() => verifyArchive(value)).toThrow('unexpected');
});
it.each(['seal', 'verify', 'invalid'])('runs the explicit %s CLI path', async operation => {
    const value = archiveFixture();
    const argv = process.argv;
    vi.spyOn(process, 'cwd').mockReturnValue(value.root);
    vi.stubEnv('GITHUB_REF_TYPE', 'tag');
    vi.stubEnv('GITHUB_REF_NAME', 'v0.1.19');
    try {
        process.argv = [process.execPath, fileURLToPath(new URL('../../scripts/release-artifact.mjs', import.meta.url)), operation, operation === 'seal' ? value.packedPath : value.directory];
        vi.resetModules();
        if (operation === 'invalid') await expect(import('../../scripts/release-artifact.mjs')).rejects.toThrow('Choose seal or verify');
        else await expect(import('../../scripts/release-artifact.mjs')).resolves.toBeDefined();
    } finally { process.argv = argv; }
});
