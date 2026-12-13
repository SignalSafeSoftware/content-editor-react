// @vitest-environment node
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync, mkdirSync, existsSync, readFileSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { selectCIShard } from '../../showcase/ci-shards.mjs';
import { test } from 'vitest';
import {
    discoverContrastMatrix,
    readContrastReport,
    verifyContrastMatrix,
    verifyContrastResults,
} from '../../showcase/check-contrast-matrix.mjs';

const inventory = discoverContrastMatrix();
function changedInventory(change) {
    const report = structuredClone(inventory);
    change(report.suites[0].specs);
    return report;
}
test('accepts the actual complete discovered browser matrix', () => {
    assert.equal(verifyContrastMatrix(inventory), inventory.suites[0].specs.length);
});
test('rejects a missing editor/theme/mode/size combination', () => {
    assert.throws(
        () => verifyContrastMatrix(changedInventory((specs) => specs.pop())),
        /the content editor/
    );
});
test('rejects duplicate matrix identities even when the case count is unchanged', () => {
    const report = changedInventory((specs) => {
        specs[1].tests[0].annotations = structuredClone(specs[0].tests[0].annotations);
    });
    assert.throws(() => verifyContrastMatrix(report), /Duplicate or unexpected/);
});
for (const state of ['hover', 'focus', 'selected', 'disabled'])
    test(`rejects missing ${state} coverage`, () => {
        const report = changedInventory((specs) => {
            specs[0].tags = specs[0].tags.filter((tag) => tag !== state);
        });
        assert.throws(() => verifyContrastMatrix(report), new RegExp(`Missing ${state}`));
    });
test('rejects skipped and failing-by-design cases', () => {
    const report = changedInventory((specs) => {
        specs[0].tests[0].expectedStatus = 'skipped';
    });
    assert.throws(() => verifyContrastMatrix(report), /Skipped\/failing-by-design/);
});
for (const type of ['skip', 'fixme'])
    test(`rejects ${type} annotations`, () => {
        const report = changedInventory((specs) => {
            specs[0].tests[0].annotations.push({ type });
        });
        assert.throws(() => verifyContrastMatrix(report), /Skipped contrast case/);
    });

function executedInventory() {
    const report = structuredClone(inventory);
    for (const spec of report.suites[0].specs) spec.tests[0].results = [{ status: 'passed' }];
    return report;
}
test('requires successful execution of the scheduled contrast matrix', () => {
    assert.equal(
        verifyContrastResults(executedInventory(), inventory),
        inventory.suites[0].specs.length
    );
});
test('rejects a scheduled case missing from the execution report', () => {
    const report = executedInventory();
    report.suites[0].specs.pop();
    assert.throws(
        () => verifyContrastResults(report, inventory),
        /missing from the execution report/
    );
});
for (const status of ['skipped', 'failed', 'timedOut', 'interrupted'])
    test(`rejects ${status} contrast execution`, () => {
        const report = executedInventory();
        report.suites[0].specs[0].tests[0].results[0].status = status;
        assert.throws(
            () => verifyContrastResults(report, inventory),
            /did not execute successfully/
        );
    });
test('rejects a discovered case that never ran', () => {
    assert.throws(
        () => verifyContrastResults(inventory, inventory),
        /did not execute successfully/
    );
});
test('rejects a failed first attempt hidden by a passing retry', () => {
    const report = executedInventory();
    report.suites[0].specs[0].tests[0].results.unshift({ status: 'failed' });
    assert.throws(() => verifyContrastResults(report, inventory), /did not execute successfully/);
});
test('the four CI shards schedule every contrast case exactly once', () => {
    const expected = new Set(inventory.suites[0].specs.map((spec) => spec.id));
    for (let shard = 1; shard <= 4; shard++) {
        const report = discoverContrastMatrix({ fullSuite: true, shard: `${shard}/4` });
        for (const suite of report.suites)
            for (const spec of suite.specs) {
                if (!spec.file.endsWith('property-control-contrast.spec.ts')) continue;
                assert(
                    expected.delete(spec.id),
                    `Duplicated/unexpected case on shard ${shard}: ${spec.title}`
                );
            }
    }
    assert.equal(expected.size, 0, 'CI shards omit contrast cases.');
}, 60000);

