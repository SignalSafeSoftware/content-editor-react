import { expect, type Page } from '@playwright/test';
import { test } from '../support/test.js';
const editors = [{ name: 'content', url: 'http://127.0.0.1:4286' }] as const;
const sizes = [{ name: 'desktop', width: 1600, height: 1000 }, { name: 'tablet', width: 900, height: 1000 }, { name: 'mobile', width: 390, height: 844 }] as const;
const states = ['normal', 'selected', 'empty', 'preview', 'source'] as const;
async function open(page: Page, editor: typeof editors[number]) {
 await page.goto(editor.url);
 await expect(page.getByRole('tab', { name: 'Canvas', exact: true })).toBeVisible();
 await page.evaluate(() => document.fonts.ready);
 await expect(page.getByText('Saving draft…', { exact: true })).toHaveCount(0);
}
for (const size of sizes) {
 test(`single content page scrolls beneath its fixed toolbar at ${size.name}`, async ({ page }, info) => {
  await page.setViewportSize(size); await open(page, editors[0]);
  await expect(page.getByRole('navigation', { name: 'Component examples', exact: true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Toasts', exact: true })).toHaveCount(1);
  const scroller = page.locator('.example-canvas .preview-scroll');
  const toolbar = page.locator('.editor-page-statusbar .editor-selection-toolbar');
  expect(await page.locator('.editor-panel-content:has(.editor-tree-list)').evaluate(el => getComputedStyle(el, '::-webkit-scrollbar').width)).toBe('14px');
  expect(await page.locator('.editor-panel-content:has(.editor-tree-list)').evaluate(el => getComputedStyle(el, '::-webkit-scrollbar-thumb').borderRadius)).toBe('7px');
  const before = await toolbar.boundingBox();
  expect(await scroller.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);
  await scroller.evaluate(el => { el.scrollTop = el.scrollHeight; });
  expect(await scroller.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  const after = await toolbar.boundingBox();
  expect(after?.y).toBe(before?.y);
  await expect(toolbar).toBeVisible();
  await info.attach(`content-${size.name}-scrolled`, { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });
 });
 test(`canvas stays above stacked properties when the document scrolls at ${size.name}`, async ({ page }) => {
  await page.setViewportSize(size); await open(page, editors[0]);
  const canvas = page.locator('.example-canvas');
  const inspector = page.getByRole('complementary', { name: 'Component inspector' });
  await inspector.scrollIntoViewIfNeeded();
  const canvasBounds = await canvas.boundingBox();
  const inspectorBounds = await inspector.boundingBox();
  if (!canvasBounds || !inspectorBounds) throw new Error('Missing editor bounds');
  if (inspectorBounds.x < canvasBounds.x + canvasBounds.width) {
   expect(canvasBounds.y + canvasBounds.height).toBeLessThanOrEqual(inspectorBounds.y);
  }
  expect(await canvas.evaluate(el => getComputedStyle(el).position)).not.toBe('sticky');
 });
 for (const editor of editors) for (const state of states) {
  test(`${editor.name} ${size.name} ${state}`, async ({ page }, info) => {
   await page.setViewportSize(size); await open(page, editor);
   if (state === 'selected') { await page.locator('.content-outline [data-outline-block]').first().click(); await expect(page.getByRole('button', { name: 'Duplicate component', exact: true })).toBeEnabled(); }
   if (state === 'empty') {
    {
     await page.getByRole('button', {name:'Templates', exact:true}).click();
     await page.getByRole('menuitem', {name:'Blank page', exact:true}).click();
     await page.getByRole('tab', {name:'Canvas', exact:true}).click();
    }
   }
   if (state === 'preview') await page.getByRole('button', { name: 'Preview', exact: true }).click();
   if (state === 'source') await page.getByRole('tab', { name: 'Source', exact: true }).click();
   await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
   if (state === 'source') {
    const panel = page.getByRole('tabpanel', { name: 'Source', exact: true });
    await expect(panel.locator('.jsoneditor')).toBeVisible();
    const inset = await panel.evaluate(el => {
     const node = el.querySelector('.jsoneditor'); if (!node) throw new Error('Missing JSON editor');
     const p = el.getBoundingClientRect(), e = node.getBoundingClientRect();
     return { x: Math.abs(e.x - p.x - el.clientLeft), y: Math.abs(e.y - p.y - el.clientTop) };
    });
    expect(inset.x).toBeLessThanOrEqual(1); expect(inset.y).toBeLessThanOrEqual(1);
    await expect(page.getByRole('button', { name: 'Edit JSON', exact: true })).toHaveCount(0);
    await expect(page.getByRole('combobox', { name: 'Language', exact: true })).toHaveCount(0);
   } else {
    const canvas = page.locator('.content-authoring-canvas'); await expect(canvas).toBeVisible();
    if (state === 'empty') {
     await expect(canvas.locator('[data-block-id]')).toHaveCount(0);
     const placeholder = canvas.locator('.content-empty-component');
     await expect(placeholder).toBeVisible();
    } else {
     const block = state === 'selected' ? canvas.locator('[data-block-id][data-selected=true]').first() : canvas.locator('[data-block-id]').first();
     await expect(block).toBeVisible();
     const outline = await block.evaluate(el => ({ style: getComputedStyle(el).outlineStyle, width: getComputedStyle(el).outlineWidth }));
     if (state === 'preview') expect(outline.style).not.toBe('dashed');
     else if (state === 'selected') { expect(outline.style).toBe('solid'); expect(outline.width).toBe('2px'); }
     else expect(outline.style).toBe('none');
    }
   }
   await expect(page.getByText('Saved locally in this browser', { exact: true })).toHaveCount(0);
   await info.attach(`${editor.name}-${size.name}-${state}`, { body: await page.screenshot({ fullPage: true, animations: 'disabled' }), contentType: 'image/png' });
  });
 }
}

for (const editor of editors) {
 test(`${editor.name} outline selection reveals its canvas component without moving focus`, async ({page}) => {
  await page.setViewportSize({width:1600,height:1000}); await open(page, editor);
  const canvas = page.locator('.content-authoring-canvas');
  const target = canvas.locator('[data-block-id]').last();
  const id = await target.getAttribute('data-block-id');
  if (!id) throw new Error('Missing target component ID');
  await target.evaluate(el => { el.style.marginTop = '1600px'; });
  const scroller = page.locator('.preview-scroll');
  await scroller.evaluate(el => { el.scrollTop = 0; });
  const row = page.locator(`[data-outline-block="${id}"]`);
  await row.click();
  await expect(row).toBeFocused();
  await expect.poll(async () => {
   const a = await target.boundingBox(), b = await scroller.boundingBox();
   return Boolean(a && b && a.y >= b.y - 1 && a.y + Math.min(a.height,b.height) <= b.y + b.height + 1);
  }).toBe(true);
  await scroller.evaluate(el => { el.scrollTop = 0; });
  await row.click();
  await expect.poll(() => scroller.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  const panel = page.locator('.editor-panel-content:has(.editor-tree-list)');
  await panel.evaluate(el => { el.scrollTop = 0; });
  await target.click();
  await expect.poll(async () => {
   const a = await row.boundingBox(), b = await panel.boundingBox();
   return Boolean(a && b && a.y >= b.y - 1 && a.y + a.height <= b.y + b.height + 1);
  }).toBe(true);
 });
}
