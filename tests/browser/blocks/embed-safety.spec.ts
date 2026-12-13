import { expect, test } from '@playwright/test';
import { createContentPage } from "../../../showcase/src/document/contentDocument";
import { createBootstrapBlock } from "../../../src/blocks/bootstrap/bootstrapRegistry";

test('an empty embed uses a static placeholder without browser diagnostics', async ({ page }) => {
    const diagnostics: string[] = [];
    page.on('console', message => {
        if (message.type() === 'warning' || message.type() === 'error') diagnostics.push(message.text());
    });
    page.on('pageerror', error => diagnostics.push(error.message));
    const embed = createBootstrapBlock('Embed', 'empty-embed');
    embed.props.src = '';
    embed.props.title = 'Empty media';
    const document = { version: 1, pages: [createContentPage('embed-page', 'Embed safety', [embed])] };
    await page.goto('/');
    await page.getByLabel('Import JSON file', { exact: true }).setInputFiles({
        name: 'embed.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(document)),
    });
    const frame = page.getByRole('img', { name: 'Empty media', exact: true });
    await expect(frame).toHaveCount(1);
    await expect(frame).not.toHaveAttribute('src');
    await expect(page.locator('iframe')).toHaveCount(0);
    await expect(frame).toHaveCSS('width', '300px');
    await expect(frame).toHaveCSS('height', '150px');
    // Exercise the screenshot path used by the full editor visual matrix.
    await page.screenshot();
    expect(diagnostics).toEqual([]);
});
