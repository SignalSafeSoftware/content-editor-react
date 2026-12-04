import { appendFixture } from './editor-fixtures.js';
import { expectCanvasChoices, selectCanvasChoice } from './canvas-menu.js';
import { selectSiteChoice, expectSiteChoice } from './site-menu.js';
import { expect, type Page } from '@playwright/test';
import { test } from './visual-test.js';
for(const [editor,url] of [['content','http://127.0.0.1:4286']] as const) test(`${editor}: canvas preferences survive reopening independently of site theme`,async({page,context})=>{
 const width=1200;
 const label='xl (1200px)';
 await page.goto(url);
 await appendFixture(page, [], true);
 await selectSiteChoice(page, 'Minty');
 await expect(page.locator('style[data-site-theme]')).toHaveAttribute('data-site-theme','Minty');
 await selectCanvasChoice(page, 'Theme', 'Darkly');
 await selectCanvasChoice(page, 'Variant', 'Dark');
 await selectCanvasChoice(page, 'Width', label);
 async function restored(tab:Page) {
  await expectCanvasChoices(tab, { Theme: 'Darkly', Variant: 'Dark', Width: label });
  await expect(tab.locator('.content-authoring-canvas')).toHaveAttribute('data-canvas-theme','Darkly');
  await expect(tab.locator('html')).toHaveAttribute('data-bs-theme','light');
  await expect(tab.locator('.content-authoring-canvas')).toHaveCSS('width',`${width}px`);
 }
 await page.reload();await restored(page);
 await expectSiteChoice(page, 'Minty');
 const reopened=await context.newPage();await reopened.goto(url);await restored(reopened);
 await selectSiteChoice(reopened, 'Flatly');
 await reopened.reload();await restored(reopened);
 await reopened.getByRole('button',{name:'Preview',exact:true}).click();await restored(reopened);
 await reopened.close();
});
