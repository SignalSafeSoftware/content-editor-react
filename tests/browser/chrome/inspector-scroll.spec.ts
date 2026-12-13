import { expect } from '@playwright/test';
import { expectUnclipped, overlayEditors, prepareOverlays } from '../support/overlay-browser.js';
import { EDITOR_THEMES } from "../../../src/appearance/editorThemes";
import { selectCanvasChoice } from '../support/canvas-menu.js';
import { test } from '../support/test.js';

for (const editor of overlayEditors) for (const theme of EDITOR_THEMES) {
    test(`${editor.name}: ${theme} Properties scrollbars stay inside panel bodies`, async ({ page }, info) => {
        await prepareOverlays(page, editor, theme);
        await selectCanvasChoice(page, 'Theme', 'Sandstone');
        await page.locator('[data-outline-block][title="Popover"]').first().locator('.content-outline-selector').click();
        const inspector = page.locator('.content-editor-inspector');
        const panel = inspector.locator('.editor-panel').last();
        const body = panel.locator(':scope > .editor-panel-content');
        const header = panel.locator(':scope > summary');
        await expect(inspector).toHaveCSS('overflow-y', 'hidden');
        await expect(body).toHaveCSS('overflow-y', 'scroll');
        await expect.poll(() => body.evaluate(element => element.scrollHeight > element.clientHeight)).toBe(true);
        await expect.poll(() => body.evaluate(element => getComputedStyle(element, '::-webkit-scrollbar').width)).toBe('14px');
        // Native thumb/track colors must remain visible even with mixed site/canvas themes.
        for (const scrollport of [body, page.locator('.editor-panel-content:has(.editor-tree-list)').first(), page.locator('.editor-canvas-scroll')]) {
            const colors = await scrollport.evaluate(element => ({
                thumb: getComputedStyle(element, '::-webkit-scrollbar-thumb').backgroundColor,
                track: getComputedStyle(element, '::-webkit-scrollbar-track').backgroundColor,
            }));
            expect(['rgb(108, 117, 125)', 'rgb(73, 80, 87)']).toContain(colors.thumb);
            expect(colors.track).toBe('rgb(248, 249, 250)');
        }
        await expectUnclipped(panel);
        const before = await header.boundingBox();
        const bounds = await body.boundingBox();
        const outer = await panel.boundingBox();
        if (!before || !bounds || !outer) throw new Error('Missing inspector panel geometry');
        const borderRight = await panel.evaluate(element => parseFloat(getComputedStyle(element).borderRightWidth));
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(outer.x + outer.width - borderRight);
        expect(bounds.y).toBeGreaterThanOrEqual(before.y + before.height - 1);
        await page.mouse.move(bounds.x + bounds.width - 7, bounds.y + bounds.height / 2);
        await page.mouse.wheel(0, 500);
        await expect.poll(() => body.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
        expect(await inspector.evaluate(element => element.scrollTop)).toBe(0);
        expect(await header.boundingBox()).toEqual(before);
        await expectUnclipped(header);
        const screenshot = info.outputPath('properties-scroll.png');
        await page.screenshot({ path: screenshot });
        await info.attach('inside-properties-scrollbar', { path: screenshot, contentType: 'image/png' });
    });
}
