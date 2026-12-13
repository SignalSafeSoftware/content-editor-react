import { expect } from '@playwright/test';
import { overlayEditors, overlayWidths } from '../support/overlay-browser.js';
import { EDITOR_THEMES } from "../../../src/appearance/editorThemes";
import { componentGuideFixture } from '../../fixtures/component-guides.js';
import { selectCanvasChoice } from '../support/canvas-menu.js';
import { selectCanvasWidth } from '../support/canvas-width.js';
import { appendFixture } from '../support/editor-fixtures.js';
import { test } from '../support/test.js';

const ids = new Set(componentGuideFixture.filter(block => block.type === 'Carousel').map(block => block.props.id));
for (const block of componentGuideFixture) if (block.props.parentId && ids.has(block.props.parentId)) ids.add(block.props.id);
const button = componentGuideFixture.find(block => block.type === 'Button' && !block.props.parentId && !block.props.disabled);
if (!button) throw new Error('Missing native button fixture');
const buttonId = button.props.id;
const fixture = [button, ...componentGuideFixture.filter(block => ids.has(block.props.id))];

for (const theme of EDITOR_THEMES) for (const mode of ['Light', 'Dark']) test(`${theme} ${mode}: carousel guide edges remain visible in the content editor at all sizes`, async ({page}) => {
    test.setTimeout(120000);
    page.setDefaultTimeout(10000);
    for (const editor of overlayEditors) {
        await page.setViewportSize({width:1600,height:1000});
        await page.goto(editor.url);
        await appendFixture(page, fixture, true);
        await selectCanvasChoice(page, 'Theme', theme);
        await selectCanvasChoice(page, 'Variant', mode);
        const canvas = page.locator('.content-authoring-canvas');
        for (const width of overlayWidths) {
            await selectCanvasWidth(page, width);
            const control = canvas.locator(`[data-block-id="${buttonId}"]`);
            await control.hover();
            await control.focus();
            await control.press('Tab');
            await page.keyboard.press('Shift+Tab');
            await control.hover();
            await expect(control).toBeFocused();
            await expect(control).toHaveCSS('outline-style', 'solid');
            await expect(control).toHaveCSS('outline-width', '2px');
            await expect(canvas.locator('.carousel-inner [data-content-edit-guide]')).toHaveCount(4);
            const clipped = await canvas.evaluate(root => {
                const problems: string[] = [];
                for (const guide of Array.from(root.querySelectorAll('.carousel-inner :is([data-content-edit-guide], [data-block-id])'))) {
                    const box = guide.getBoundingClientRect(), style = getComputedStyle(guide), ink = parseFloat(style.outlineWidth);
                    if (!['dashed', 'dotted'].includes(style.outlineStyle) || ink === 0) continue;
                    // The canvas is intentionally scrollable; test clipping inside the component itself.
                    const boundary = guide.closest('.carousel-inner')?.parentElement;
                    for (let parent = guide.parentElement; parent && parent !== boundary?.parentElement; parent = parent.parentElement) {
                        const css = getComputedStyle(parent), bounds = parent.getBoundingClientRect();
                        if ((/hidden|clip|auto|scroll/.test(css.overflowY) && (box.top - ink < bounds.top - .1 || box.bottom + ink > bounds.bottom + .1)) ||
                            (/hidden|clip|auto|scroll/.test(css.overflowX) && (box.left - ink < bounds.left - .1 || box.right + ink > bounds.right + .1))) {
                            problems.push(`${guide.tagName}: ${guide.textContent} clipped by ${parent.className}`);
                        }
                    }
                }
                return problems;
            });
            expect(clipped).toEqual([]);
        }
        await page.getByRole('button', {name:'Preview',exact:true}).click();
        for (const inner of await canvas.locator('.carousel-inner').all()) await expect(inner).toHaveCSS('overflow','hidden');
        await expect(canvas.locator('[data-content-edit-guide]')).toHaveCount(0);
        for (const carousel of fixture.filter(block => block.type === 'Carousel')) {
            const owner = canvas.locator(`[data-block-id="${carousel.props.id}"]`);
            const active = owner.locator('.carousel-item:not([hidden])');
            const first = await active.getAttribute('data-block-id');
            await owner.getByRole('button',{name:'Next slide',exact:true}).click();
            await expect(active).not.toHaveAttribute('data-block-id',first ?? '');
        }
        await page.getByRole('button', {name:'Back to editing',exact:true}).click();
    }
});
