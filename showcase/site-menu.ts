import { expect, type Page } from '@playwright/test';
async function openSiteChoice(page: Page, choice: string) {
    const section=choice==='Light'||choice==='Dark'?'Variant':'Theme';
    const layout=page.getByRole('button',{name:'Layout',exact:true});
    if (await layout.getAttribute('aria-expanded')!=='true') await layout.click();
    await page.getByRole('menu',{name:'Layout',exact:true}).getByRole('menuitem',{name:section,exact:true}).click();
    return page.getByRole('menu',{name:section,exact:true}).getByRole('menuitemradio',{name:choice,exact:true});
}
export async function selectSiteChoice(page: Page, choice: string) {
    await (await openSiteChoice(page,choice)).click();
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
    await expect(page.getByRole('menu',{name:'Layout',exact:true})).toBeHidden();
    await expectSiteChoice(page,choice);
}
export async function expectSiteChoice(page: Page, choice: string) {
    const item=await openSiteChoice(page,choice);
    await expect(item).toHaveAttribute('aria-checked','true');
    await expect(item.locator('.editor-menu-check svg')).toHaveCount(1);
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
}
