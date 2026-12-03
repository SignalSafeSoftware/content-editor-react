import { expect, test, type Page } from '@playwright/test';
import { EDITOR_THEMES } from '../src/editorThemes';
import { dropdownTextContrast, mixDropdownColor, type DropdownRgb } from '../src/dropdownContrast';

const COMMAND_LABELS = ['Layout', 'Preview', 'Templates', 'Undo', 'Redo', 'Review', 'Save draft', 'Cancel', 'Data'] as const;
const COMMAND_HEIGHT = 36;

async function expectToolbarGeometry(page: Page, height: number) {
    const toolbar = page.getByRole('toolbar', { name: 'Content actions', exact: true });
    const heights: number[] = [];
    for (const label of COMMAND_LABELS) {
        const button = toolbar.getByRole('button', { name: label, exact: true });
        await expect(button).toHaveClass(/btn-outline-secondary/);
        await expect(button.locator('svg')).toHaveAttribute('aria-hidden', 'true');
        const geometry = await button.evaluate(element => {
            const style = getComputedStyle(element);
            return {
                height: element.getBoundingClientRect().height,
                borders: [style.borderTopWidth, style.borderRightWidth, style.borderBottomWidth, style.borderLeftWidth],
            };
        });
        expect(geometry.height, label).toBeCloseTo(height, 1);
        expect(geometry.borders, label).toEqual(['1px', '1px', '1px', '1px']);
        heights.push(geometry.height);
    }
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(0.1);
}

