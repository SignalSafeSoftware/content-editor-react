import { expectCanvasChoices, openCanvasSettings, selectCanvasChoice } from './canvas-menu.js';
import { pickerButton } from './component-picker.js';
import { selectCanvasWidth } from './canvas-width.js';
import { expect, type Page } from '@playwright/test';
import { test } from './visual-test.js';
import { appendFixture } from './editor-fixtures.js';
import { compoundFamilies } from './compound-fixture.js';
const editors = [{name:'content',url:'http://127.0.0.1:4286',heading:'Navbars'}] as const;
async function open(page: Page, editor: typeof editors[number]) {
 await page.goto(editor.url);
 await expect(page.getByRole('tab',{name:'Canvas',exact:true})).toBeVisible();
}
 test('content: breadcrumbs have one compact visual surface', async ({page}) => {
  await open(page,editors[0]);
  await page.getByRole('button',{name:'Add element',exact:true}).click();
  await (await pickerButton(page,'Breadcrumb')).click();
  const id = await page.locator('.content-outline [data-outline-block][aria-pressed=true]').getAttribute('data-outline-block');
  const breadcrumb = page.locator(`.content-authoring-canvas [data-block-id="${id}"]`);
  await expect(breadcrumb).not.toHaveClass(/\bbreadcrumb\b/);
  await expect(breadcrumb.locator('ol.breadcrumb')).toHaveCount(1);
  expect(await breadcrumb.evaluate(el=>({padding:getComputedStyle(el).padding,border:getComputedStyle(el).borderWidth}))).toEqual({padding:'0px',border:'0px'});
 });
