import { expect } from '@playwright/test';
import { expectAtAnchor, expectHelpKeyboard, expectUnclipped, overlayEditors, overlayWidths, oversizedPopoverId, prepareOverlays, resizeOpen, scrollAway } from '../support/overlay-browser.js';
import { EDITOR_THEMES } from "../../../src/appearance/editorThemes";
import { selectCanvasWidth } from '../support/canvas-width.js';
import { test } from '../support/test.js';

for (const editor of overlayEditors) for (const theme of EDITOR_THEMES) for (const width of overlayWidths) {
    test(`${editor.name}: ${theme} ${width} overlays scroll, resize and keep keyboard focus`, async ({ page }, info) => {
        test.setTimeout(90000);
        await prepareOverlays(page, editor, theme);
        await selectCanvasWidth(page, width);
        const canvas = page.locator('.content-authoring-canvas');
        const viewport = page.getByRole('button', { name: 'Layout', exact: true });
        const menu = canvas.locator('.dropdown-menu.show');
        const toggle = canvas.locator('.dropdown-toggle');
        await toggle.press('ArrowDown');
        await expect(menu).toBeVisible();
        await toggle.press('ArrowDown');
        await expect(menu.getByText('First item', { exact: true })).toBeFocused();
        await expectUnclipped(menu);
        await resizeOpen(page, menu);
        await menu.getByText('First item', { exact: true }).press('ArrowDown');
        await expect(menu.getByText('Second item', { exact: true })).toBeFocused();
        await menu.getByText('Second item', { exact: true }).press('Escape');
        await expect(menu).toHaveCount(0);
        await expect(toggle).toBeFocused();

        for (const placement of ['start', 'top', 'bottom', 'end']) {
            const popover = page.locator('.popover');
            const trigger = canvas.getByRole('button', { name: `Popover ${placement}`, exact: true });
            await trigger.click();
            await trigger.scrollIntoViewIfNeeded();
            await expectUnclipped(popover);
            await expect(popover.locator('xpath=..')).toHaveAttribute('data-canvas-theme', theme);
            if (placement === 'end') {
                await resizeOpen(page, popover, trigger);
                await selectCanvasWidth(page, width === 1400 ? 375 : 1400);
                await expect(popover).toHaveCount(0);
                await trigger.click();
                await trigger.scrollIntoViewIfNeeded();
                await expectAtAnchor(popover, trigger);
                await selectCanvasWidth(page, width);
                await expect(popover).toHaveCount(0);
                await trigger.click();
                await trigger.scrollIntoViewIfNeeded();
                await expectUnclipped(popover);
                await scrollAway(page, trigger, popover);
                await trigger.scrollIntoViewIfNeeded();
                await expectUnclipped(popover);
            }
            await trigger.press('Escape');
            await expect(popover).toHaveCount(0);
            await expect(trigger).toBeFocused();

            const tooltipTrigger = canvas.getByRole('button', { name: `Tooltip ${placement}`, exact: true });
            await page.mouse.move(10, 10);
            await viewport.focus();
            await tooltipTrigger.focus();
            const tooltip = page.locator('.tooltip');
            await expectUnclipped(tooltip);
            if (placement === 'end') {
                await resizeOpen(page, tooltip, tooltipTrigger);
                await scrollAway(page, tooltipTrigger, tooltip);
                await tooltipTrigger.scrollIntoViewIfNeeded();
                await tooltipTrigger.blur();
                await tooltipTrigger.focus();
                await expectUnclipped(tooltip);
            }
            await page.mouse.move(10, 10);
            await viewport.focus();
            await expect(tooltip).toHaveCount(0);
        }
        const wide = canvas.locator(`[data-block-id="${oversizedPopoverId}"]`);
        await wide.click();
        await expectUnclipped(page.locator('.popover'));
        await wide.press('Escape');
        await expect(page.locator('.popover')).toHaveCount(0);
        await expectHelpKeyboard(page);

        await page.getByRole('button', { name: 'Preview', exact: true }).click();
        const preview = page.getByRole('dialog', { name: 'Preview overlay dialog', exact: true });
        await expectUnclipped(preview.locator('.modal-content'));
        await resizeOpen(page, preview.locator('.modal-content'));
        await preview.press('Escape');
        await expect(preview).toHaveCount(0);
        await page.getByRole('button', { name: 'Back to editing', exact: true }).click();
        if (width === 375 || width === 1400) await info.attach('overlay-state', { body: await page.screenshot(), contentType: 'image/png' });
    });
}
