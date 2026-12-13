import { expect, type Page } from '@playwright/test';
import { readThemeReferenceCss } from '../support/theme-assets.js';
import { overlayEditors, overlayWidths, prepareOverlays } from '../support/overlay-browser.js';
import { EDITOR_THEMES } from "../../../src/appearance/editorThemes";
import { selectCanvasChoice } from '../support/canvas-menu.js';
import { selectCanvasWidth } from '../support/canvas-width.js';
import { selectSiteChoice } from '../support/site-menu.js';
import { test } from '../support/test.js';
import { expectReadableText } from '../support/text-contrast.js';

async function nativePalette(page: Page, css: string, mode: string) {
    return page.evaluate(({css, mode}) => {
        const frame = document.createElement('iframe');
        frame.hidden = true;
        document.body.append(frame);
        const doc = frame.contentDocument;
        if (!doc) throw new Error('Missing reference document');
        const style = doc.createElement('style');
        style.textContent = css;
        doc.head.append(style);
        doc.documentElement.dataset.bsTheme = mode;
        const computed = frame.contentWindow?.getComputedStyle(doc.documentElement);
        const palette = ['--bs-body-bg', '--bs-body-color', '--bs-primary-text-emphasis'].map(key => computed?.getPropertyValue(key).trim());
        frame.remove();
        return palette;
    }, {css, mode});
}

async function expectSelectedTabContrast(page: Page, name: string) {
    const tab = page.getByRole('tab', {name, exact: true});
    await expect(tab).toHaveAttribute('aria-selected', 'true');
    // Roving selection refreshes control contrast on animation frames; sample the presented state.
    await tab.evaluate(() => new Promise<void>(resolve => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    }));
    await expectReadableText(tab);
}

