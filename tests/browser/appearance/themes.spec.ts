import { expect, type Page } from '@playwright/test';
import { compoundFamilies } from '../../fixtures/compound-families.js';
import { selectCanvasChoice } from '../support/canvas-menu.js';
import { selectCanvasWidth } from '../support/canvas-width.js';
import { appendFixture } from '../support/editor-fixtures.js';
import { test } from '../support/test.js';
import { expectReadableText } from '../support/text-contrast.js';
const themes = ['Bootstrap','Flatly','Darkly','Litera','Lux','Minty','Slate','Superhero','Cyborg'] as const;
const widths = [375,576,768,992,1200,1400] as const;
const editors = [{name:'content',url:'http://127.0.0.1:4286'}] as const;
function contrast(foreground:string,background:string):number {
 const channels=(color:string)=>{
  const values=color.match(/[\d.]+/g)?.map(Number);
  if(!values||values.length<3)throw new Error(`Unsupported computed color ${color}`);
  return values.slice(0,3).map(value=>color.startsWith('color(srgb')?value:value/255);
 };
 const luminance=(color:string)=>channels(color).map(value=>value<=.04045?value/12.92:((value+.055)/1.055)**2.4).reduce((sum,value,index)=>sum+value*[.2126,.7152,.0722][index],0);
 const a=luminance(foreground),b=luminance(background);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
}
async function selectTheme(page:Page,theme:string) {
 await selectCanvasChoice(page, 'Theme', theme);
 await expect(page.locator('.content-authoring-canvas')).toHaveAttribute('data-canvas-theme',theme);
 await page.evaluate(()=>document.fonts.ready);
}
for(const theme of themes) test(`${theme}: native styling and editing persist at every Bootstrap canvas size`,async({page},info)=>{
 test.setTimeout(120000);
 await page.setViewportSize({width:1600,height:1000});
 const pages=[page];
 for(const [index,editor] of editors.entries()) {
  const tab=pages[index];await tab.goto(editor.url);await selectTheme(tab,theme);
  await appendFixture(tab,compoundFamilies.flatMap(family=>[...family.blocks]),true);
 }
 for(const tab of pages) if(await tab.locator('html').getAttribute('data-editor-color-scheme')==='dark') {
  for(const selector of ['.editor-panel-header','.content-editor-toolbar button[aria-pressed]','.editor-selection-toolbar .btn-outline-secondary']) {
   const control=tab.locator(selector).first();
   const colors=await control.evaluate(el=>{
    let surface:Element|null=el;let background='rgba(0, 0, 0, 0)';
    while(surface&&background==='rgba(0, 0, 0, 0)'){background=getComputedStyle(surface).backgroundColor;surface=surface.parentElement;}
    return {foreground:getComputedStyle(el).color,background};
   });
   expect(contrast(colors.foreground,colors.background),`${theme} ${selector}`).toBeGreaterThanOrEqual(4.5);
  }
 }
 for(const width of widths) {
  for(const tab of pages) { await selectCanvasWidth(tab,width); await tab.mouse.move(0,0); }
  for(const [index,tab] of pages.entries()) {
   const canvas=tab.locator('.content-authoring-canvas');
   const family=compoundFamilies.find(f=>f.type==='Dropdown');if(!family)throw new Error('Missing dropdown');
   const toggle=canvas.locator(`[data-block-id="${family.blocks[0].props.id}"] .dropdown-toggle`);
   await toggle.click();await expect(toggle).toHaveAttribute('aria-expanded','true');await toggle.press('Space');await expect(toggle).toHaveAttribute('aria-expanded','false');
   await expect.poll(()=>tab.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
  const text=compoundFamilies.find(f=>f.type==='Tabs')?.blocks.find(b=>b.type==='Text');if(!text)throw new Error('Missing text');
  await tab.locator(`.content-authoring-canvas [data-block-id="${text.props.id}"]`).click();
  const editable=tab.getByRole('textbox',{name:'Edit text on canvas',exact:true});await expect(editable).toBeVisible();
  const sitePalette = await tab.locator('.editor-selection-toolbar').evaluate(el=>({background:getComputedStyle(el).backgroundColor,color:getComputedStyle(el).color}));
  const palette = await tab.locator('.content-authoring-canvas').evaluate(el=>({background:getComputedStyle(el).backgroundColor,color:getComputedStyle(el).color,font:getComputedStyle(el).fontFamily}));
  const toolbar=tab.locator('.content-inline-editor .content-text-toolbar');
  expect(await toolbar.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  const blockType=tab.getByRole('combobox',{name:'Block type',exact:true});
  expect(await blockType.evaluate(el=>getComputedStyle(el).backgroundColor)).toBe(palette.background);
  await blockType.click();
  await expect(tab.getByRole('listbox')).toBeVisible();
  expect(await tab.getByRole('listbox').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe(palette.background);
  expect(await tab.getByRole('listbox').evaluate(el=>getComputedStyle(el).color)).toBe(palette.color);
  expect(await tab.getByRole('listbox').evaluate(el=>getComputedStyle(el).fontFamily)).toBe(palette.font);
  const selectedColors=await tab.getByRole('option',{name:'Paragraph',exact:true}).evaluate(el=>({foreground:getComputedStyle(el).color,background:getComputedStyle(el).backgroundColor}));
  if(['Darkly','Slate','Superhero','Cyborg'].includes(theme)) expect(contrast(selectedColors.foreground,selectedColors.background)).toBeGreaterThanOrEqual(4.5);
  await tab.getByRole('option',{name:'Paragraph',exact:true}).click();
  await expect(async()=>expectReadableText(blockType)).toPass({timeout:3000});
  await editable.fill('Theme editing parity');await tab.getByRole('button',{name:'Done editing',exact:true}).click();
  await expect(tab.locator(`.content-authoring-canvas [data-block-id="${text.props.id}"]`)).toHaveText('Theme editing parity');
  await tab.getByRole('button',{name:'Undo',exact:true}).click();
  await expect(tab.locator(`.content-authoring-canvas [data-block-id="${text.props.id}"]`)).toContainText('Tabs body 1');
  await tab.getByRole('tab',{name:'Source',exact:true}).click();
  await expect(tab.locator('.ace_editor:visible')).toHaveCSS('color',sitePalette.color);
  for(const selector of ['.ace_variable','.ace_string','.ace_constant.ace_numeric']) {
   const token=tab.locator(`.ace_editor:visible ${selector}`).first();
   if(await token.count()) await expect(async () => { const foreground=await token.evaluate(el=>getComputedStyle(el).color); expect(contrast(foreground,sitePalette.background),`${theme} ${selector}: ${foreground} on ${sitePalette.background}`).toBeGreaterThanOrEqual(4.5); }).toPass({timeout:3000});
  }
  expect(await tab.locator('.ace_editor:visible').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe(sitePalette.background);
  await tab.getByRole('tab',{name:'Canvas',exact:true}).click();
    if(width===375||width===1400)await info.attach(`${editors[index].name}-${theme}-${width}`,{body:await tab.screenshot(),contentType:'image/png'});
  }
 }
 for(const tab of pages) {
  const foreground=await tab.locator('.editor-selection-toolbar').evaluate(el=>getComputedStyle(el).color);
  await tab.getByRole('button',{name:'Preview',exact:true}).click();
  await tab.getByRole('tab',{name:'Source',exact:true}).click();
  await expect(tab.locator('.jsoneditor-tree .jsoneditor-field').first()).toHaveCSS('color',foreground);
  await tab.getByRole('tab',{name:'Canvas',exact:true}).click();
  await tab.getByRole('button',{name:'Back to editing',exact:true}).click();
 }

});
