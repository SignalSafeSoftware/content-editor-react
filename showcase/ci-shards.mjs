import assert from 'node:assert/strict';

/** Interleave each file's cases rather than placing long theme matrices on one runner. */
export function selectCIShard(report, shard) {
    const match = /^(\d+)\/(\d+)$/.exec(shard);
    assert(match, 'Expected CI shard current/total.');
    const current = Number(match[1]);
    const total = Number(match[2]);
    assert(Number.isSafeInteger(total) && current >= 1 && current <= total, 'Invalid CI shard.');
    const entries = [];
    function visit(suite, titles) {
        for (const spec of suite.specs) {
            assert.equal(spec.tests.length, 1, 'CI expects one Chromium project per case.');
            const project = spec.tests[0].projectName;
            const title = [...titles, spec.title].join(' › ');
            const projectPrefix = project ? '[' + project + '] › ' : '';
            entries.push({
                spec,
                line: `${projectPrefix}${spec.file}:${spec.line}:${spec.column} › ${title}`,
            });
        }
        for (const child of suite.suites ?? []) visit(child, [...titles, child.title]);
    }
    for (const suite of report.suites) visit(suite, []);
    assert.equal(new Set(entries.map(({ spec }) => spec.id)).size, entries.length, 'Duplicate case IDs.');
    const selected = entries.filter((_, index) => index % total === current - 1);
    assert(selected.length, 'CI shard must not be empty.');
    return {
        list: `${selected.map(({ line }) => line).join('\n')}\n`,
        scheduled: { suites: [{ specs: selected.map(({ spec }) => spec) }] },
    };
}
