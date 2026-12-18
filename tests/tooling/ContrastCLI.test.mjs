// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { fileURLToPath } from 'node:url';
import { EDITOR_THEMES } from '../../src/appearance/editorThemes';
import { EDITOR_VIEWPORT_PRESETS } from '../../src/editor/chrome/EditorViewportSelect';

const io = vi.hoisted(() => ({ report: undefined, child: undefined, commands: [] }));
vi.mock('node:child_process', () => ({
    execFileSync: vi.fn((_file, args) => {
        io.commands.push(args);
        return JSON.stringify(io.report);
    }),
    spawnSync: vi.fn((_file, args) => {
        io.commands.push(args);
        return io.child;
    }),
}));
vi.mock('node:fs', async importOriginal => {
    const actual = await importOriginal();
    const isReport = value => String(value).endsWith('/test-results/results.json');
    return {
        ...actual,
        realpathSync: (value, ...args) => isReport(value) ? value : actual.realpathSync(value, ...args),
        readFileSync: (value, ...args) => isReport(value) ? JSON.stringify(io.report) : actual.readFileSync(value, ...args),
    };
});

const originalArgv = process.argv;
const originalExitCode = process.exitCode;
const scriptPath = name => fileURLToPath(new URL(`../../showcase/${name}`, import.meta.url));
function inventory() {
    return { suites: [{ specs: EDITOR_THEMES.flatMap(theme => ['Light', 'Dark'].flatMap(mode =>
        EDITOR_VIEWPORT_PRESETS.map(({ width }) => ({
            id: `${theme}-${mode}-${width}`, file: 'property-control-contrast.spec.ts',
            title: `${theme} ${mode} ${width}`, line: 1, column: 1,
            tags: ['contrast', 'hover', 'focus', 'selected', 'disabled'],
            tests: [{ projectName: 'chromium', expectedStatus: 'passed',
                annotations: [{ type: 'contrast-case', description: JSON.stringify({ editor: 'content', theme, mode, width }) }],
                results: [{ status: 'passed' }],
            }],
        }))
    )) }] };
}

beforeEach(() => {
    vi.resetModules();
    io.report = inventory();
    io.child = { status: 0 };
    io.commands.length = 0;
    vi.spyOn(console, 'log').mockImplementation(() => {});
});
afterEach(() => {
    process.argv = originalArgv;
    process.exitCode = originalExitCode;
    vi.restoreAllMocks();
});

it('runs the contrast inventory CLI and reports the verified matrix size', async () => {
    process.argv = [process.execPath, scriptPath('check-contrast-matrix.mjs')];
    await import('../../showcase/check-contrast-matrix.mjs');
    expect(console.log).toHaveBeenCalledWith(expect.stringContaining('120 Chromium cases'));
    expect(io.commands[0]).toContain('property-control-contrast.spec.ts');
});

it('checks native shard results and announces their exact shard identity', async () => {
    process.argv = [process.execPath, scriptPath('check-contrast-matrix.mjs'), '--results', 'test-results/results.json', '--shard', '1/4'];
    await import('../../showcase/check-contrast-matrix.mjs');
    expect(console.log).toHaveBeenCalledWith(expect.stringContaining('on shard 1/4'));
    expect(io.commands[0]).toContain('--shard=1/4');
});

it('checks unsharded results and rejects incompatible shard selectors', async () => {
    process.argv = [process.execPath, scriptPath('check-contrast-matrix.mjs'), '--results', 'test-results/results.json'];
    await import('../../showcase/check-contrast-matrix.mjs');
    expect(console.log).toHaveBeenCalledWith(expect.stringMatching(/120 scheduled contrast cases\.$/));
    vi.resetModules();
    process.argv.push('--shard', '1/4', '--ci-shard', '1/4');
    await expect(import('../../showcase/check-contrast-matrix.mjs')).rejects.toThrow('not both');
});

it('checks the exact balanced CI selection rather than assuming native contiguous shards', async () => {
    const complete = inventory();
    const selected = structuredClone(complete);
    selected.suites[0].specs = selected.suites[0].specs.filter((_, index) => [0, 7, 10, 13].includes(index % 16));
    io.report = selected;
    const { execFileSync } = await import('node:child_process');
    execFileSync.mockImplementationOnce(() => JSON.stringify(complete));
    process.argv = [process.execPath, scriptPath('check-contrast-matrix.mjs'), '--results', 'test-results/results.json', '--ci-shard', '1/4'];
    await import('../../showcase/check-contrast-matrix.mjs');
    expect(console.log).toHaveBeenCalledWith(expect.stringContaining('30 scheduled contrast cases on shard 1/4'));
});

it.each([{ status: 0 }, { status: 7 }, { status: null }])('preserves the browser child status $status and removes its temporary test list', async child => {
    io.child = child;
    process.argv = [process.execPath, scriptPath('run-ci-shard.mjs'), '--shard', '1/4'];
    await import('../../showcase/run-ci-shard.mjs');
    expect(process.exitCode).toBe(child.status ?? 1);
    const listArgument = io.commands.at(-1).find(value => value.startsWith('--test-list='));
    expect(listArgument).toBeDefined();
    const { existsSync } = await import('node:fs');
    expect(existsSync(listArgument.slice('--test-list='.length))).toBe(false);
});

it('propagates browser spawn failures and rejects a missing CI shard before discovery', async () => {
    io.child = { error: new Error('Browser executable unavailable') };
    process.argv = [process.execPath, scriptPath('run-ci-shard.mjs'), '--shard', '1/4'];
    await expect(import('../../showcase/run-ci-shard.mjs')).rejects.toThrow('Browser executable unavailable');
    vi.resetModules();
    io.commands.length = 0;
    process.argv = [process.execPath, scriptPath('run-ci-shard.mjs')];
    await expect(import('../../showcase/run-ci-shard.mjs')).rejects.toThrow('A CI shard is required');
    expect(io.commands).toEqual([]);
});