for (const editor of editors) {
 test(`${editor.name}: long outline scrolls independently and keeps the inspector beside the canvas`, async ({page}) => {
  await page.setViewportSize({width:1024,height:900});
  await open(page,editor);
  await appendFixture(page,Array.from({length:70},(_,i)=>({type:'Text',props:{id:`00000000-0000-4000-8000-${String(15000+i).padStart(12,'0')}`,element:'p',format:'plain',text:`Scrolling item ${i+1}`}})));
  const tree=page.locator('.editor-panel-content:has(.editor-tree-list)');
  await expect(tree).toHaveCSS('overflow-y','scroll');
  expect(await tree.evaluate(el=>el.scrollHeight>el.clientHeight)).toBe(true);
  const inspector=page.locator('.content-editor-inspector');
  const columns=page.locator('.example-canvas, .lesson-slide-center');
  expect(await inspector.evaluate(el=>el.getBoundingClientRect().top)).toBeCloseTo(await columns.evaluate(el=>el.getBoundingClientRect().top),0);
  await page.locator('.content-outline [data-outline-block]').last().click();
  await expect(inspector).toBeVisible();
  await expect(inspector).toHaveCSS('overflow-y','hidden');
  await expect(inspector.locator('.editor-panel-content').last()).toHaveCSS('overflow-y','scroll');
  
  expect(await inspector.evaluate(el=>el.getBoundingClientRect().top)).toBeCloseTo(await columns.evaluate(el=>el.getBoundingClientRect().top),0);
 });
 test(`${editor.name}: Preview shares the canvas toolbar and responsive two-column layout`, async ({page}) => {
  await page.setViewportSize({width:1600,height:1000});
  await open(page,editor);
  await page.getByRole('button',{name:'Preview',exact:true}).click();
  const shell = page.locator('.content-editor-shell');
  await expect(shell).toHaveAttribute('data-preview','true');
  await expect(shell.locator('.editor-selection-toolbar')).toBeVisible();
  await expect(page.getByRole('button',{name:'Layout',exact:true})).toBeVisible();
  const inspector = shell.locator('.content-editor-inspector');
  if (await inspector.count()) await expect(inspector).toBeHidden();
  const columns = shell.locator('.content-editor-columns');
  expect(await columns.evaluate(node=>getComputedStyle(node).gridTemplateColumns.split(' ').length)).toBe(2);
  await page.setViewportSize({width:390,height:844});
  await expect.poll(()=>columns.evaluate(node=>getComputedStyle(node).gridTemplateColumns.split(' ').length)).toBe(1);
  await page.getByRole('button',{name:'Back to editing',exact:true}).click();
  await expect(shell.locator('.content-editor-inspector')).toBeVisible();
 });

 test(`${editor.name}: responsive appearance, native spacing and canvas controls share Bootstrap widths`, async ({page}) => {
  await open(page,editor);
  const id = (n:number) => `00000000-0000-4000-8000-${String(9100+n).padStart(12,'0')}`;
  const family = [
   {type:'Stack',props:{id:id(0),direction:'horizontal',gap:1,directionSm:'vertical',gapSm:3,directionLg:'horizontal',gapLg:5,justify:'start',align:'stretch',wrap:false}},
   {type:'Text',props:{id:id(1),parentId:id(0),element:'span',format:'plain',text:'A'}},
   {type:'Text',props:{id:id(2),parentId:id(0),element:'span',format:'plain',text:'B'}},
   {type:'Container',props:{id:id(3),fluid:false,padding:0}},
   {type:'Text',props:{id:id(4),parentId:id(3),element:'span',format:'plain',text:'Contained'}},
   {type:'Text',props:{id:id(5),element:'p',format:'plain',text:'Responsive paragraph',marginTop:'7px',marginSm:'1px 2px 3px 4px',paddingMd:'5px 6px'}},
   {type:'Text',props:{id:id(6),element:'p',format:'plain',text:'Hidden until lg',display:'none',displayLg:'block'}},
   {type:'Alert',props:{id:id(7),variant:'info',dismissible:false}},
   {type:'Text',props:{id:id(8),parentId:id(7),element:'p',format:'plain',text:'Alert paragraph'}},
   {type:'Group',props:{id:id(9),element:'div',cssClasses:'row'}},
   {type:'Group',props:{id:id(10),parentId:id(9),element:'div',cssClasses:'col-sm-6 col-lg-4'}},
   {type:'Group',props:{id:id(11),parentId:id(9),element:'div',cssClasses:'col-sm-6 col-lg-8'}},
   {type:'Text',props:{id:id(12),parentId:id(10),element:'span',format:'plain',text:'Grid A'}},
   {type:'Text',props:{id:id(13),parentId:id(11),element:'span',format:'plain',text:'Grid B'}},
   {type:'Group',props:{id:id(14),element:'form',cssClasses:'d-flex'}},
   {type:'FormControl',props:{id:id(15),parentId:id(14),type:'search',label:'',placeholder:'Search',defaultValue:'',required:false,disabled:false,controlOnly:true}},
   {type:'Button',props:{id:id(16),parentId:id(14),text:'Search',variant:'secondary',outline:false,disabled:false,action:'none'}},
  ];
  await appendFixture(page,family,true);
  const block = (n:number) => page.locator(`.content-authoring-canvas [data-block-id="${id(n)}"]`);
  for (const [pixels,direction,gap,maxWidth] of [[375,'row','4px','none'],[576,'column','16px','540px'],[768,'column','16px','720px'],[992,'row','48px','960px'],[1200,'row','48px','1140px'],[1400,'row','48px','1320px']] as const) {
   await selectCanvasWidth(page,pixels);
   const label = pixels === 375 ? 'xs (<576px)' : `${pixels === 576 ? 'sm' : pixels === 768 ? 'md' : pixels === 992 ? 'lg' : pixels === 1200 ? 'xl' : 'xxl'} (${pixels}px)`;
   await expectCanvasChoices(page, { Width: label });
   await expect(block(0)).toHaveCSS('flex-direction',direction);
   await expect(block(0)).toHaveCSS('gap',gap);
   await expect(block(3)).toHaveCSS('max-width',maxWidth);
   await expect(block(5)).toHaveCSS('margin-top',pixels < 576 ? '7px':'1px');
   await expect(block(5)).toHaveCSS('margin-bottom',pixels < 576 ? '16px':'3px');
   if (pixels >= 768) await expect(block(5)).toHaveCSS('padding','5px 6px');
   await expect(block(6)).toBeVisible();
   await expect(block(8)).toHaveCSS('margin-bottom','0px');
   await expect(block(16)).toHaveCSS('overflow-wrap','normal');
   expect(await block(16).evaluate(node => node.getBoundingClientRect().height)).toBeLessThanOrEqual(40);
   await expect.poll(()=>block(10).evaluate(node => node.getBoundingClientRect().width / (node.parentElement?.getBoundingClientRect().width || 1))).toBeCloseTo(pixels < 576 ? 1 : pixels < 992 ? .5 : 1/3,2);
   // Browser zoom can quantize an integer preset just below its breakpoint.
   if (pixels >= 576) {
    await page.locator('.content-authoring-canvas').evaluate((node,pixels)=>{ (node as HTMLElement).style.width = `${pixels - .01}px`; },pixels);
    await expect(block(0)).toHaveCSS('flex-direction',direction);
    await expect(block(0)).toHaveCSS('gap',gap);
    await expect(block(3)).toHaveCSS('max-width',maxWidth);
    await expect.poll(()=>block(10).evaluate(node=>node.getBoundingClientRect().width / (node.parentElement?.getBoundingClientRect().width || 1))).toBeCloseTo(pixels < 992 ? .5 : 1/3,2);
   }
  }
  await selectCanvasWidth(page,375);
  const widget = page.locator('.content-authoring-canvas');
  await widget.evaluate(node => {
   const host = document.createElement('div'); host.dataset.testWidget='';
   host.innerHTML='<div class="row"><div class="col-lg-6">Embedded widget</div></div><nav class="navbar navbar-expand-lg"><button class="navbar-toggler" type="button">Widget menu</button></nav>';
   node.append(host);
  });
  await expect.poll(()=>widget.locator('[data-test-widget] .col-lg-6').evaluate(node=>node.getBoundingClientRect().width / (node.parentElement?.getBoundingClientRect().width || 1))).toBeCloseTo(.5,2);
  await expect(widget.locator('[data-test-widget] .navbar-toggler')).toHaveCSS('display','none');
  await widget.locator('[data-test-widget]').evaluate(node=>node.remove());
  await page.getByRole('button',{name:'Preview',exact:true}).click();
  await expectCanvasChoices(page, { Width: 'xs (<576px)' });
  for (const path of await page.locator('.editor-selection-toolbar .editor-path-link').all()) await expect(path).toBeDisabled();
  await expect(block(6)).toBeHidden();
  await selectCanvasWidth(page,992);
  await expect(block(6)).toBeVisible();
  await page.getByRole('button',{name:'Back to editing',exact:true}).click();
  await expectCanvasChoices(page, { Width: 'lg (992px)' });
  await page.locator(`[data-outline-block="${id(5)}"]`).click();
  await expect(block(5)).toHaveCSS('outline-offset','0px');
 });
 test(`${editor.name}: navbar disclosure controls keep native click and keyboard behavior while editing`, async ({page}) => {
  await open(page,editor);
  await selectCanvasWidth(page,375);
  await page.getByRole('button',{name:'Add element',exact:true}).click();
  await (await pickerButton(page,'Navbar')).click();
  const id = await page.locator('.content-outline [data-outline-block][aria-pressed=true]').getAttribute('data-outline-block');
  const navbar = page.locator(`.content-authoring-canvas [data-block-id="${id}"]`);
  const toggle = navbar.locator('.navbar-toggler');
  await expect(navbar.locator('.container-fluid')).toHaveCSS('opacity','1');
  await toggle.click();
  await expect(navbar.locator('.navbar-collapse')).toHaveClass(/show/);
  await toggle.press('Space');
  await expect(navbar.locator('.navbar-collapse')).not.toHaveClass(/show/);
 });

 test(`${editor.name}: rich inline accordion prose survives editing, formatting and undo`, async ({page}) => {
  await open(page,editor);
  const rich = '<strong>Bold</strong> <em>italic</em> <u>underlined</u> <code>.accordion-body</code>, <abbr title="attribute">attr</abbr> <small class="text-body-secondary">small</small> <cite title="Source Title">Source</cite> <a href="#reference">link</a>.';
  const id = '00000000-0000-4000-8000-000000009999';
  const family = [
   {type:'Accordion',props:{id:'00000000-0000-4000-8000-000000009997',defaultActiveKey:'0'}},
   {type:'AccordionItem',props:{id:'00000000-0000-4000-8000-000000009998',parentId:'00000000-0000-4000-8000-000000009997',eventKey:'0',title:'Formatting parity'}},
   {type:'Text',props:{id,parentId:'00000000-0000-4000-8000-000000009998',element:'span',format:'html',text:rich}},
  ];
  await appendFixture(page,family);
  const block = page.locator(`.content-authoring-canvas [data-block-id="${id}"]`);
  const tags = ['strong','em','u','code','abbr','small','cite','a'];
  for (const tag of tags) await expect(block.locator(tag)).toHaveCount(1);
  await expect(block.locator('code')).toHaveText('.accordion-body');
  await block.locator('code').click();
  const inline = page.locator('.content-inline-editor');
  const editable = inline.locator('[contenteditable=true]').first();
  for (const tag of tags.filter(tag => tag !== 'u')) await expect(editable.locator(tag)).toHaveCount(1);
  await expect(editable.getByText('underlined',{exact:true})).toHaveCSS('text-decoration-line',/underline/);
  await expect(editable.locator('abbr')).toHaveAttribute('title','attribute');
  await expect(editable.locator('small')).toHaveClass('text-body-secondary');
  await expect(editable.locator('cite')).toHaveAttribute('title','Source Title');
  await expect(editable.locator('a')).toHaveAttribute('href','#reference');
  await editable.press('ControlOrMeta+End');
  await editable.press('!');
  await page.getByRole('button',{name:'Done editing',exact:true}).click();
  for (const tag of tags) await expect(block.locator(tag)).toHaveCount(1);
  await expect(block).toContainText('link.!');
  await page.getByRole('button',{name:'Undo',exact:true}).click();
  await expect(block).toContainText('link.');
  await expect(block).not.toContainText('link.!');
  for (const tag of tags) await expect(block.locator(tag)).toHaveCount(1);
 });

 test(`${editor.name}: nested outline labels truncate beside row actions`, async ({page}) => {
  await page.setViewportSize({width:1280,height:1000});
  await open(page,editor);
  for (const name of ['Group','Group','Group','Group','Group','Group','Table']) {
   await page.getByRole('button',{name:'Add element',exact:true}).click();
   await (await pickerButton(page,name)).click();
  }
  const tableId = await page.locator('.content-outline [data-outline-block][aria-pressed=true]').getAttribute('data-outline-block');
  const headerId = await page.locator(`.content-authoring-canvas [data-block-id="${tableId}"] th[data-block-id]`).first().getAttribute('data-block-id');
  const selected = page.locator(`[data-outline-block="${headerId}"]`);
  await selected.click();
  const geometry = await selected.evaluate(el=>{
   const row=el.closest('.editor-list-row'),actions=row?.querySelector('.list-row-actions'),text=el.querySelector('.text-truncate');
   if (!row || !actions || !text) throw new Error('Missing outline row parts');
   const r=row.getBoundingClientRect(),b=el.getBoundingClientRect(),a=actions.getBoundingClientRect();
   return {rowHeight:r.height,labelHeight:b.height,actionsTop:a.top,actionsBottom:a.bottom,labelTop:b.top,labelBottom:b.bottom,overflow:getComputedStyle(text).textOverflow,clipped:text.scrollWidth>text.clientWidth,title:el.getAttribute('title'),text:text.textContent};
  });
  expect(Math.abs(geometry.rowHeight-geometry.labelHeight)).toBeLessThanOrEqual(1);
  expect(geometry.actionsTop).toBeGreaterThanOrEqual(geometry.labelTop);
  expect(geometry.actionsBottom).toBeLessThanOrEqual(geometry.labelBottom+1);
  expect(geometry.overflow).toBe('ellipsis');
  expect(geometry.clipped).toBe(true);
  expect(geometry.title?.toLowerCase()).toContain(geometry.text?.toLowerCase());
  await expect(page.getByRole('button',{name:'Duplicate component',exact:true})).toBeEnabled();
  await expect(page.getByRole('button',{name:'Delete block',exact:true})).toBeEnabled();
  await selected.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(selected).toBeFocused();
  await expect(selected).toHaveCSS('outline-style','solid');
  await expect(selected).toHaveCSS('outline-width','2px');
  await expect(selected).toHaveCSS('outline-offset','2px');
 });
 test(`${editor.name}: tabs and accordions disclose content while editing`, async ({page}) => {
  await open(page,editor);
  await page.getByRole('button',{name:'Add element',exact:true}).click();
  await (await pickerButton(page,'Tabs')).click();
  let row = page.locator('.content-outline [data-outline-block][aria-pressed=true]');
  const tabsId = await row.getAttribute('data-outline-block');
  const tabs = page.locator(`.content-authoring-canvas [data-block-id="${tabsId}"]`);
  await expect(tabs.getByRole('tabpanel')).toHaveCount(1);
  const firstText = await tabs.locator('[role=tabpanel]').first().locator('[data-block-id]').first().getAttribute('data-block-id');
  await tabs.getByRole('tab').nth(1).click();
  await expect(tabs.getByRole('tab').nth(1)).toHaveAttribute('aria-selected','true');
  await expect(tabs.getByRole('tabpanel')).toHaveCount(1);
  await page.locator(`[data-outline-block="${firstText}"]`).click();
  await expect(tabs.getByRole('tab').first()).toHaveAttribute('aria-selected','true');
  await page.locator('.editor-selection-path .editor-path-link').first().click();
  await page.getByRole('button',{name:'Add element',exact:true}).click();
  await (await pickerButton(page,'Accordion')).click();
  row = page.locator('.content-outline [data-outline-block][aria-pressed=true]');
  const accordionId = await row.getAttribute('data-outline-block');
  const accordion = page.locator(`.content-authoring-canvas [data-block-id="${accordionId}"]`);
  const secondText = await accordion.locator('.accordion-item').nth(1).locator('[data-block-id]').first().getAttribute('data-block-id');
  await accordion.locator('.accordion-button').nth(1).click();
  await expect(accordion.locator('.accordion-button').nth(1)).toHaveAttribute('aria-expanded','true');
  await accordion.locator('.accordion-button').nth(1).click();
  await expect(accordion.locator('.accordion-button').nth(1)).toHaveAttribute('aria-expanded','false');
  await page.locator(`[data-outline-block="${secondText}"]`).click();
  await expect(accordion.locator('.accordion-button').nth(1)).toHaveAttribute('aria-expanded','true');
  await expect(accordion.locator('.accordion-button').first()).toHaveAttribute('aria-expanded','false');
 });
 test(`${editor.name}: root properties and compact path use shared controls`, async ({page}) => {
  await open(page,editor);
  const root = page.locator('.editor-selection-path .editor-path-link').first();
  await root.click();
  // Page properties live in Settings.
  await page.getByRole('tab',{name:'Settings',exact:true}).click();
  const prefix = 'Page';
  const fields = page.locator('.editor-container-fields');
  await expect(fields.getByRole('combobox',{name:`${prefix} container`,exact:true})).toBeVisible();
  await fields.getByRole('combobox',{name:`${prefix} padding`,exact:true}).selectOption('5');
  await fields.getByRole('combobox',{name:`${prefix} background`,exact:true}).selectOption('warning');
  await expect(page.getByRole('button',{name:'Undo',exact:true})).toBeEnabled();
  await page.getByRole('button',{name:'Undo',exact:true}).click();
  await expect(fields.getByRole('combobox',{name:`${prefix} background`,exact:true})).not.toHaveValue('warning');
  expect(await root.evaluate(el=>({border:getComputedStyle(el).borderWidth,padding:getComputedStyle(el).padding}))).toEqual({border:'0px',padding:'0px'});
  const widthMenu = await openCanvasSettings(page,'Width');
  await expect(widthMenu.getByRole('menuitemradio')).toHaveText(['Available','xs (<576px)','sm (576px)','md (768px)','lg (992px)','xl (1200px)','xxl (1400px)']);
  await page.getByRole('tab',{name:'Canvas',exact:true}).click();
  await selectCanvasChoice(page, 'Width', 'sm (576px)');
  await expect(page.getByRole('spinbutton',{name:'Custom canvas width in pixels'})).toHaveCount(0);
  await expect(page.locator('.content-authoring-canvas')).toHaveCSS('width','576px');
  await selectCanvasChoice(page, 'Width', 'Available');
 });
 test(`${editor.name}: selecting from Source returns to the canvas`, async ({page}) => {
  await open(page,editor);
  await page.getByRole('tab',{name:'Source',exact:true}).click();
  await page.locator('.content-outline [data-outline-block]').first().click();
  await expect(page.getByRole('tab',{name:'Canvas',exact:true})).toHaveAttribute('aria-selected','true');
  await expect(page.locator('.content-authoring-canvas')).toBeVisible();
 });
 test(`${editor.name}: one text click edits and Escape restores outline focus`, async ({page}) => {
  await open(page,editor);
  const heading = page.getByRole('heading',{name:editor.heading,exact:true});
  const id = await heading.evaluate(el=>el.closest('[data-block-id]')?.getAttribute('data-block-id'));
  await heading.click();
  const inline = page.locator('.content-inline-editor');
  await expect(inline).toBeVisible();
  await inline.locator('[contenteditable=true]').first().press('ControlOrMeta+a');
  await inline.getByRole('radio',{name:'Inline code format',exact:true}).click();
  await expect(inline.locator('[contenteditable=true] code')).toHaveText(editor.heading);
  await inline.getByRole('radio',{name:'Remove code format',exact:true}).click();
  await expect(inline.locator('[contenteditable=true] code')).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Edit text',exact:true})).toHaveCount(0);
  await expect(page.getByRole('combobox',{name:'Move to',exact:true})).toHaveCount(0);
  await inline.locator('[contenteditable=true]').first().press('Escape');
  await expect(inline).toHaveCount(0);
  await expect(page.locator(`[data-outline-block="${id}"]`)).toBeFocused();
 });
 test(`${editor.name}: component actions retain selection, focus and undo`, async ({page}) => {
  await open(page,editor);
  await page.getByRole('button',{name:'Add element',exact:true}).click();
  await (await pickerButton(page,'Button')).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  let row = page.locator('.content-outline [data-outline-block][aria-pressed=true]');
  await expect(row).toBeFocused();
  const id = await row.getAttribute('data-outline-block');
  await row.press('F2');
  await expect(page.locator('.content-inline-editor')).toHaveCount(0);
  expect(await page.locator('.content-editor-inspector').evaluate(el=>el.contains(document.activeElement))).toBe(true);
  await row.click(); await row.press('Alt+ArrowUp');
  await expect(row).toHaveAttribute('data-outline-block',id ?? '');
  await expect(row).toBeFocused();
  await row.press('Control+d');
  row = page.locator('.content-outline [data-outline-block][aria-pressed=true]');
  await expect(row).not.toHaveAttribute('data-outline-block',id ?? '');
  await expect(row).toBeFocused();
  await row.press('Delete');
  await expect(page.getByRole('button',{name:'Undo',exact:true})).toBeEnabled();
  await expect(page.locator('.content-outline [data-outline-block][aria-pressed=true]')).toBeFocused();
 });
 test(`${editor.name}: collection keyboard commands and last-item protection`, async ({page}) => {
  await open(page,editor);
  {
   await page.getByRole('tab', {name:'Settings',exact:true}).click();
   await expect(page.getByRole('combobox',{name:'Current page',exact:true})).toHaveCount(0);
   await expect(page.getByRole('toolbar',{name:'Page actions',exact:true})).toHaveCount(0);
   await page.getByRole('textbox',{name:'Page name',exact:true}).fill('Boundary focus');
   await expect(page.getByRole('textbox',{name:'Page name',exact:true})).toBeFocused();
   return;
  }
  let row = page.locator('[data-outline-collection]').first();
  await row.click(); await row.press('Alt+ArrowUp');
  const name = page.getByRole('textbox',{name:'Slide name',exact:true});
  await name.fill('Boundary focus'); await expect(name).toBeFocused();
  await row.click(); await row.press('F2');
  expect(await page.locator('.content-editor-inspector').evaluate(el=>el.contains(document.activeElement))).toBe(true);
  await row.click();
  const count = await page.locator('[data-outline-collection]').count();
  await row.press('Control+d');
  await expect(page.locator('[data-outline-collection]')).toHaveCount(count+1);
  row = page.locator('[data-outline-collection][aria-pressed=true]');
  await expect(row).toBeFocused(); await row.press('Alt+ArrowUp');
  await expect(row).toBeFocused(); await row.press('Delete');
  await expect(page.locator('[data-outline-collection]')).toHaveCount(count);
  if (count === 1) { await page.locator('[data-outline-collection]').press('Delete'); await expect(page.locator('[data-outline-collection]')).toHaveCount(1); }
 });
 test(`${editor.name}: preview protects history and Source`, async ({page}) => {
  await open(page,editor);
  {
   await page.getByRole('button',{name:'Templates',exact:true}).click();
   await page.getByRole('menuitem',{name:'Blank page',exact:true}).click();
  }
  const count = await page.locator('[data-outline-collection]').count();
  await page.getByRole('button',{name:'Preview',exact:true}).click();
  await expect(page.getByRole('button',{name:'Undo',exact:true})).toBeDisabled();
  await page.locator('.content-editor-shell').press('Control+z');
  await expect(page.locator('[data-outline-collection]')).toHaveCount(count);
  await page.getByRole('tab',{name:'Source',exact:true}).click();
  await expect(page.locator('.jsoneditor-mode-view')).toBeVisible();
  await page.getByRole('button',{name:'Back to editing',exact:true}).click();
  await expect(page.getByRole('tab',{name:'Canvas',exact:true})).toHaveAttribute('aria-selected','true');
 });
 test(`${editor.name}: canvas reselection reopens collapsed outline ancestors`, async ({page}) => {
  await open(page,editor);
  const body = page.locator('.content-authoring-canvas .card-body').first();
  const id = await body.getAttribute('data-block-id');
  await page.locator(`[data-outline-block="${id}"]`).click();
  await page.getByRole('button',{name:/^Collapse Card \d+$/}).first().click();
  await expect(page.locator(`[data-outline-block="${id}"]`)).toHaveCount(0);
  await body.click({position:{x:3,y:3}});
  await expect(page.locator(`[data-outline-block="${id}"]`)).toHaveAttribute('aria-pressed','true');
 });
}
for (const editor of editors) {
 test(`${editor.name}: rapid edits to different components have separate undo steps`, async ({page}) => {
  await page.clock.setFixedTime(new Date('2026-11-25T12:00:00Z'));
  await open(page,editor);
  const title = page.locator('.content-authoring-canvas .card-title').first();
  const text = page.locator('.content-authoring-canvas .card-text').first();
  const original = await text.innerText();
  await title.click();
  await page.locator('.content-inline-editor [contenteditable=true]').fill('Changed title');
  await page.getByRole('button',{name:'Done editing',exact:true}).click();
  await text.click();
  await page.locator('.content-inline-editor [contenteditable=true]').fill('Changed description');
  await page.getByRole('button',{name:'Done editing',exact:true}).click();
  await page.getByRole('button',{name:'Undo',exact:true}).click();
  await expect(title).toHaveText('Changed title');
  await expect(text).toHaveText(original);
 });
}