test('balanced CI test lists schedule every Chromium case exactly once and spread each file', () => {
    const complete = discoverContrastMatrix({ fullSuite: true });
    function allSpecs(suites) {
        return suites.flatMap((suite) => [...suite.specs, ...allSpecs(suite.suites ?? [])]);
    }
    const expected = new Set(allSpecs(complete.suites).map((spec) => spec.id));
    const files = new Map();
    const directory = mkdtempSync(join(tmpdir(), 'balanced-ci-inventory-'));
    try {
        for (let shard = 1; shard <= 4; shard++) {
            const selection = selectCIShard(complete, `${shard}/4`);
            const path = join(directory, `${shard}.txt`);
            writeFileSync(path, selection.list);
            const actual = discoverContrastMatrix({ fullSuite: true, testList: path });
            const cases = allSpecs(actual.suites);
            const compareIdentity = (left, right) => Number(left > right) - Number(left < right);
            assert.deepEqual(cases.map((spec) => spec.id).sort(compareIdentity),
                selection.scheduled.suites[0].specs.map((spec) => spec.id).sort(compareIdentity));
            for (const spec of cases) {
                assert(expected.delete(spec.id), `Duplicated/unexpected case: ${spec.title}`);
                if (!files.has(spec.file)) files.set(spec.file, new Array(4).fill(0));
                files.get(spec.file)[shard - 1]++;
            }
        }
        assert.equal(expected.size, 0, 'Balanced CI shards omit cases.');
        for (const [file, counts] of files)
            assert(Math.max(...counts) - Math.min(...counts) <= 1, `Unbalanced file: ${file}`);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
}, 60000);
test('formats unnamed projects without inventing a project prefix', () => {
    const report = structuredClone(inventory);
    report.suites[0].specs[0].tests[0].projectName = '';
    const selection = selectCIShard(report, '1/4');
    assert(selection.list.includes('property-control-contrast.spec.ts:'));
    assert(!selection.list.startsWith('[]'));
});
test('keeps nested suite titles in the exact Playwright test-list identity', () => {
    const spec = structuredClone(inventory.suites[0].specs[0]);
    const selection = selectCIShard({ suites: [{ specs: [], suites: [{ title: 'Nested group', specs: [spec] }] }] }, '1/1');
    assert(selection.list.includes(` › Nested group › ${spec.title}\n`));
    assert.deepEqual(selection.scheduled.suites[0].specs, [spec]);
});
for (const shard of ['0/4', '5/4', '1/0', '1', '1.5/4'])
    test(`rejects invalid balanced CI shard ${shard}`, () => {
        assert.throws(() => selectCIShard(inventory, shard), /CI shard/);
    });

test('rejects report paths outside the fixed Playwright results file', () => {
    for (const filename of ['../../package.json', '/etc/passwd', 'test-results/other.json']) {
        assert.throws(() => readContrastReport(filename), /Results must use/);
    }
});

test('reads the fixed report and rejects a symlink to an external file', () => {
    const report = fileURLToPath(new URL('../../test-results/results.json', import.meta.url));
    const previous = existsSync(report) ? readFileSync(report) : null;
    const directory = mkdtempSync(join(tmpdir(), 'contrast-report-path-'));
    const external = join(directory, 'external.json');
    mkdirSync(dirname(report), { recursive: true });
    try {
        writeFileSync(report, '{"suites":[]}');
        assert.deepEqual(readContrastReport(report), { suites: [] });
        writeFileSync(external, '{"external":true}');
        rmSync(report);
        symlinkSync(external, report);
        assert.throws(() => readContrastReport(report), /Results must not be a symbolic link/);
    } finally {
        rmSync(report, { force: true });
        if (previous !== null) writeFileSync(report, previous);
        rmSync(directory, { recursive: true, force: true });
    }
});
