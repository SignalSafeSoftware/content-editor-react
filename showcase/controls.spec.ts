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
    await expect(controls).toHaveCount(4);
    const metrics = await controls.evaluateAll(elements => elements.map(element => {
        const rect = element.getBoundingClientRect();
        return {name: element.getAttribute('aria-label') ?? element.textContent, left: rect.left, right: rect.right, top: rect.top, height: rect.height, background: getComputedStyle(element).backgroundColor};
    }));
    expect(metrics.map(item => item.name)).toEqual(['Canvas settings', 'Canvas', 'Settings', 'Source']);
    const first = metrics[0];
    if (!first) throw new Error('Canvas dropdown is required');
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

test('gallery Canvas owns its sole preferences menu and Data preserves transfer availability', async ({ page }) => {
    await page.goto('/');
    const canvas = page.getByRole('button', { name: 'Canvas settings', exact: true });
    await expect(canvas).toHaveClass(/nav-link/);
    await canvas.click();
    await expect(page.getByLabel('Canvas theme', { exact: true })).toBeVisible();
    await expect(page.getByLabel('Canvas variant', { exact: true })).toBeVisible();
    await expect(page.getByLabel('Canvas width', { exact: true })).toHaveCount(1);
    await page.getByLabel('Canvas width', { exact: true }).selectOption('375');
    await expect(page.locator('.preview-surface')).toHaveAttribute('data-viewport', '375');
    await page.keyboard.press('Escape');
    await page.getByRole('tab', { name: 'Settings', exact: true }).click();
    await expect(page.getByRole('group', { name: 'Page settings', exact: true })).toBeVisible();
    await expect(canvas).toHaveCount(0);
    for (const field of ['Canvas theme', 'Canvas variant', 'Canvas width']) {
        await expect(page.getByLabel(field, { exact: true })).toHaveCount(0);
    }
    const data = page.getByRole('button', { name: 'Data', exact: true });
    await data.click();
    await expect(page.getByRole('menuitem', { name: 'Import JSON', exact: true })).toBeEnabled();
    await expect(page.getByRole('menuitem', { name: 'Export JSON', exact: true })).toBeEnabled();
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Preview', exact: true }).click();
    await data.click();
    await expect(page.getByRole('menuitem', { name: 'Import JSON', exact: true })).toBeDisabled();
    await expect(page.getByRole('menuitem', { name: 'Export JSON', exact: true })).toBeEnabled();
});

test('Canvas preferences remain reachable inside the viewport at enlarged text', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 700 });
    await page.goto('/');
    await page.addStyleTag({ content: 'html {font-size:200%;}' });
    await expectToolbarGeometry(page, COMMAND_HEIGHT * 2);
    const toggle = page.getByRole('button', { name: 'Canvas settings', exact: true });
    await toggle.click();
    await expect.poll(async () => page.locator('.editor-canvas-menu-fields').evaluate(menu => {
        const bounds = menu.getBoundingClientRect();
        return menu.parentElement === document.body && bounds.top >= 0 && bounds.left >= 0 && bounds.bottom <= innerHeight && bounds.right <= innerWidth;
    })).toBe(true);
    await page.getByLabel('Canvas width', { exact: true }).selectOption('375');
    await expect(page.locator('.preview-surface')).toHaveAttribute('data-viewport', '375');
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('.editor-canvas-menu-fields')).not.toBeVisible();
});

async function chooseNextCanvasTheme(page: Page) {
    const theme = page.getByLabel('Canvas theme', { exact: true });
    const nextTheme = await theme.locator('option').nth(1).textContent();
    if (!nextTheme) throw new Error('Canvas theme requires a second native option');
    await theme.evaluate(element => {
        element.addEventListener('keydown', event => {
            queueMicrotask(() => element.setAttribute('data-native-arrow-prevented', String(event.defaultPrevented)));
        }, {once: true});
    });
    await page.keyboard.press('ArrowDown');
    await expect(theme).toHaveAttribute('data-native-arrow-prevented', 'false');
    // Native pickers differ in whether ArrowDown opens a popup; typeahead and Enter commit the choice.
    await page.keyboard.press(nextTheme.charAt(0).toLowerCase());
    await page.keyboard.press('Enter');
    await expect(theme).toHaveValue(nextTheme);
}

for (const openKey of ['Enter', 'ArrowDown'] as const) {
    test(`Canvas preferences support native form keyboard navigation after ${openKey} opening`, async ({ page }) => {
        await page.goto('/');
        const toggle = page.getByRole('button', { name: 'Canvas settings', exact: true });
        await toggle.focus();
        await page.keyboard.press(openKey);
        const theme = page.getByLabel('Canvas theme', { exact: true });
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute('aria-label'))).toBe('Canvas theme');
        await expect(theme).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(page.getByLabel('Canvas variant', { exact: true })).toBeFocused();
        await page.keyboard.press('Shift+Tab');
        await expect(theme).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await expect(toggle).toBeFocused();
    });
}

test('Canvas preference selects preserve native arrow and typeahead choice commitment', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Canvas settings', exact: true });
    await toggle.click();
    const theme = page.getByLabel('Canvas theme', { exact: true });
    await theme.focus();
    await chooseNextCanvasTheme(page);
});

