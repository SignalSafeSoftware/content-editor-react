import { expect } from '@playwright/test';
import { pickerButton } from '../support/component-picker.js';
import { test } from '../support/test.js';
for (const [editor, url] of [['content', 'http://127.0.0.1:4286']] as const) {
    test(`${editor}: outlines show component names instead of HTML elements`, async ({ page }, testInfo) => {
        await page.goto(url);
        for (const name of ['Navbar', 'Tabs', 'Card']) {
            await page.getByRole('button', { name: 'Add element', exact: true }).click();
            await (await pickerButton(page, name)).click();
        }
        for (const [full, short] of [['Navbar brand', 'Brand'], ['Navbar toggle', 'Toggle'], ['Navbar collapse', 'Collapse'], ['Card body', 'Body'], ['Card title', 'Title']]) {
            const row = page.locator(`[data-outline-block][title="${full}"]`).last();
            await expect(row.locator('.content-outline-selector')).toHaveText(short);
            await expect(row.locator('.content-outline-icon svg')).toBeVisible();
            await expect(row.locator('.content-outline-icon svg')).toHaveCSS('width', '16px');
        }
        const labels = await page.locator('.content-outline-selector').allTextContents();
        for (const name of ['Navbar', 'Tabs', 'Tab', 'Card']) expect(labels).toContain(name);
        for (const tag of ['div', 'section', 'nav', 'h1', 'button']) expect(labels).not.toContain(tag);
        await expect(page.locator('.content-outline-selector').last()).not.toHaveJSProperty('tagName', 'CODE');
        const titleRow = page.locator('[data-outline-block][title="Card title"]').last();
        await titleRow.click();
        const breadcrumb = page.getByRole('navigation', { name: 'Component selection', exact: true });
        for (const [full, short] of [['Card body', 'Body'], ['Card title', 'Title']]) {
            const button = breadcrumb.getByRole('button', { name: full, exact: true });
            await expect(button.locator('.editor-path-label')).toHaveText(short);
            await expect(button.locator('svg')).toHaveCSS('width', '16px');
            const row = page.locator(`[data-outline-block][title="${full}"]`).last();
            expect(await button.locator('svg').innerHTML()).toBe(await row.locator('svg').innerHTML());
        }
        await page.screenshot({ path: testInfo.outputPath(`${editor}-outline-names.jpg`), fullPage: false });
    });
}
