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
    // Rotate complete rows within each file so recurring slow theme/mode positions
    // land on different runners. Keep the final partial row in global round-robin order.
    const selected = [];
    for (let start = 0; start < entries.length;) {
        let end = start + 1;
        while (end < entries.length && entries[end].spec.file === entries[start].spec.file) end++;
        for (let index = start; index < end; index++) {
            const row = Math.floor((index - start) / total);
            const rotation = (row + 1) * total <= end - start ? row : 0;
            if ((index + rotation) % total === current - 1) selected.push(entries[index]);
        }
        start = end;
    }
    assert(selected.length, 'CI shard must not be empty.');
    return {
        list: `${selected.map(({ line }) => line).join('\n')}\n`,
        scheduled: { suites: [{ specs: selected.map(({ spec }) => spec) }] },
    };
}
