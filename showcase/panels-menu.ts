import type { Page } from '@playwright/test';
export async function openPanelsMenu(page: Page) {
    const layout=page.getByRole('toolbar').getByRole('button',{name:'Layout',exact:true});
    if (await layout.getAttribute('aria-expanded')!=='true') await layout.click();
    const panels=page.getByRole('menu',{name:'Layout',exact:true}).getByRole('menuitem',{name:'Panels',exact:true});
    if (await panels.getAttribute('aria-expanded')!=='true') await panels.click();
    return page.getByRole('menu',{name:'Panels',exact:true});
}
