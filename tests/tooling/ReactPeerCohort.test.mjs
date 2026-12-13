// @vitest-environment node
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, realpathSync, rmSync, symlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { expect, it, vi } from 'vitest';
const execution = vi.hoisted(()=>({install:null}));
vi.mock('node:child_process',()=>({execFileSync:(...args)=>execution.install(...args)}));
import { compareCodeUnits, qualifyReact19 } from '../../scripts/react19-peer-cohort.mjs';
function write(root,filename,text) {mkdirSync(join(root,filename,'..'),{recursive:true});writeFileSync(join(root,filename),text);}
it.each([
    { cli: false, runnerTemp: false },
    { cli: false, runnerTemp: true },
    { cli: true, runnerTemp: false },
    { cli: true, runnerTemp: true },
])('replaces only the supported peer cohort, isolates scheduler and proves all source/locked graph inputs remain unchanged (CLI=$cli, RUNNER_TEMP=$runnerTemp)',async ({ cli, runnerTemp })=>{
    const root=mkdtempSync(join(tmpdir(),'react-cohort-test-'));const log=vi.spyOn(console,'log').mockImplementation(()=>{});
    const runnerDirectory=mkdtempSync(join(tmpdir(),'react-runner-temp-test-'));
    vi.stubEnv('RUNNER_TEMP', runnerTemp ? runnerDirectory : undefined);
    const expectedInstallParent=realpathSync(runnerTemp ? runnerDirectory : tmpdir());
    try {
        for(const directory of ['src/nested','scripts','tests','showcase','assets'])write(root,`${directory}/input.txt`,'retained');
        write(root,'package.json','{}');write(root,'package-lock.json','{}');
        for(const name of ['react','react-dom','scheduler','retained'])write(root,`node_modules/${name}/package.json`,JSON.stringify({name,version:'original'}));
        symlinkSync(join(root,'node_modules/retained/package.json'),join(root,'node_modules/ignored-link'));
        const before=readFileSync(join(root,'node_modules/scheduler/package.json'),'utf8');
        const install=(_command,args,{cwd})=>{
            expect(dirname(cwd)).toBe(expectedInstallParent);
            expect(args).toContain('--strict-peer-deps');expect(args).toContain('--engine-strict');
            const packages={'':{}};
            for(const [name,version] of Object.entries({react:'19.3.1','react-dom':'19.3.1',scheduler:'0.28.0'})){
                packages[`node_modules/${name}`]={version,integrity:'sha512-test'};
                write(cwd,`node_modules/${name}/package.json`,JSON.stringify({name,version,main:'index.js'}));
                write(cwd,`node_modules/${name}/index.js`,'module.exports = {};');
            }
            write(cwd,'package-lock.json',JSON.stringify({packages}));
        };
        let receipt;
        if(cli){
            const argv=process.argv;const cwd=vi.spyOn(process,'cwd').mockReturnValue(root);execution.install=install;
            try {process.argv=[process.execPath,fileURLToPath(new URL('../../scripts/react19-peer-cohort.mjs',import.meta.url))];vi.resetModules();await import('../../scripts/react19-peer-cohort.mjs');receipt=JSON.parse(log.mock.calls.at(-1)[0]);}
            finally {process.argv=argv;cwd.mockRestore();}
        } else receipt=qualifyReact19({root,install});
        expect(receipt.peers.map(peer=>peer.name)).toEqual(['react','react-dom','scheduler']);
        expect(receipt.unrelatedGraphPreserved).toBe(true);expect(receipt.sourceTestsAndManifestsPreserved).toBe(true);
        expect(readFileSync(join(root,'node_modules/scheduler/package.json'),'utf8')).toBe(before);
    } finally {vi.unstubAllEnvs();execution.install=null;log.mockRestore();rmSync(root,{recursive:true,force:true});rmSync(runnerDirectory,{recursive:true,force:true});}
});

it('orders filenames and cohort keys by raw code units, preserving Unicode distinctions and equal values', () => {
    const values = ['é', 'e\u0301', 'z', 'Z', '😀', '\uE000', 'a', 'a', '', 'node_modules/react-dom', 'node_modules/react'];
    expect([...values].sort(compareCodeUnits)).toEqual(['', 'Z', 'a', 'a', 'e\u0301', 'node_modules/react', 'node_modules/react-dom', 'z', 'é', '😀', '\uE000']);
    expect(compareCodeUnits('é', 'e\u0301')).toBe(1);
    expect(compareCodeUnits('e\u0301', 'é')).toBe(-1);
    expect(compareCodeUnits('unchanged', 'unchanged')).toBe(0);
});
