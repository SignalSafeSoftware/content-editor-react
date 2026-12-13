import { expect } from '@playwright/test';
import { overlayEditors, overlayWidths, prepareOverlays } from '../support/overlay-browser.js';
import { selectCanvasWidth } from '../support/canvas-width.js';
import { test } from '../support/test.js';

for (const editor of overlayEditors) test(`${editor.name}: dropdown items select their outline row at every canvas width`, async ({page}) => {
    test.setTimeout(60000);
    await prepareOverlays(page, editor, 'Sandstone');
    for (const width of overlayWidths) {
        await selectCanvasWidth(page, width);
        const toggle = page.locator('button.dropdown-toggle[aria-label="Overlay dropdown"]');
        // Returning to Canvas can reveal the selected item by reopening its parent menu.
        if (await toggle.getAttribute('aria-expanded') !== 'true') await toggle.click();
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        const item = page.locator('.content-authoring-canvas .dropdown-item').filter({hasText:'First item'});
        await expect(item).toBeVisible();
        await item.focus();
        await expect(item).toBeFocused();
        await item.press('ArrowDown');
        await expect(page.locator('.content-authoring-canvas .dropdown-item').filter({hasText:'Second item'})).toBeFocused();
        const id = await item.getAttribute('data-block-id');
        expect(id).toBeTruthy();
        await item.click();
        const selected = page.locator(`[data-outline-block="${id}"][aria-pressed=true]`);
        await expect(selected).toBeVisible();
        expect(await selected.evaluate(element => {
            const port = element.closest('.editor-tree-list');
            if (!port) throw new Error('Missing outline scrollport');
            const row = element.getBoundingClientRect(), bounds = port.getBoundingClientRect();
            return row.top >= bounds.top - 1 && row.bottom <= bounds.bottom + 1;
        })).toBe(true);
        await toggle.press('Escape');
    }
});
