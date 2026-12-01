import { expect, test, type Page } from '@playwright/test';
import { EDITOR_THEMES } from '../src/editorThemes';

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

for (const theme of EDITOR_THEMES) {
    for (const mode of ['light', 'dark'] as const) {
        test(`${theme} ${mode} keeps all toolbar commands equally sized and outlined`, async ({ page }) => {
            await page.goto('/');
            await chooseSiteAppearance(page, theme, mode);
            await expectToolbarGeometry(page, COMMAND_HEIGHT);
        });
    }
}

test('gallery Canvas owns its sole preferences menu and Data preserves transfer availability', async ({ page }) => {
    await page.goto('/');
    const canvas = page.getByRole('button', { name: 'Canvas settings', exact: true });
    await expect(canvas).toHaveClass(/btn-outline-secondary/);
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
