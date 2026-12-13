import { expect } from '@playwright/test';
import { pickerButton } from '../support/component-picker.js';
import { test } from '../support/test.js';

for (const [editor, url] of [['content', 'http://127.0.0.1:4286']] as const) {
    test(`${editor}: shared row presets preserve ownership and undo atomically`, async ({ page }, testInfo) => {
        await page.goto(url);
        const saveStatus = page.getByText(/^(?:Unsaved changes|No unsaved changes|Saving draft…|Saving… You can keep editing\.|Saved locally in this browser|Saved at .*)$/);
        await expect(saveStatus).toHaveCount(0);
        const add = page.getByRole('button', { name: 'Add element', exact: true });
        await add.click();
        await (await pickerButton(page, 'Row')).click();
        const row = page.locator('.content-authoring-canvas :is(.lesson-layout-row,.lesson-responsive-row)[data-block-id]').last();
        const rowId = await row.getAttribute('data-block-id');
        if (!rowId) throw new Error('Missing row identity');
        const outline = page.locator(`[data-outline-block="${rowId}"]`);
        await expect(page.getByRole('combobox', { name: 'Column layout', exact: true })).toBeDisabled();
        for (let index = 0; index < 2; index++) {
            await add.click();
            await (await pickerButton(page, 'Column')).click();
        }
        const columns = row.locator('.lesson-layout-column[data-block-id]');
        await expect(columns).toHaveCount(2);
        await page.getByRole('combobox', { name: 'Mobile layout', exact: true }).selectOption('keep');
        await expect(page.getByLabel('Mobile width (out of 12)', { exact: true })).toHaveValue('6');
        await outline.click();
        await page.getByRole('combobox', { name: 'Column layout', exact: true }).selectOption('1');
        await expect(columns.nth(0)).toHaveAttribute('style', /--lesson-column-width-md: 66\.666/);
        await expect(columns.nth(1)).toHaveAttribute('style', /--lesson-column-width-md: 33\.333/);
        await page.getByRole('button', { name: 'Undo', exact: true }).click();
        for (const column of await columns.all()) await expect(column).toHaveAttribute('style', /--lesson-column-width-md: 50%/);
        await outline.click();
        await page.getByRole('button', { name: 'Stack columns on mobile', exact: true }).click();
        for (const column of await columns.all()) await expect(column).toHaveAttribute('style', /--lesson-column-width-xs: 100%/);
        await expect(saveStatus).toHaveCount(0);
        
        await page.screenshot({ path: testInfo.outputPath(`${editor}-layout-presets.jpg`), fullPage: false });
    });
}