async function chooseSiteAppearance(page: Page, theme: string, mode: 'light' | 'dark') {
    const layout = page.getByRole('button', { name: 'Layout', exact: true });
    await layout.click();
    await page.getByRole('menuitem', { name: 'Theme', exact: true }).click();
    await page.getByRole('menu', { name: 'Theme', exact: true })
        .getByRole('menuitemradio', { name: theme, exact: true }).click();
    await expect(page.locator('style[data-site-theme]')).toHaveAttribute('data-site-theme', theme);
    if (await layout.getAttribute('aria-expanded') !== 'true') await layout.click();
    await page.getByRole('menuitem', { name: 'Variant', exact: true }).click();
    await page.getByRole('menu', { name: 'Variant', exact: true })
        .getByRole('menuitemradio', { name: mode === 'light' ? 'Light' : 'Dark', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-bs-theme', mode);
    await expect(page.locator('style[data-site-theme]')).toHaveAttribute('data-site-theme', theme);
    await page.keyboard.press('Escape');
}

async function expectTabRow(page: Page, dark: boolean) {
    const row = page.locator('.editor-workspace-tabs');
    const controls = row.locator('button');
    await expect(controls).toHaveCount(3);
    const metrics = await controls.evaluateAll(elements => elements.map(element => {
        const rect = element.getBoundingClientRect();
        return {name: element.getAttribute('aria-label') ?? element.textContent, left: rect.left, right: rect.right, top: rect.top, height: rect.height, background: getComputedStyle(element).backgroundColor};
    }));
    expect(metrics.map(item => item.name)).toEqual(['Canvas', 'Settings', 'Source']);
    const first = metrics[0];
    if (!first) throw new Error('Canvas tab is required');
    for (const item of metrics) {
        expect(item.top).toBeCloseTo(first.top, 0);
        expect(item.height).toBeCloseTo(first.height, 0);
    }
    for (let index = 1; index < metrics.length; index++) {
        const previous = metrics[index - 1];
        const current = metrics[index];
        if (previous && current) expect(Math.abs(current.left - previous.right)).toBeLessThanOrEqual(1);
    }
    const baseline = await row.evaluate(element => {
        const style = getComputedStyle(element);
        return {actual: Number.parseFloat(style.borderBottomWidth), theme: Number.parseFloat(style.getPropertyValue('--bs-nav-tabs-border-width'))};
    });
    expect(baseline.actual).toBe(baseline.theme);
    expect(new Set(metrics.filter(item => item.name !== 'Canvas').map(item => item.background)).size).toBe(1);
    if (dark) {
        for (const item of metrics.filter(item => item.name !== 'Canvas')) {
            const channels = item.background.match(/[\d.]+/g)?.slice(0, 3).map(Number);
            expect(channels?.length).toBe(3);
            expect(Math.max(...(channels ?? []))).toBeLessThan(180);
        }
    }
}

function rgbColor(value: string): {rgb: DropdownRgb; alpha: number} {
    if (!/^rgba?\(/.test(value)) throw new Error(`Expected computed RGB color, received ${value}`);
    const values = value.match(/[\d.]+/g)?.map(Number) ?? [];
    const [red, green, blue, alpha = 1] = values;
    if (red === undefined || green === undefined || blue === undefined) throw new Error('Computed color is incomplete');
    return {rgb: [red, green, blue], alpha};
}

test('switching from light to dark preserves readable inactive tab text', async ({page}) => {
    await page.goto('/');
    await chooseSiteAppearance(page, 'Sandstone', 'light');
    await chooseSiteAppearance(page, 'Sandstone', 'dark');
    for (const name of ['Settings', 'Source']) {
        await expect.poll(async () => {
            const colors = await page.getByRole('tab', {name, exact: true}).evaluate(element => {
                const style = getComputedStyle(element);
                return {ink: style.color, fill: style.backgroundColor};
            });
            const ink = rgbColor(colors.ink), fill = rgbColor(colors.fill);
            return dropdownTextContrast(mixDropdownColor(ink.rgb, fill.rgb, ink.alpha), fill.rgb);
        }).toBeGreaterThanOrEqual(4.5);
    }
});

for (const theme of EDITOR_THEMES) {
    for (const mode of ['light', 'dark'] as const) {
        test(`${theme} ${mode} keeps all toolbar commands equally sized and outlined`, async ({ page }) => {
            await page.goto('/');
            await chooseSiteAppearance(page, theme, mode);
            await expectToolbarGeometry(page, COMMAND_HEIGHT);
            await expectTabRow(page, mode === 'dark');
        });
    }
}

async function chooseCanvas(page: Page, name: string, choice: string) {
    const layout = page.getByRole('button', {name: 'Layout', exact: true});
    if (await layout.getAttribute('aria-expanded') !== 'true') await layout.click();
    await page.getByRole('menuitem', {name, exact: true}).click();
    await page.getByRole('menu', {name, exact: true}).getByRole('menuitemradio', {name: choice, exact: true}).click();
    await page.keyboard.press('Escape');
}

test('Layout owns canvas preferences and project links share the selection status bar', async ({page}) => {
    await page.goto('/');
    await expect(page.getByRole('button', {name: 'Canvas settings', exact: true})).toHaveCount(0);
    await chooseCanvas(page, 'Canvas width', 'xs (<576px)');
    await expect(page.getByRole('menuitem', {name: 'Site width', exact: true})).toHaveCount(0);
    await expect(page.locator('.preview-surface')).toHaveAttribute('data-viewport', '375');
    await page.getByRole('tab', {name: 'Settings', exact: true}).click();
    await expect(page.getByRole('group', {name: 'Page settings', exact: true})).toBeVisible();
    await expect(page.getByRole('combobox', {name: /Canvas/})).toHaveCount(0);
    const footer = page.locator('.editor-page-statusbar');
    await expect(footer).toHaveCount(1);
    await expect(page.locator('.gallery-footer')).toHaveCount(0);
    for (const name of ['Repository', 'Documentation', 'npm']) await expect(footer.getByRole('link', {name, exact: true})).toBeInViewport();
    await page.getByRole('tab', {name: 'Canvas', exact: true}).click();
    await expect(footer.getByRole('navigation', {name: 'Component selection', exact: true})).toBeVisible();
    const data = page.getByRole('button', {name: 'Data', exact: true});
    await data.click();
    await expect(page.getByRole('menuitem', {name: 'Import JSON', exact: true})).toBeEnabled();
    await expect(page.getByRole('menuitem', {name: 'Export JSON', exact: true})).toBeEnabled();
    await page.keyboard.press('Escape');
    await page.getByRole('button', {name: 'Preview', exact: true}).click();
    await data.click();
    await expect(page.getByRole('menuitem', {name: 'Import JSON', exact: true})).toBeDisabled();
    await expect(page.getByRole('menuitem', {name: 'Export JSON', exact: true})).toBeEnabled();
});

test('Canvas submenu choices stay inside the viewport at enlarged text', async ({page}) => {
    await page.setViewportSize({width: 1280, height: 900});
    await page.goto('/');
    await page.addStyleTag({content: 'html {font-size:200%;}'});
    await expectToolbarGeometry(page, COMMAND_HEIGHT * 2);
    await page.getByRole('button', {name: 'Layout', exact: true}).click();
    await page.getByRole('menuitem', {name: 'Canvas width', exact: true}).click();
    await expect.poll(() => page.getByRole('menu', {name: 'Canvas width', exact: true}).evaluate(element => {
        const r = element.getBoundingClientRect();
        return r.top >= 0 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight;
    })).toBe(true);
});

for (const key of ['Enter', 'ArrowDown']) {
    test(`Layout canvas submenus support keyboard navigation after ${key}`, async ({page}) => {
        await page.goto('/');
        const toggle = page.getByRole('button', {name: 'Layout', exact: true});
        await toggle.focus();
        await page.keyboard.press(key);
        const canvas = page.getByRole('menuitem', {name: 'Canvas theme', exact: true});
        await canvas.focus();
        await page.keyboard.press('ArrowRight');
        const first = page.getByRole('menu', {name: 'Canvas theme', exact: true}).getByRole('menuitemradio', {name: 'Sandstone', exact: true});
        await expect(first).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(canvas).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    });
}

test('canvas theme and variant choices remain independent from the site', async ({page}) => {
    await page.goto('/');
    await chooseSiteAppearance(page, 'Sandstone', 'light');
    await chooseCanvas(page, 'Canvas theme', 'Flatly');
    await chooseCanvas(page, 'Canvas variant', 'Dark');
    await expect(page.locator('.preview-surface')).toHaveAttribute('data-canvas-theme', 'Flatly');
    await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'light');
    await expect(page.locator('style[data-site-theme]')).toHaveAttribute('data-site-theme', 'Sandstone');
});

test('overflowing canvas keeps both scroll directions visible and usable', async ({page}) => {
    await page.goto('/');
    await chooseCanvas(page, 'Canvas width', 'xxl (1400px)');
    const canvas = page.getByRole('region', {name: 'Page canvas', exact: true});
    await expect.poll(() => canvas.evaluate(element => element.scrollHeight > element.clientHeight && element.scrollWidth > element.clientWidth)).toBe(true);
    for (const axis of ['horizontal', 'vertical'] as const) {
        const bar = page.getByRole('scrollbar', {name: `Canvas ${axis} scroll`, exact: true});
        if (await bar.count()) {
            await expect(bar).toBeVisible();
            await bar.press('End');
            await expect.poll(() => canvas.evaluate((element, direction) => direction === 'horizontal' ? element.scrollLeft : element.scrollTop, axis)).toBeGreaterThan(0);
        } else {
            expect(await canvas.evaluate((element, direction) => element instanceof HTMLElement ? (direction === 'horizontal' ? element.offsetHeight - element.clientHeight : element.offsetWidth - element.clientWidth) : 0, axis)).toBeGreaterThan(1);
        }
    }
});

test('Source uses the full JSON editor in read-only mode', async ({page}) => {
    await page.goto('/');
    await page.getByRole('tab', {name: 'Source', exact: true}).click();
    const editor = page.getByRole('application', {name: 'Component JSON', exact: true});
    await expect(editor.locator('.jsoneditor .ace_editor')).toBeVisible();
    const before = await editor.locator('.ace_content').innerText();
    await editor.locator('.ace_text-input').press('x');
    await expect.poll(() => editor.locator('.ace_content').innerText()).toBe(before);
    await expect(page.getByRole('toolbar', {name: 'Source actions'})).toHaveCount(0);
});

test('content panels use shared spacing and border tokens', async ({ page }) => {
    await page.goto('/');
    const panel = page.locator('.editor-panel:visible').first();
    await expect(panel).toHaveCSS('border-top-width', '1px');
    const header = panel.locator('summary').first();
    await expect(header).toHaveCSS('padding-top', '8px');
    await expect(header).toHaveCSS('padding-left', '12px');
    await page.getByRole('tab', { name: 'Settings', exact: true }).click();
    const fields = page.locator('.editor-panel-fields:visible').first();
    await expect(fields).toHaveCSS('padding-left', '12px');
    await expect(fields).toHaveCSS('gap', '12px');
    await page.screenshot({ path: '/tmp/content-shared-spacing.png' });
    await page.setViewportSize({ width: 430, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});


test('content editor uses 25 50 25 columns', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const columns = page.locator('.content-editor-columns').first();
    const widths = await columns.evaluate(element => getComputedStyle(element).gridTemplateColumns.split(' ').map(Number.parseFloat));
    expect(widths).toHaveLength(3);
    expect(widths[0]).toBeCloseTo(widths[2] ?? 0, 0);
    expect(widths[1]).toBeCloseTo((widths[0] ?? 0) * 2, 0);
    await page.screenshot({ path: '/tmp/content-columns-25-50-25.png' });
});

test('content panel bodies keep visible scrollbars beneath fixed headers', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 720 });
    await page.goto('/');
    for (const selector of ['.component-outline', '.content-editor-inspector']) {
        const sidebar = page.locator(selector).first();
        await expect(sidebar).toHaveCSS('overflow-y', 'hidden');
        const panel = sidebar.locator('.editor-panel').first();
        const body = panel.locator('.editor-panel-content').first();
        const header = panel.locator('summary').first();
        await expect(body).toHaveCSS('overflow-y', 'scroll');
        await expect(body).toHaveCSS('scrollbar-gutter', 'stable');
        expect(await body.evaluate(element => getComputedStyle(element, '::-webkit-scrollbar').width)).toBe('14px');
        await body.evaluate(element => { const fixture = document.createElement('div'); fixture.style.height = '1200px'; fixture.textContent = 'Overflow fixture'; element.append(fixture); });
        const before = await header.boundingBox();
        await body.evaluate(element => { element.scrollTop = 200; });
        await expect.poll(() => body.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
        expect(await header.boundingBox()).toEqual(before);
    }
    await page.screenshot({ path: '/tmp/content-fixed-panel-headers.png' });
});


test('panel layout retains right sidebar disclosure at mobile and desktop widths', async ({ page }) => {
    for (const width of [430, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto('/');
        const inspector = page.locator('.content-editor-inspector');
        await expect(inspector).toBeVisible();
        for (const collapsed of [true, false]) {
            await page.getByRole('button', { name: 'Layout', exact: true }).click();
            await page.getByRole('menuitem', { name: 'Panels', exact: true }).click();
            await page.getByRole('menuitemcheckbox', { name: 'Right sidebar', exact: true }).click();
            if (collapsed) await expect(inspector).toBeHidden();
            else await expect(inspector).toBeVisible();
            await page.getByRole('button', { name: 'Layout', exact: true }).press('Escape');
        }
        await expect(page.locator('.content-authoring-canvas')).toBeVisible();
    }
});
