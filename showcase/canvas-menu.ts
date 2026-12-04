import { expect, type Page } from '@playwright/test';

/** The canonical gallery owns canvas preferences in Layout, shared with site preferences. */
export async function openCanvasSettings(page: Page, section: 'Theme' | 'Variant' | 'Width' = 'Theme') {
    await page.getByRole('tab', {name:'Canvas',exact:true}).click();
    const layout = page.getByRole('button', {name:'Layout',exact:true});
    if (await layout.getAttribute('aria-expanded') !== 'true') await layout.click();
    const name = `Canvas ${section.toLowerCase()}`;
    await page.getByRole('menuitem', {name,exact:true}).click();
    return page.getByRole('menu', {name,exact:true});
}
export async function selectCanvasChoice(page: Page, section: 'Theme' | 'Variant' | 'Width', choice: string) {
    const menu = await openCanvasSettings(page, section);
    await menu.getByRole('menuitemradio', {name:choice,exact:true}).click();
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
    await expectCanvasChoices(page, {[section]:choice});
}
export async function expectCanvasChoices(page: Page, choices: Readonly<Partial<Record<'Theme' | 'Variant' | 'Width', string>>>) {
    expect(Object.keys(choices).length).toBeGreaterThan(0);
    for (const section of ['Theme','Variant','Width'] as const) {
        const choice = choices[section];
        if (choice !== undefined) {
            const menu = await openCanvasSettings(page, section);
            await expect(menu.getByRole('menuitemradio',{name:choice,exact:true})).toHaveAttribute('aria-checked','true');
            await page.keyboard.press('Escape');
            await page.keyboard.press('Escape');
        }
    }
}
