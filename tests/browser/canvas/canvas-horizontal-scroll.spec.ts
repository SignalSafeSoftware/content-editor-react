import { expect } from '@playwright/test';
import { selectCanvasChoice } from '../support/canvas-menu.js';
import { pickerButton } from '../support/component-picker.js';
import { test } from '../support/test.js';

for (const [editor, url] of [['content', 'http://127.0.0.1:4286']] as const) {
    test(`${editor}: canvas widths reset the origin and expose a horizontal scrollbar`, async ({ page }, testInfo) => {
        await page.goto(url);
        const scroll = page.locator('.editor-canvas-scroll');
        await selectCanvasChoice(page, 'Width', 'xxl (1400px)');
        await expect(scroll).toHaveAttribute('data-horizontal-overflow', 'true');
        await expect.poll(()=>scroll.evaluate(node=>node.scrollHeight>node.clientHeight&&node.scrollWidth>node.clientWidth)).toBe(true);
        const vertical=page.getByRole('scrollbar',{name:'Canvas vertical scroll',exact:true});
        if(await vertical.count()) {
            await expect(vertical).toBeVisible(); await vertical.press('End');
            await expect.poll(()=>scroll.evaluate(node=>node.scrollTop)).toBeGreaterThan(0);
        } else {
            expect(await scroll.evaluate(node=>node instanceof HTMLElement?node.offsetWidth-node.clientWidth:0)).toBeGreaterThan(1);
        }
        await scroll.evaluate(node=>{node.scrollTop=0;});
        const bar = page.getByRole('scrollbar', { name: 'Canvas horizontal scroll' });
        await expect(bar).toBeVisible();
        await expect(bar).toHaveCSS('height', '14px');
        await bar.focus();
        await bar.press('End');
        await expect.poll(() => scroll.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
        await bar.press('Home');
        const thumb = await bar.locator('.editor-canvas-horizontal-thumb').boundingBox();
        const track = await bar.boundingBox();
        if (!thumb || !track) throw new Error('Missing scrollbar geometry');
        await page.mouse.move(thumb.x + thumb.width / 2, thumb.y + thumb.height / 2);
        await page.mouse.down();
        await page.mouse.move(track.x + track.width - 2, thumb.y + thumb.height / 2);
        await page.mouse.up();
        await expect.poll(() => scroll.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
        for (const label of ['md (768px)', 'xl (1200px)', 'xs (<576px)', 'sm (576px)', 'lg (992px)', 'xxl (1400px)', 'Available']) {
            await selectCanvasChoice(page, 'Width', label);
            await expect.poll(() => scroll.evaluate(node => node.scrollLeft)).toBe(0);
            const edges = await scroll.evaluate(node => {
                const canvas = node.querySelector('.content-authoring-canvas');
                if (!canvas) throw new Error('Missing canvas');
                return { content: canvas.getBoundingClientRect().left, viewport: node.getBoundingClientRect().left + node.clientLeft };
            });
            expect(Math.abs(edges.content - edges.viewport)).toBeLessThanOrEqual(1);
            expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
            if (label !== 'Available') await scroll.evaluate(node => { node.scrollLeft = node.scrollWidth; });
        }
        await selectCanvasChoice(page, 'Width', 'xxl (1400px)');
        await scroll.evaluate(node => { node.scrollTop = 0; });
        await scroll.scrollIntoViewIfNeeded();
        await page.screenshot({ path: testInfo.outputPath(`${editor}-canvas-horizontal-scroll.jpg`), fullPage: false });
        await page.getByRole('button', { name: 'Add element', exact: true }).click();
        await (await pickerButton(page, 'Row')).click();
        await expect.poll(() => scroll.evaluate(node => node.scrollLeft)).toBe(0);
    });
}
