import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { discoverContrastMatrix } from './check-contrast-matrix.mjs';
import { selectCIShard } from './ci-shards.mjs';

const { values } = parseArgs({ options: { shard: { type: 'string' } } });
assert(values.shard, 'A CI shard is required.');
const { list, scheduled } = selectCIShard(discoverContrastMatrix({ fullSuite: true }), values.shard);
const temporary = mkdtempSync(join(tmpdir(), 'editor-ci-shard-'));
let status = 1;
try {
    const path = join(temporary, 'tests.txt');
    writeFileSync(path, list);
    console.log(`CI shard ${values.shard}: ${scheduled.suites[0].specs.length} cases.`);
    const result = spawnSync(process.execPath, [
        fileURLToPath(new URL('../node_modules/@playwright/test/cli.js', import.meta.url)),
        'test', '--config=' + fileURLToPath(new URL('../tests/browser/playwright.config.ts', import.meta.url)), `--test-list=${path}`,
    ], { cwd: fileURLToPath(new URL('.', import.meta.url)), stdio: 'inherit' });
    if (result.error) throw result.error;
    status = result.status ?? 1;
} finally {
    rmSync(temporary, { recursive: true, force: true });
}
process.exitCode = status;
