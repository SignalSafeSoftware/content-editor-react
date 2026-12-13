import { expect } from '@playwright/test';
import { selectCanvasChoice } from '../support/canvas-menu.js';
import { pickerButton } from '../support/component-picker.js';
import { appendFixture } from '../support/editor-fixtures.js';
import { test } from '../support/test.js';
for (const [editor,url] of [['content','http://127.0.0.1:4286']] as const) test(`${editor}: editable spinners and Layout grid share properties and nesting`,async({page}, testInfo)=>{
 await page.goto(url);
 await appendFixture(page, [], true);
 const add=page.getByRole('button',{name:'Add element',exact:true});
 await add.click();
 const dialog=page.getByRole('dialog',{name:'Add element',exact:true});
 await dialog.getByRole('tab',{name:'Layout',exact:true}).click();
 await expect(dialog.getByRole('region',{name:'Grid',exact:true})).toBeVisible();
 await expect(dialog.getByRole('button',{name:'Column',exact:true})).toBeDisabled();
 
 await (await pickerButton(page,'Row')).click();
 const row=page.locator('.content-authoring-canvas :is(.lesson-layout-row,.lesson-responsive-row)[data-block-id]').last();
 const rowSurface=row;
 await expect(row).toBeVisible();
 await page.getByLabel('Horizontal distribution',{exact:true}).selectOption('center');
 await expect(rowSurface).toHaveClass(/justify-content-center/);
 await add.click(); await (await pickerButton(page,'Column')).click();
 const column=row.locator('.lesson-layout-column[data-block-id]').last();
 await expect(column).toBeVisible();
 const width=page.getByLabel('Desktop width (out of 12)',{exact:true});
 await width.fill('8'); await width.blur();
 await expect(width).toHaveValue('8');
 await expect(column).toHaveAttribute('style',/--lesson-column-width-md: 66\.666/);
 await expect(page.getByLabel('Column sizing (xxl)',{exact:true})).toBeVisible();
 await add.click(); await (await pickerButton(page,'Spinner')).click();
 const spinner=column.locator('.spinner-border').last();await expect(spinner).toBeVisible();
 await page.getByLabel('Animation',{exact:true}).selectOption('grow');
 await page.getByLabel('Size',{exact:true}).selectOption('sm');
 await page.getByLabel('Variant',{exact:true}).selectOption('success');
 await page.getByLabel('Loading text',{exact:true}).fill('Saving changes');
 await page.getByLabel('Loading text',{exact:true}).blur();
 const saved=column.locator('.spinner-grow.spinner-grow-sm.text-success');
 await expect(saved).toHaveText('Saving changes');
 // Source uses the same document validator that backs save/import.
 await page.getByRole('tab',{name:'Source',exact:true}).click();
 await expect(page.getByRole('tabpanel',{name:'Source',exact:true})).toBeVisible();
 await page.getByRole('tab',{name:'Canvas',exact:true}).click();
 await expect(saved).toBeVisible();
 for(const label of ['xs (<576px)','sm (576px)','md (768px)','lg (992px)','xl (1200px)','xxl (1400px)']){
  await selectCanvasChoice(page, 'Width', label);
  await expect(saved).toBeVisible();
  await expect(column).toBeVisible();
 }
 await page.screenshot({path:testInfo.outputPath(`${editor}-spinner-grid.jpg`),fullPage:false});
});
