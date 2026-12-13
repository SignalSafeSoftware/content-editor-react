// @vitest-environment node
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, statSync, utimesSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, expect, it, vi } from 'vitest';
import { editorThemeDefinitions } from '../../src/appearance/themeDefinitions';
const fixture = vi.hoisted(()=>({root:null}));
vi.mock('node:url',async importOriginal=>{
 const actual=await importOriginal();return {...actual,fileURLToPath:value=>actual.fileURLToPath(fixture.root && String(value) === new URL("../../",import.meta.url).href ? fixture.root : value)};
});
import { generateCanvasThemes } from '../../scripts/canvas-themes.mjs';
const roots=[];const argv=process.argv;
afterEach(()=>{fixture.root=null;process.argv=argv;vi.resetModules();for(const root of roots.splice(0))rmSync(root,{recursive:true,force:true});});
function inputs(){
 const root=mkdtempSync(path.join(tmpdir(),'canvas-theme-generation-'));roots.push(root);
 mkdirSync(path.join(root,'assets/public'),{recursive:true});mkdirSync(path.join(root,'src/themes'),{recursive:true});
 const text='@charset "UTF-8";@import url(https://fonts.example/font.css);:root{--color:red}html .btn,[data-bs-theme=dark] .btn{color:red}@media(min-width:1px){body .btn{color:blue}}@keyframes spin{from{opacity:0}to{opacity:1}}';
 const files={};for(const theme of editorThemeDefinitions().names){const name=theme.toLowerCase()+'.min.css';writeFileSync(path.join(root,'assets/public',name),text);files[name]=createHash('sha256').update(text).digest('hex');}
 writeFileSync(path.join(root,'assets/theme-integrity.json'),JSON.stringify({files}));return root;
}
it('writes only on explicit generation, checks deterministic output and rejects stale output or altered inputs',async()=>{
 const root=inputs(), output=path.join(root,'src/themes/canvas-themes.css');
 await generateCanvasThemes({root,output});const generated=readFileSync(output,'utf8');
 expect(generated).toContain('@scope (.content-authoring-canvas[data-canvas-theme="Sandstone"]');expect(generated).toContain('@keyframes spin');expect(generated).not.toContain('@charset');
 await generateCanvasThemes({root,check:true});expect(readFileSync(output,'utf8')).toBe(generated);
 writeFileSync(output,'stale');await expect(generateCanvasThemes({root,check:true})).rejects.toThrow('out of date');
 writeFileSync(path.join(root,'assets/public/sandstone.min.css'),'altered');await expect(generateCanvasThemes({root})).rejects.toThrow('integrity differs');
});
it('provides explicit write and default check CLI modes without rewriting source on checks',async()=>{
 fixture.root=new URL('file://'+inputs()+'/');const script=fileURLToPath(new URL('../../scripts/canvas-themes.mjs',import.meta.url));
 process.argv=[process.execPath,script,'--write'];vi.resetModules();await import('../../scripts/canvas-themes.mjs');
 const output=new URL('src/themes/canvas-themes.css',fixture.root);
 const generated=readFileSync(output,'utf8');
 expect(generated).toContain('@scope (.content-authoring-canvas[data-canvas-theme="Sandstone"]');
 expect(generated).toContain('canvas-palette-Cyborg');
 const timestamp=new Date('2000-01-01T00:00:00.000Z');utimesSync(output,timestamp,timestamp);
 process.argv=[process.execPath,script];vi.resetModules();await import('../../scripts/canvas-themes.mjs');
 expect(readFileSync(output,'utf8')).toBe(generated);
 expect(statSync(output).mtimeMs).toBe(timestamp.getTime());
 process.argv=[process.execPath];vi.resetModules();await import('../../scripts/canvas-themes.mjs');
 expect(statSync(output).mtimeMs).toBe(timestamp.getTime());
});
