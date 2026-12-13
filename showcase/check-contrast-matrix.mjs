import assert from 'node:assert/strict';
import { selectCIShard } from './ci-shards.mjs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readFileSync, realpathSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { EDITOR_THEMES } from '@signalsafe/content-editor-react/editorThemes';
import { EDITOR_VIEWPORT_PRESETS } from '@signalsafe/content-editor-react/EditorViewportSelect';

const directory = fileURLToPath(new URL('.', import.meta.url));
const cli = fileURLToPath(new URL('../node_modules/@playwright/test/cli.js', import.meta.url));
export function discoverContrastMatrix({ fullSuite = false, shard, testList } = {}) {
    const output = mkdtempSync(join(tmpdir(), 'editor-contrast-inventory-'));
    try {
        return JSON.parse(
            execFileSync(
                process.execPath,
                [
                    cli,
                    'test', '--config=' + fileURLToPath(new URL('../tests/browser/playwright.config.ts', import.meta.url)),
                    ...(fullSuite ? [] : ['property-control-contrast.spec.ts']),
                    '--list',
                    '--reporter=json',
                    '--output',
                    output,
                    ...(shard ? [`--shard=${shard}`] : []),
                    ...(testList ? [`--test-list=${testList}`] : []),
                ],
                {
                    cwd: directory,
                    env: { ...process.env, CI: 'true' },
                    encoding: 'utf8',
                    maxBuffer: 10 * 1024 * 1024,
                }
            )
        );
    } finally {
        rmSync(output, { recursive: true, force: true });
    }
}
function specs(suites) {
    return suites.flatMap((suite) => [...suite.specs, ...specs(suite.suites ?? [])]);
}
export function verifyContrastMatrix(report) {
    const requiredTags = ['contrast', 'hover', 'focus', 'selected', 'disabled'];
    const expected = new Set();
    for (const editor of ['content'])
        for (const theme of EDITOR_THEMES)
            for (const mode of ['Light', 'Dark'])
                for (const { width } of EDITOR_VIEWPORT_PRESETS)
                    expected.add(JSON.stringify({ editor, theme, mode, width }));
    assert.equal(
        EDITOR_VIEWPORT_PRESETS.length,
        6,
        'The contrast contract requires all six Bootstrap sizes.'
    );
    const cases = specs(report.suites);
    assert.equal(
        cases.length,
        expected.size,
        'Contrast cases must cover the content editor × all themes × both modes × six sizes.'
    );
    for (const spec of cases) {
        assert.equal(spec.tests.length, 1, `Expected one Chromium case: ${spec.title}`);
        for (const tag of requiredTags)
            assert(spec.tags.includes(tag), `Missing ${tag}: ${spec.title}`);
        const test = spec.tests[0];
        assert.equal(
            test.expectedStatus,
            'passed',
            `Skipped/failing-by-design contrast case: ${spec.title}`
        );
        assert(
            !test.annotations.some((annotation) => ['skip', 'fixme'].includes(annotation.type)),
            `Skipped contrast case: ${spec.title}`
        );
        const coverage = test.annotations.filter(
            (annotation) => annotation.type === 'contrast-case'
        );
        assert.equal(coverage.length, 1, `Missing matrix identity: ${spec.title}`);
        assert(
            expected.delete(coverage[0].description),
            `Duplicate or unexpected contrast combination: ${spec.title}`
        );
    }
    assert.equal(expected.size, 0, `Missing contrast combinations: ${[...expected].join(', ')}`);
    return cases.length;
}
function contrastCases(report) {
    return specs(report.suites).filter((spec) => basename(spec.file) === 'property-control-contrast.spec.ts');
}
/** Compare execution with the cases Playwright scheduled for this exact CI shard. */
export function verifyContrastResults(report, scheduled) {
    const expected = new Set(contrastCases(scheduled).map((spec) => spec.id));
    const actual = contrastCases(report);
    assert.equal(
        actual.length,
        expected.size,
        'Scheduled contrast cases are missing from the execution report.'
    );
    for (const spec of actual) {
        assert(
            expected.delete(spec.id),
            `Unexpected or duplicate executed contrast case: ${spec.title}`
        );
        assert.equal(spec.tests.length, 1, `Expected one executed Chromium case: ${spec.title}`);
        const test = spec.tests[0];
        assert.equal(
            test.expectedStatus,
            'passed',
            `Contrast case was marked inactive: ${spec.title}`
        );
        assert(
            test.results.length > 0 && test.results.every((result) => result.status === 'passed'),
            `Contrast case did not execute successfully: ${spec.title}`
        );
    }
    assert.equal(expected.size, 0, 'Not every scheduled contrast case executed.');
    return actual.length;
}
export function readContrastReport(filename) {
    const allowed = resolve(directory, '../test-results/results.json');
    assert.equal(resolve(filename), allowed, 'Results must use test-results/results.json.');
    assert.equal(realpathSync(allowed), allowed, 'Results must not be a symbolic link.');
    return JSON.parse(readFileSync(allowed, 'utf8'));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const { values } = parseArgs({
        options: { results: { type: 'string' }, shard: { type: 'string' }, 'ci-shard': { type: 'string' } },
    });
    assert(!(values.shard && values['ci-shard']), 'Use native shard or CI shard, not both.');
    const shardLabel = values['ci-shard'] ?? values.shard;
    if (values.results) {
        const report = readContrastReport(values.results);
        const count = verifyContrastResults(
            report,
            values['ci-shard']
                ? selectCIShard(discoverContrastMatrix({ fullSuite: true }), values['ci-shard']).scheduled
                : discoverContrastMatrix({ fullSuite: true, shard: values.shard })
        );
        const shardSuffix = shardLabel ? ' on shard ' + shardLabel : '';
        console.log(
            `Verified successful execution of all ${count} scheduled contrast cases${shardSuffix}.`
        );
    } else {
        const count = verifyContrastMatrix(discoverContrastMatrix());
        console.log(
            `Contrast matrix verified: ${count} Chromium cases; the content editor, all themes, light/dark, six sizes, hover/focus/selected/disabled.`
        );
    }
}