async function expectTabsAndScrolling(page: Page, width: number) {
    for (const name of ['Source', 'Settings', 'Canvas']) {
        const tab = page.getByRole('tab', {name, exact: true});
        await tab.click();
        await expectSelectedTabContrast(page, name);
        await tab.press('ArrowRight');
        await page.keyboard.press('ArrowLeft');
        await expect(tab).toHaveCSS('outline-style', 'solid');
    }
    const scroll = page.locator('.editor-canvas-scroll');
    const canvas = page.locator('.content-authoring-canvas');
    expect(await canvas.evaluate(element => element.getBoundingClientRect().width)).toBeCloseTo(width, 0);
    await expect(scroll).toHaveCSS('overflow-y', 'auto');
    expect(await scroll.evaluate(element => getComputedStyle(element, '::-webkit-scrollbar').width)).toBe('14px');
    await expect.poll(() => scroll.evaluate(element => element.scrollLeft)).toBe(0);
    const geometry = await scroll.evaluate(element => {
        const canvas = element.querySelector('.content-authoring-canvas');
        if (!canvas) throw new Error('Missing canvas');
        return {left: canvas.getBoundingClientRect().left - element.getBoundingClientRect().left,
            horizontal: element.scrollWidth > element.clientWidth, vertical: element.scrollHeight > element.clientHeight};
    });
    expect(geometry.left).toBeGreaterThanOrEqual(0);
    expect(geometry.vertical).toBe(true);
    await scroll.evaluate(element => { element.scrollTop = element.scrollHeight; element.scrollLeft = element.scrollWidth; });
    await expect.poll(() => scroll.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
    if (geometry.horizontal) {
        await expect(scroll).toHaveAttribute('data-horizontal-overflow', 'true');
        await expect.poll(() => scroll.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
        if (await scroll.getAttribute('data-custom-scrollbar') === 'true')
            await expect(page.getByRole('scrollbar', {name: 'Canvas horizontal scroll'})).toBeVisible();
    }
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const toolbar = page.locator('.content-editor-toolbar');
    const canvasMenu = page.getByRole('button', {name: 'Layout', exact: true});
    await expect(canvasMenu).toBeVisible();
    expect(await toolbar.evaluate(element => element.getBoundingClientRect().top)).toBeGreaterThanOrEqual(0);
    expect(await canvasMenu.evaluate(element => {
        const box = element.getBoundingClientRect();
        return element.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
    })).toBe(true);
    await scroll.evaluate(element => { element.scrollTop = 0; element.scrollLeft = 0; });
    await page.evaluate(() => window.scrollTo(0, 0));
}

test('selected-tab contrast still rejects a permanently unreadable control', async ({page}) => {
    await page.setContent('<div role="tablist" aria-label="Contrast control"><button id="contrast-tab" role="tab" aria-selected="true" aria-controls="contrast-panel" style="color:#777;background-color:#777">Unreadable control</button></div><div id="contrast-panel" role="tabpanel" aria-labelledby="contrast-tab">Panel</div>');
    await expect(expectSelectedTabContrast(page, 'Unreadable control')).rejects.toThrow('color contrast for Unreadable control');
});

for (const editor of overlayEditors) for (const theme of EDITOR_THEMES) {
    test(`${editor.name}: ${theme} light and dark modes remain independent and persist`, async ({ page }, info) => {
        test.setTimeout(240000);
        await prepareOverlays(page, editor, theme);
        const referenceCss = await readThemeReferenceCss(theme);
        await expect(page.locator('.showcase-header')).toHaveCount(0);
        const canvas = page.locator('.content-authoring-canvas');
        for (const siteMode of ['light', 'dark']) {
            await selectSiteChoice(page, siteMode === 'dark' ? 'Dark' : 'Light');
            await expect(page.locator('html')).toHaveAttribute('data-bs-theme', siteMode);
            const panelBorder = await page.locator('.content-editor-inspector .editor-panel').last().evaluate(element => getComputedStyle(element).borderTopColor);
            await expect(page.getByRole('tab', {name: 'Canvas', exact: true})).toHaveCSS('border-top-color', panelBorder);
            await expect(page.locator('.editor-tab-content, .slide-editor-content').first()).toHaveCSS('border-left-color', panelBorder);
            await expectSelectedTabContrast(page, 'Canvas');
            const sourceTab = page.getByRole('tab', {name: 'Source', exact: true});
            await sourceTab.click();
            await expectSelectedTabContrast(page, 'Source');
            await sourceTab.press('Home');
            await expect(page.getByRole('tab', {name: 'Canvas', exact: true})).toBeFocused();
            await expect(page.getByRole('tab', {name: 'Canvas', exact: true})).toHaveCSS('outline-style', 'solid');
            const sitePalette = await nativePalette(page, referenceCss, siteMode);
            expect(await page.locator('html').evaluate(element => ['--bs-body-bg', '--bs-body-color', '--bs-primary-text-emphasis'].map(key => getComputedStyle(element).getPropertyValue(key).trim()))).toEqual(sitePalette);
            for (const mode of ['light', 'dark']) {
                await selectCanvasChoice(page, 'Variant', mode === 'dark' ? 'Dark' : 'Light');
                await expect(canvas).toHaveAttribute('data-bs-theme', mode);
                await expect(page.locator('html')).toHaveAttribute('data-bs-theme', siteMode);
                const expected = await nativePalette(page, referenceCss, mode);
                expect(await canvas.evaluate(element => ['--bs-body-bg', '--bs-body-color', '--bs-primary-text-emphasis'].map(key => getComputedStyle(element).getPropertyValue(key).trim()))).toEqual(expected);
                const trigger = canvas.getByRole('button', {name: 'Popover start', exact: true});
                await trigger.click();
                await trigger.scrollIntoViewIfNeeded();
                const portal = page.locator('.content-canvas-portal:has(.popover)');
                await expect(portal).toHaveAttribute('data-bs-theme', mode);
                await expect(page.locator('.popover')).toBeVisible();
                expect(await portal.evaluate(element => getComputedStyle(element).getPropertyValue('--bs-body-bg').trim())).toBe(expected[0]);
                await trigger.press('Escape');
                for (const width of overlayWidths) {
                    await selectCanvasWidth(page, width);
                    await expect(canvas).toHaveAttribute('data-bs-theme', mode);
                    await expectTabsAndScrolling(page, width);
                    await expect(page.getByRole('button', {name: 'Layout', exact: true})).toBeVisible();
                }
            }
        }
        await page.reload();
        await expect(canvas).toHaveAttribute('data-bs-theme', 'dark');
        await expect(canvas).toHaveAttribute('data-canvas-theme', theme);
        await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'dark');
        await info.attach('independent-dark-modes', {body: await page.screenshot(), contentType: 'image/png'});
    });
}
