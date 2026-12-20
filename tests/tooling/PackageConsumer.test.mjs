// @vitest-environment node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, expect, it, vi } from 'vitest';
const execution = vi.hoisted(() => ({ commands: [], missing: false }));
vi.mock('node:child_process', () => ({ execFileSync: vi.fn((command, args, options) => {
    execution.commands.push({command,args,options});
    if(args[0] === 'pack') {
        const pkg = JSON.parse(readFileSync(path.join(options.cwd,'package.json'),'utf8'));
        const files = Object.values(pkg.exports).flatMap(target => typeof target === 'string' ? [target] : [target.types,target.import]);
        return JSON.stringify([{filename:'fixture.tgz', integrity:'sha512-fixture', files: execution.missing ? [] : files.map(file=>({path:file.slice(2)}))}]);
    }
    if(args[0] === 'ci') {
        const pkg = JSON.parse(readFileSync(path.join(options.cwd,'package.json'),'utf8'));
        const entry = JSON.parse(readFileSync(path.join(options.cwd,'package-lock.json'),'utf8')).packages['node_modules/@signalsafe/content-editor-react'];
        expect(pkg.dependencies['@signalsafe/content-editor-react']).toMatch(/^file:/);
        const puck = '@puckeditor/core';
        expect(entry.dependencies).not.toHaveProperty(puck);
        expect(entry.peerDependenciesMeta[puck]).toEqual({optional:true});
        expect(pkg.dependencies[puck]).toBe(entry.peerDependencies[puck]);
        expect(entry.integrity).toBe('sha512-fixture');
        mkdirSync(path.join(options.cwd,'node_modules/@signalsafe/content-editor-react'),{recursive:true});
        mkdirSync(path.join(options.cwd,'node_modules/typescript'),{recursive:true});
        writeFileSync(path.join(options.cwd,'node_modules/typescript/package.json'), JSON.stringify({bin:{tsc:'compiler-cli.cjs'}}));
    }
    if(args.at(-1) === 'build') {
        const source = readFileSync(path.join(options.cwd,'consumer.tsx'),'utf8');
        expect(source).toContain('ContentWorkspaceTab');
        expect(source).toContain('/styles.css');
        expect(source).toContain('/JsonEditor.css');
        expect(source).not.toContain('/src/');
    }
    return '';
}) }));
import { checkPackage } from '../../scripts/check-package.mjs';
afterEach(()=>{execution.commands.length=0;execution.missing=false;vi.restoreAllMocks();});
it('qualifies every declared export through an isolated normal install, strict compilation and browser build',()=>{
    vi.spyOn(console,'log').mockImplementation(()=>{});
    const result=checkPackage();
    expect(result.modules).toBe(116);
    expect(execution.commands.map(call=>call.args[0])).toEqual(['pack','ci',expect.stringContaining('/typescript/compiler-cli.cjs'),expect.stringContaining('/vite/bin/vite.js')]);
    expect(execution.commands[1].args).toContain('--strict-peer-deps');
    expect(execution.commands[1].args).toContain('--engine-strict');
    expect(existsSync(execution.commands[1].options.cwd)).toBe(false);
});
it('rejects missing packed targets before installation and still removes the disposable consumer',()=>{
    execution.missing=true;
    expect(checkPackage).toThrow('Missing export target');
    expect(existsSync(execution.commands[0].args.at(-1))).toBe(false);
});
it('runs the named CLI entry point with the same verification and cleanup',async()=>{
    const argv=process.argv;vi.spyOn(console,'log').mockImplementation(()=>{});vi.resetModules();
    try {process.argv=[process.execPath,fileURLToPath(new URL('../../scripts/check-package.mjs',import.meta.url))];await import('../../scripts/check-package.mjs');expect(execution.commands).toHaveLength(4);}
    finally{process.argv=argv;}
});
