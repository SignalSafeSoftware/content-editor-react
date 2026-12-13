import { expect } from '@playwright/test';
import { readReferenceBlocks } from '../../support/reference-fixture.js';
import { selectCanvasWidth } from '../support/canvas-width.js';
import { appendFixture } from '../support/editor-fixtures.js';
import { test } from '../support/test.js';

test('the content editor preserves imported Bootstrap grid geometry at every canvas breakpoint', async ({ page }) => {
    const blocks = await readReferenceBlocks();
    const row = blocks.find(block => block.type === 'Row' && blocks.filter(child => child.props.parentId === block.props.id && child.type === 'Column' && child.props.largeWidth === 4).length === 3);
    if (!row) throw new Error('Missing three-column reference row');
    const family = [row];
    const descendants = new Set([row.props.id]);
    for (const block of blocks) if (block.props.parentId && descendants.has(block.props.parentId)) { family.push(block); descendants.add(block.props.id); }
    const ids = new Map(family.map((block, index) => [block.props.id, `00000000-0000-4000-8000-${String(70000 + index).padStart(12, '0')}`]));
    const imported = family.map(block => ({ type: block.type, props: Object.fromEntries(Object.entries(block.props).filter(([key]) => key !== 'parentId' || block !== row).map(([key, value]) => [key, typeof value === 'string' ? ids.get(value) ?? value : value])) }));
    
    for (const [editor, name, url] of [[page, 'content', 'http://127.0.0.1:4286']] as const) {
        await editor.setViewportSize({ width: 1600, height: 1000 });
        await editor.goto(url);
        await appendFixture(editor, imported, true);
        const canvas = editor.locator('.content-authoring-canvas');
        for (const width of [375, 576, 768, 992, 1200, 1400]) {
            await selectCanvasWidth(editor, width);
            const measure = () => canvas.locator('.lesson-responsive-row').first().evaluate(node => {
                const row = node.getBoundingClientRect();
                return { gutterX: getComputedStyle(node).getPropertyValue('--bs-gutter-x').trim(), gutterY: getComputedStyle(node).getPropertyValue('--bs-gutter-y').trim(), ratios: Array.from(node.querySelectorAll(':scope > .lesson-layout-column')).map(column => column.getBoundingClientRect().width / row.width) };
            });
            await expect.poll(async () => (await measure()).ratios[0], { message: `${name} grid at ${width}px` }).toBeCloseTo(width < 992 ? 1 : 1 / 3, 3);
            const geometry = await measure();
            expect(geometry.ratios).toHaveLength(3);
            for (const ratio of geometry.ratios) expect(ratio).toBeCloseTo(width < 992 ? 1 : 1 / 3, 3);
            expect(geometry.gutterX).toBe('1.5rem');
            expect(geometry.gutterY).toBe('0rem');
        }
        await editor.locator('[data-outline-block][title="Column"] .content-outline-selector').first().click();
        const field = editor.getByRole('spinbutton', { name: 'Large width (out of 12)', exact: true });
        await expect(field).toHaveValue('4');
        await field.fill('6');
        await expect.poll(() => canvas.locator('.lesson-layout-column').first().evaluate(column => column.getBoundingClientRect().width / (column.parentElement?.getBoundingClientRect().width ?? 1))).toBeCloseTo(0.5, 3);

    }

});
