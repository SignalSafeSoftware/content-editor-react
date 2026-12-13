import { expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { readReferenceBlocks } from '../../support/reference-fixture.js';
import { selectCanvasChoice } from '../support/canvas-menu.js';
import { selectCanvasWidth } from '../support/canvas-width.js';
import { appendFixture } from '../support/editor-fixtures.js';
import { selectSiteChoice } from '../support/site-menu.js';
import { test } from '../support/test.js';
const themes=['Sandstone','Bootstrap','Flatly','Darkly','Litera','Lux','Minty','Slate','Superhero','Cyborg'] as const;
const widths=[375,576,768,992,1200,1400] as const;
async function navbarBlocks() {
 const raw=await readReferenceBlocks();
 const end=raw.findIndex((block,index)=>index>0&&!block.props.parentId);
 if(end<0)throw new Error('Missing following reference section');
 const navbars=raw.slice(0,end);
 const ids=new Map(navbars.map((block,index)=>[block.props.id,`00000000-0000-4000-8000-${String(50000+index).padStart(12,'0')}`]));
 return navbars.map(block=>({type:block.type,props:Object.fromEntries(Object.entries(block.props).map(([key,value])=>[key,typeof value==='string'?(ids.get(value)??value):value]))}));
}
async function palette(page:Page, selector = 'html') {
 return page.locator(selector).evaluate(node=>{
  const css=getComputedStyle(node);
  return Object.fromEntries(Array.from(css).filter(name=>name.startsWith('--bs-')).sort().map(name=>[name,css.getPropertyValue(name).trim().replace(/(^|[\s,(])0\.(\d)/g,'$1.$2')]));
 });
}
async function navbars(page:Page,selector:string) {
 return page.locator(selector).evaluateAll(nodes=>nodes.map(node=>{
  const style=(selector:string)=>{const el=node.querySelector(selector);if(!el)throw new Error(`Missing native child ${selector}`);const css=getComputedStyle(el);return {color:css.color,background:css.backgroundColor,font:css.fontFamily,size:css.fontSize,lineHeight:css.lineHeight,display:css.display};};
  const css=getComputedStyle(node);
  return {background:css.backgroundColor,brand:style('.navbar-brand'),toggle:style('.navbar-toggler'),collapse:style('.navbar-collapse'),link:style('.nav-link'),input:style('input'),search:style('.navbar-collapse .btn'),icon:getComputedStyle(node.querySelector('.navbar-toggler-icon')??node).backgroundImage};
 }));
}
for(const theme of themes)test(`${theme}: the editor retains the native Bootswatch palette and navbar breakpoints`,async({page,context})=>{
 test.setTimeout(90000);
 const native=await context.newPage();
 const markup=await readFile(new URL("../../../showcase/reference/navbars.html",import.meta.url),'utf8');
 await native.setContent(markup);
 const reference = await native.locator('nav').evaluate(node => {
  const variants = [
   { background: 'primary', mode: 'dark' },
   { background: 'dark', mode: 'dark' },
   { background: 'light', mode: 'light' },
   { background: 'body-tertiary', mode: null },
  ];
  return variants.map(({ background, mode }, index) => {
   const clone = node.cloneNode(true);
   if (!(clone instanceof HTMLElement)) throw new Error('Missing reference navbar');
   clone.className = 'navbar navbar-expand-lg bg-' + background;
   clone.setAttribute('aria-label', 'Reference navigation ' + (index + 1));
   if (mode) clone.dataset.bsTheme = mode; else delete clone.dataset.bsTheme;
   const identity = 'navbarColor0' + (index + 1);
   const toggle = clone.querySelector('.navbar-toggler');
   toggle?.setAttribute('data-bs-target', '#' + identity);
   toggle?.setAttribute('aria-controls', identity);
   clone.querySelector('.navbar-collapse')?.setAttribute('id', identity);
   return clone.outerHTML;
  }).join('');
 });
 // Adapted from https://bootswatch.com/darkly/; all four variants are shared by the theme demos.
 // The reference intentionally has no forced Bootstrap mode or editor stylesheet.
 await native.setContent(`<!doctype html><html><head><link rel="stylesheet" href="http://127.0.0.1:4286/${theme.toLowerCase()}.min.css"><style>body{margin:0}</style></head><body>${reference}</body></html>`);
 await expect.poll(()=>native.locator('link').evaluate(node=>(node instanceof HTMLLinkElement) && Boolean(node.sheet))).toBe(true);
 const expectedPalette=await palette(native);
 const blocks=await navbarBlocks();
 for(const [tab,_name,url] of [[page,'content','http://127.0.0.1:4286']] as const) {
  await tab.setViewportSize({width:1600,height:1000});await tab.goto(url);
  await selectCanvasChoice(tab, 'Theme', theme);
  await expect(tab.locator('.content-authoring-canvas')).toHaveAttribute('data-canvas-theme',theme);
  await appendFixture(tab,blocks,true);
  expect(await palette(tab,'.content-authoring-canvas')).toEqual(expectedPalette);
 }
 for(const siteTheme of ['Sandstone','Darkly']) {
  for(const tab of [page]) {
   await selectSiteChoice(tab, siteTheme);
   await expect(tab.locator('style[data-site-theme]')).toHaveAttribute('data-site-theme',siteTheme);
   expect(await palette(tab,'.content-authoring-canvas')).toEqual(expectedPalette);
  }
 for(const width of widths) {
  await native.setViewportSize({width,height:1000});const expected=await navbars(native,'.navbar');
  for(const tab of [page]) {
   await selectCanvasWidth(tab,width);
   expect(await navbars(tab,'.content-authoring-canvas .navbar')).toEqual(expected);
   if(width===375) {
    const navbar=tab.locator('.content-authoring-canvas .navbar').last();
    await navbar.locator('.navbar-toggler').click();await expect(navbar.locator('.navbar-collapse')).toBeVisible();
    await navbar.locator('.navbar-toggler').click();await expect(navbar.locator('.navbar-collapse')).toBeHidden();
   }
  }
 }
 }
 await native.close();
});
