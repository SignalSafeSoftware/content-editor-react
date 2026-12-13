import type { Page } from '@playwright/test';
export async function pickerButton(page: Page, name: string) {
 const dialog=page.getByRole('dialog',{name:'Add element',exact:true});
 const item=dialog.getByRole('button',{name,exact:true,includeHidden:true});
 const tabId=await item.evaluate(el=>el.closest('[role="tabpanel"]')?.getAttribute('aria-labelledby'));
 if(!tabId)throw new Error(`Missing picker category for ${name}`);
 await dialog.locator(`[id=${JSON.stringify(tabId)}]`).click();
 return dialog.getByRole('button',{name,exact:true});
}
