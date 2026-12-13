import { expect } from '@playwright/test';
import { overlayEditors, prepareOverlays } from '../support/overlay-browser.js';
import { selectCanvasWidth } from '../support/canvas-width.js';
import { pickerButton } from '../support/component-picker.js';
import { test } from '../support/test.js';

for (const editor of overlayEditors) test(`${editor.name}: current picker inserts editable images inside responsive rows and columns`, async ({page}) => {
    await page.route('**/images/editor-test.svg', route => route.fulfill({contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10" fill="black"/></svg>'}));
    await prepareOverlays(page, editor, 'Sandstone');
    async function add(name: string) {
        await page.getByRole('button', {name: 'Add element', exact: true}).click();
        await (await pickerButton(page, name)).click();
        const id = await page.locator('[data-outline-block][aria-pressed="true"]').getAttribute('data-outline-block');
        if (!id) throw new Error(`Missing selected ${name}`);
        return id;
    }
    const rowId = await add('Row');
    const columnId = await add('Column');
    await page.getByRole('spinbutton', {name: 'Desktop width (out of 12)', exact: true}).fill('8');
    await add('Image');
    const url = page.getByRole('textbox', {name: 'Image URL', exact: true});
    await url.fill('/images/editor-test.svg'); await url.press('Tab');
    const alt = page.getByRole('textbox', {name: /Alt text/});
    await alt.fill('Editor image'); await alt.press('Tab');
    const caption = page.getByRole('textbox', {name: 'Caption', exact: true});
    await caption.fill('Editable caption'); await caption.press('Tab');
    await selectCanvasWidth(page, 992);
    const row = page.locator(`.content-authoring-canvas [data-block-id="${rowId}"]`);
    const column = row.locator(`[data-block-id="${columnId}"]`);
    await expect(column.getByRole('img', {name: 'Editor image', exact: true})).toHaveAttribute('src', '/images/editor-test.svg');
    await expect(column.getByText('Editable caption', {exact: true})).toBeVisible();
    const bounds = await column.boundingBox(), parent = await row.boundingBox();
    if (!bounds || !parent) throw new Error('Missing grid bounds');
    expect(bounds.width / parent.width).toBeCloseTo(8 / 12, 2);
    await page.getByRole('button', {name: 'Duplicate component', exact: true}).click();
    await expect(column.getByRole('img', {name: 'Editor image', exact: true})).toHaveCount(2);
});
