// @vitest-environment node
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { expect, it } from 'vitest';
import { inspectSourceBoundaries } from '../../scripts/source-boundaries.mjs';
const root = fileURLToPath(new URL("../../", import.meta.url));
it('recursively keeps production modules inside their owner and rejects forwarding exports', () => {
    const manifest = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
    expect([...Object.keys(manifest.dependencies), ...Object.keys(manifest.peerDependencies)].filter(name => /@signalsafe\/(?:lesson|simulator)/.test(name))).toEqual([]);
    const graph = inspectSourceBoundaries(path.join(root, 'src'));
    expect(graph.files).toContain(path.join(root, 'src/blocks/bootstrap/definitions/imageDefaults.ts'));
    expect(graph.files).toContain(path.join(root, 'src/editor/workspace/ContentAuthoringWorkspace.tsx'));
    expect(graph.violations).toEqual([]);
    expect(graph.runtimeDependencies(path.join(root, 'src/blocks/bootstrap/bootstrapRegistry.ts')).filter(name => /react|editor|showcase/.test(name))).toEqual([]);
});
it('detects nested static/dynamic host imports, source escapes and forwarding exports while permitting internal parents', () => {
    const root = mkdtempSync(path.join(tmpdir(), 'content-boundaries-'));
    try {
        mkdirSync(path.join(root, 'nested'));
        mkdirSync(path.join(root,'contracts'));
        writeFileSync(path.join(root,'contracts/zod.gen.ts'),"import '@signalsafe/api-philosophy/runtime';");
        writeFileSync(path.join(root, 'model.ts'), 'export const value = 1;');
        writeFileSync(path.join(root, 'nested/valid.ts'), "import {value} from '../model'; export const copy = value;");
        const valid = inspectSourceBoundaries(root);
        expect(valid.violations).toEqual([]);
        expect(valid.runtimeDependencies(path.join(root,'missing.ts'))).toEqual([]);
        expect(valid.runtimeDependencies(path.join(root,'contracts/zod.gen.ts'))).toEqual(['@signalsafe/api-philosophy/runtime']);
        writeFileSync(path.join(root, 'nested/invalid.ts'), "import '@signalsafe/lesson-editor'; import('../../outside'); export {value} from '../model';");
        expect(inspectSourceBoundaries(root).violations).toEqual([
            'nested/invalid.ts: host dependency @signalsafe/lesson-editor',
            'nested/invalid.ts: source escape ../../outside',
            'nested/invalid.ts: forwarding export',
        ]);
        writeFileSync(path.join(root, 'nested/invalid.ts'), "export * from '../model'; const target = '../model'; import(target); import(1);");
        expect(inspectSourceBoundaries(root).violations).toEqual(['nested/invalid.ts: forwarding export']);
        writeFileSync(path.join(root, 'nested/invalid.ts'), 'export const broken = ;');
        expect(() => inspectSourceBoundaries(root)).toThrow('Cannot inspect nested/invalid.ts');
    } finally { rmSync(root, { recursive: true, force: true }); }
});

it('excludes type-only imports while retaining mixed, default, namespace, deferred and side-effect runtime imports', () => {
    const root = mkdtempSync(path.join(tmpdir(), 'content-import-phases-'));
    try {
        const filename = path.join(root, 'phases.ts');
        writeFileSync(filename, `
            import type DefaultType from 'type-default';
            import type * as TypeNamespace from 'type-namespace';
            import type { NamedType } from 'type-named';
            import { type First, type Second } from 'type-specifiers';
            import { type First, value } from 'mixed';
            import DefaultValue, { type NamedType } from 'default-and-types';
            import * as Namespace from 'namespace';
            import defer * as Deferred from 'deferred';
            import 'side-effect';
        `);
        const graph = inspectSourceBoundaries(root);
        expect(graph.violations).toEqual([]);
        expect(graph.runtimeDependencies(filename)).toEqual(['mixed', 'default-and-types', 'namespace', 'deferred', 'side-effect']);
    } finally { rmSync(root, { recursive: true, force: true }); }
});
