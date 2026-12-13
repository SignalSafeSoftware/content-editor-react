import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
/** Compare raw UTF-16 code units without locale collation or Unicode normalization. */
export function compareCodeUnits(left, right) {
    if (left < right) return -1;
    if (left > right) return 1;
    return 0;
}
export function qualifyReact19({root = process.cwd(), install = execFileSync} = {}) {
root = realpathSync(root);
const versions = { react: '19.3.1', 'react-dom': '19.3.1', scheduler: '0.28.0' };
const cohortRoot = realpathSync(mkdtempSync(join(process.env.RUNNER_TEMP ?? tmpdir(), 'content-react19-')));
try {
const files = directory => readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return files(path);
    return entry.isFile() ? [path] : [];
}).sort(compareCodeUnits);
const digest = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const hashes = paths => paths.map(path => [path, digest(path)]);
const inputs = () => hashes(['package.json', 'package-lock.json', ...['src','scripts','tests','showcase','assets'].flatMap(directory => files(join(root,directory)))].map(filename => resolve(root,filename)));
const unrelatedGraph = () => hashes(files(join(root,'node_modules')).filter(path => basename(path) === 'package.json'
    && !path.startsWith(join(root,'node_modules/react') + sep) && !path.startsWith(join(root,'node_modules/react-dom') + sep)));
const originalInputs = inputs();
const originalGraph = unrelatedGraph();
const originalScheduler = hashes(files(join(root,'node_modules/scheduler')));
install('npm', ['install', '--prefix', cohortRoot, '--save-exact', '--ignore-scripts', '--strict-peer-deps', '--engine-strict',
    ...Object.entries(versions).map(([name, version]) => `${name}@${version}`)], { cwd: cohortRoot, stdio: 'inherit' });
const lock = JSON.parse(readFileSync(join(cohortRoot, 'package-lock.json'), 'utf8'));
assert.deepEqual(Object.keys(lock.packages).sort(compareCodeUnits), ['', ...Object.keys(versions).map(name => `node_modules/${name}`)].sort(compareCodeUnits));
const peers = [];
for (const [name, version] of Object.entries(versions)) {
    const source = join(cohortRoot, 'node_modules', name);
    const destination = join(root,name === 'scheduler' ? 'node_modules/react-dom/node_modules/scheduler' : `node_modules/${name}`);
    const locked = lock.packages[`node_modules/${name}`];
    assert.equal(locked.version, version);
    assert.match(locked.integrity, /^sha512-/);
    const metadata = JSON.parse(readFileSync(join(source, 'package.json'), 'utf8'));
    assert.equal(metadata.name, name);
    assert.equal(metadata.version, version);
    rmSync(destination, { recursive: true, force: true });
    mkdirSync(dirname(destination), { recursive: true });
    cpSync(source, destination, { recursive: true, dereference: true });
    assert.deepEqual(files(destination).map(path => [relative(destination, path), digest(path)]),
        files(source).map(path => [relative(source, path), digest(path)]));
    peers.push({ name, version, integrity: locked.integrity });
}
assert.deepEqual(unrelatedGraph(), originalGraph);
assert.deepEqual(inputs(), originalInputs);
assert.deepEqual(hashes(files(join(root,'node_modules/scheduler'))), originalScheduler);
const schedulerResolution = createRequire(resolve(root,'node_modules/react-dom/package.json')).resolve('scheduler');
assert.ok(schedulerResolution.startsWith(resolve(root,'node_modules/react-dom/node_modules/scheduler') + sep));
const receipt = { peers, schedulerResolution, unrelatedGraphPreserved: true, sourceTestsAndManifestsPreserved: true };
console.log(JSON.stringify(receipt,null,2));
return receipt;
} finally { rmSync(cohortRoot,{recursive:true,force:true}); }
}
if(process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) qualifyReact19();
