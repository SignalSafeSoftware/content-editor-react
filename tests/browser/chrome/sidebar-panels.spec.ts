import { expect } from '@playwright/test';
import { overlayEditors, overlayWidths, prepareOverlays } from '../support/overlay-browser.js';
import { selectCanvasWidth } from '../support/canvas-width.js';
import { openPanelsMenu } from '../support/panels-menu.js';
import { test } from '../support/test.js';

for (const editor of overlayEditors) for (const width of overlayWidths) test(`${editor.name}: ${width}px sidebars collapse independently without losing content or keyboard focus`, async ({page}, info) => {
    await prepareOverlays(page, editor, 'Sandstone');
    const toolbar = page.getByRole('toolbar', {name: 'Content actions', exact: true});
    const panels = toolbar.getByRole('button', {name: 'Layout', exact: true});
    await expect(toolbar.getByRole('button', {name:'Panels',exact:true})).toHaveCount(0);
    await expect(panels).toBeVisible();
    {
        await expect(page.getByRole('heading', {name: 'Content Editor', exact: true, level: 2})).toBeVisible();
        await expect(toolbar.getByRole('button', {name: 'Reset page', exact: true})).toHaveCount(0);
    }
    async function panelAction(name: string, key?: string) {
        // Reflow can place an authored tooltip under the stationary pointer.
        // Leave the canvas naturally before deliberately navigating the global menu.
        await page.mouse.move(0,0);
        await openPanelsMenu(page);
        const item = page.getByRole('menuitemcheckbox', {name, exact: true});
        const wasChecked = await item.getAttribute('aria-checked');
        expect(['true', 'false']).toContain(wasChecked);
        if (key) await item.press(key); else await item.click();
        if (key) await expect(page.getByRole('menuitem',{name:'Panels',exact:true})).toBeFocused();
        // Reflow can place an authored tooltip under the stationary pointer.
        // Leave the canvas naturally before deliberately navigating the global menu.
        await page.mouse.move(0,0);
        await openPanelsMenu(page);
        const updated = page.getByRole('menuitemcheckbox', {name, exact: true});
        await expect(updated).toHaveAttribute('aria-checked', wasChecked === 'true' ? 'false' : 'true');
        await expect(updated.locator('.editor-menu-check svg')).toHaveCount(wasChecked === 'true' ? 0 : 1);
        await page.keyboard.press('Escape');
        await expect(page.getByRole('menuitem',{name:'Panels',exact:true})).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(panels).toBeFocused();
    }
    await expect(page.locator('.content-editor-columns > .editor-sidebar-controls')).toHaveCount(0);
    const left = page.getByRole('navigation', {name: 'Elements tree', exact: true}).or(page.getByRole('complementary', {name: 'Slides tree', exact: true}));
    const right = page.locator('.content-editor-inspector');
    const canvas = page.locator('.content-authoring-canvas');
    const count = await canvas.locator('[data-block-id]').count();
    
        await selectCanvasWidth(page, width);
        const before = await page.locator('.editor-canvas-viewport').boundingBox();
        await panelAction('Left sidebar', 'Enter');
        await expect(left).toBeHidden();
        await expect(right).toBeVisible();
        await expect(panels).toBeFocused();
        await panelAction('Right sidebar', 'Space');
        await expect(right).toBeHidden();
        const expanded = await page.locator('.editor-canvas-viewport').boundingBox();
        expect(expanded?.width).toBeGreaterThan(before?.width ?? Infinity);
        await expect(canvas.locator('[data-block-id]')).toHaveCount(count);
        if (width === 1400) await page.screenshot({path: info.outputPath(`${editor.name}-sidebars-collapsed.png`)});
        await panelAction('Left sidebar');
        await expect(left).toBeVisible();
        await expect(right).toBeHidden();
        await panelAction('Right sidebar');
        await expect(right).toBeVisible();
        await expect(canvas.locator('[data-block-id]')).toHaveCount(count);
    
    await page.screenshot({path: info.outputPath(`${editor.name}-sidebars-expanded.png`)});
    await page.mouse.move(0,0);
    await openPanelsMenu(page);
    await expect(page.getByRole('menu', {name: 'Panels', exact: true})).toBeVisible();
    await page.screenshot({path: info.outputPath(`${editor.name}-panels-menu.png`)});
    await panels.press('Escape');
    await expect(page.getByRole('menu', {name: 'Panels', exact: true})).toBeHidden();
    await expect(panels).toBeFocused();
});