for (const editor of editors) {
 test(`${editor.name}: compound content paints and native dropdown state stays accurate at every Bootstrap size`, async ({page}) => {
  test.setTimeout(90000);
  await open(page,editor);
  const breakId = '00000000-0000-4000-8000-000000044444';
  await appendFixture(page,[...compoundFamilies.flatMap(family => [...family.blocks]),{type:'Text',props:{id:breakId,element:'span',format:'html',text:'<br>'}}],true);
  await expect(page.locator(`.content-authoring-canvas [data-block-id="${breakId}"] br`)).toHaveCount(1);
  await expect(page.locator(`.content-authoring-canvas [data-block-id="${breakId}"] .content-empty-text`)).toHaveCount(0);
  const canvas = page.locator('.content-authoring-canvas');
  const dropdowns = compoundFamilies.filter(family => family.type.startsWith('Dropdown'));
  for (const pixels of [375,576,768,992,1200,1400]) {
   await selectCanvasWidth(page,pixels);
   await expect(canvas.locator('[data-block-id="00000000-0000-4000-8000-000000055559"]')).toHaveCSS('font-size','48px');
   await expect(canvas.locator('[data-block-id="00000000-0000-4000-8000-000000055559"]')).toHaveCSS('padding','32px 0px');
   for (const family of dropdowns) {
    const menu = canvas.locator(`[data-block-id="${family.blocks[0].props.id}"]`);
    const toggle = menu.locator('.dropdown-toggle');
    await expect(toggle).toHaveAttribute('aria-expanded','false');
    const documentUrl = page.url();
    await toggle.click();
    expect(page.url()).toBe(documentUrl);
    await expect(toggle).toHaveAttribute('aria-expanded','true');
    await expect(menu.locator('.dropdown-menu')).toBeVisible();
    await expect(menu.locator('.dropdown-menu')).toHaveCSS('opacity','1');
    await toggle.press('Space');
    await expect(toggle).toHaveAttribute('aria-expanded','false');
    await expect(menu.locator('.dropdown-menu')).toBeHidden();
   }
   const tabsId = compoundFamilies.find(family=>family.type==='Tabs')?.blocks[0].props.id;
   const tabs = canvas.locator(`[data-block-id="${tabsId}"]`);
   await tabs.getByRole('tab').nth(1).click();
   await expect(tabs.locator('.tab-pane.active')).toContainText('Tabs body 2');
   await expect(tabs.locator('.tab-pane:not(.active)')).toBeHidden();
   await tabs.getByRole('tab').nth(0).click();
   const accordionId = compoundFamilies.find(family=>family.type==='Accordion')?.blocks[0].props.id;
   const accordion = canvas.locator(`[data-block-id="${accordionId}"]`);
   const header = accordion.locator('.accordion-button').nth(1);
   await header.click();
   await expect(header).toHaveAttribute('aria-expanded','true');
   await expect(accordion.locator('.accordion-collapse.show')).toHaveCount(1);
   await header.click();
   await expect(header).toHaveAttribute('aria-expanded','false');
   const invisiblePaint = await canvas.evaluate((root,ids) => {
    return ids.flatMap(id => {
     const node = root.querySelector(`[data-block-id="${id}"]`);
     if (!node || !node.getClientRects().length) return [];
     // Inactive tab content is deliberately mounted with zero opacity during its transition.
     if (node.closest('.tab-pane:not(.active), .collapse:not(.show), .dropdown-menu:not(.show)')) return [];
     for (let current:Element|null=node;current && current!==root;current=current.parentElement) {
      if (getComputedStyle(current).opacity==='0') return [id];
     }
     return [];
    });
   },compoundFamilies.flatMap(family=>family.blocks.map(block=>block.props.id)));
   expect(invisiblePaint).toEqual([]);
  }
  await canvas.getByRole('button',{name:'Audit popover',exact:true}).click();
  await expect(page.getByRole('tooltip',{name:'Audit title Audit details',exact:true})).toBeVisible();
  await canvas.getByRole('button',{name:'Audit popover',exact:true}).click();
  await expect(page.getByRole('tooltip',{name:'Audit title Audit details',exact:true})).toBeHidden();
  await canvas.getByRole('button',{name:'Audit tooltip',exact:true}).focus();
  await expect(page.getByRole('tooltip',{name:'Audit hint',exact:true})).toBeVisible();
  const ordinaryFamily = compoundFamilies.find(family=>family.type === 'Dropdown');
  if (!ordinaryFamily) throw new Error('Missing dropdown fixture');
  const ordinary = ordinaryFamily.blocks[0].props.id;
  const item = ordinaryFamily.blocks[1].props.id;
  await page.locator(`.content-outline [data-outline-block="${item}"]`).click();
  const selectedMenu = canvas.locator(`[data-block-id="${ordinary}"]`);
  await expect(selectedMenu.locator('.dropdown-toggle')).toHaveAttribute('aria-expanded','true');
  await expect(selectedMenu.locator('.dropdown-menu')).toBeVisible();
  await selectedMenu.locator('.dropdown-toggle').click();
  await expect(selectedMenu.locator('.dropdown-toggle')).toHaveAttribute('aria-expanded','false');
 });
}
