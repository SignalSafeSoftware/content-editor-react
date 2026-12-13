import { expect } from '@playwright/test';
import { selectCanvasChoice } from '../support/canvas-menu.js';
import { pickerButton } from '../support/component-picker.js';
import { test } from '../support/test.js';

test('empty columns share placeholder geometry and insertion at every Bootstrap size', async ({ page }, info) => {
    test.setTimeout(60000);
    const sizes = ['xs (<576px)', 'sm (576px)', 'md (768px)', 'lg (992px)', 'xl (1200px)', 'xxl (1400px)'];
    for (const [editor, url] of [['content', 'http://127.0.0.1:4286']] as const) {
        await page.goto(url);
        const add = page.getByRole('button', { name: 'Add element', exact: true });
        await add.click();
        await (await pickerButton(page, 'Row')).click();
        for (let index = 0; index < 2; index++) {
            await add.click();
            await (await pickerButton(page, 'Column')).click();
        }
        const placeholders = page.locator('.content-authoring-canvas .content-column-placeholder');
        await expect(placeholders).toHaveCount(2);
        for (const size of sizes) {
            await selectCanvasChoice(page, 'Width', size);
            const metrics = await placeholders.evaluateAll(elements => elements.map(element => {
                const style = getComputedStyle(element);
                const column = element.closest('.lesson-layout-column');
                if (!column) throw new Error('Missing column');
                const columnStyle = getComputedStyle(column);
                return {
                    text: element.textContent, height: element.getBoundingClientRect().height,
                    padding: style.padding, margin: style.margin, font: style.font, border: style.border,
                    columnHeight: column.getBoundingClientRect().height,
                    columnPadding: columnStyle.padding, columnMargin: columnStyle.margin,
                };
            }));
            expect(metrics.every(metric => metric.height === 48)).toBe(true);
            expect(metrics[1],size).toEqual(metrics[0]);
        }
        await placeholders.first().click();
        await expect(page.getByRole('dialog', { name: 'Add element' })).toBeVisible();
        await (await pickerButton(page, 'Text')).click();
        await expect(placeholders).toHaveCount(1);
        await selectCanvasChoice(page, 'Width', 'md (768px)');
        await placeholders.last().scrollIntoViewIfNeeded();
        await info.attach(`${editor}-empty-columns`, {body: await page.screenshot(), contentType: 'image/png'});
        await page.getByRole('button', { name: 'Preview', exact: true }).click();
        await expect(placeholders).toHaveCount(0);
    }
});
