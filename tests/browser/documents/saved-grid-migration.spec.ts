import { expect } from '@playwright/test';
import { selectCanvasWidth } from '../support/canvas-width.js';
import { test } from '../support/test.js';
const blocks = [
    { type: 'Group', props: { id: 'saved-row', cssClasses: 'row gx-2', element: 'div' } },
    { type: 'Group', props: { id: 'saved-col', parentId: 'saved-row', cssClasses: 'col-sm-6 col-lg-4', element: 'div' } },
    { type: 'Group', props: { id: 'saved-wrapper', parentId: 'saved-col', cssClasses: 'ordinary-wrapper', element: 'div' } },
    { type: 'Text', props: { id: 'saved-text', parentId: 'saved-wrapper', text: 'My <strong>saved edits</strong>', format: 'html', element: 'p' } },
];
test('saved pages upgrade on reopening and autosave without losing content or selection', async ({ page }) => {
    await page.addInitScript(({ blocks }) => {
        const scope = encodeURIComponent(new URL('../showcase', document.baseURI).pathname);
        const key = `signalsafe.content-editor.v1:${scope}:draft:sandstone-reference-v3`;
        if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ version: 1, savedAt: '2026-11-26T12:00:00.000Z', document: { version: 1, pages: [{ id: 'mine', title: 'My saved page', width: 'fluid', padding: 3, background: 'transparent', blocks }] }, selection: { activePageId: 'mine', selectedId: 'saved-col' } }));
    }, { blocks });
    await page.goto('http://127.0.0.1:4286');
    await expect(page.locator('[data-outline-block="saved-row"] .content-outline-selector')).toHaveText('Row');
    await expect(page.locator('[data-outline-block="saved-col"] .content-outline-selector')).toHaveText('Column');
    await expect(page.locator('[data-outline-block="saved-wrapper"] .content-outline-selector')).toHaveText('Group');
    await expect(page.locator('.content-authoring-canvas')).toContainText('My saved edits');
    await expect.poll(() => page.evaluate(() => {
        const key = Object.keys(localStorage).find(key => key.includes(':draft:sandstone-reference-v3'));
        return key ? localStorage.getItem(key)?.includes('"type":"Column"') : false;
    })).toBe(true);
    await page.reload();
    await expect(page.getByRole('spinbutton', { name: 'Large width (out of 12)', exact: true })).toHaveValue('4');
    await selectCanvasWidth(page, 992);
    await expect.poll(() => page.locator('.lesson-layout-column').first().evaluate(node => node.getBoundingClientRect().width / (node.parentElement?.getBoundingClientRect().width ?? 1))).toBeCloseTo(1 / 3, 3);
});

