import { expect } from '@playwright/test';
import { selectCanvasWidth } from '../support/canvas-width.js';
import { test } from '../support/test.js';

test('page root settings persist while Elements contains only children at every canvas size', async ({page},info) => {
    test.setTimeout(90000);
    await page.setViewportSize({width:1600,height:1000});
    await page.goto('http://127.0.0.1:4286');
    const elements=page.getByRole('navigation',{name:'Elements tree',exact:true});
    await expect(elements.locator('[data-outline-collection]')).toHaveCount(0);
    await expect(elements.locator('[data-outline-block]').first()).toBeVisible();
    await expect(elements.getByRole('button',{name:'Add element',exact:true})).toBeVisible();
    await expect(page.getByRole('textbox',{name:'Page name',exact:true})).toBeHidden();
    await page.getByRole('tab',{name:'Settings',exact:true}).click();
    const settings=page.getByRole('group',{name:'Page settings',exact:true});
    await settings.getByRole('textbox',{name:'Page name',exact:true}).fill('Root settings retained');
    await settings.getByRole('combobox',{name:'Page container',exact:true}).selectOption('md');
    await settings.getByRole('combobox',{name:'Page padding',exact:true}).selectOption('4');
    await settings.getByRole('combobox',{name:'Page background',exact:true}).selectOption('secondary');
    const originalCount=await elements.locator('[data-outline-block]').count();
    for (const width of [375,576,768,992,1200,1400]) {
        await selectCanvasWidth(page,width);
        const root=page.locator('[data-content-page]');
        await expect(root).toHaveClass(/container-md/);
        await expect(root).toHaveClass(/p-4/);
        await expect(root).toHaveClass(/bg-secondary/);
        await expect(elements.locator('[data-outline-block]')).toHaveCount(originalCount);
        await expect(page.locator('.content-editor-inspector').getByRole('textbox',{name:'Page name',exact:true})).toHaveCount(0);
    }
    await page.reload();
    await page.getByRole('tab',{name:'Settings',exact:true}).click();
    await expect(settings.getByRole('textbox',{name:'Page name',exact:true})).toHaveValue('Root settings retained');
    await expect(settings.getByRole('combobox',{name:'Page container',exact:true})).toHaveValue('md');
    await expect(settings.getByRole('combobox',{name:'Page padding',exact:true})).toHaveValue('4');
    await expect(settings.getByRole('combobox',{name:'Page background',exact:true})).toHaveValue('secondary');
    await expect(settings.getByRole('combobox',{name:'Current page',exact:true})).toHaveCount(0);
    await expect(settings.getByRole('toolbar',{name:'Page actions',exact:true})).toHaveCount(0);
    await info.attach('page-settings', {body:await page.screenshot(),contentType:'image/png'});
    await page.getByRole('button',{name:'Preview',exact:true}).click();
    await page.getByRole('tab',{name:'Settings',exact:true}).click();
    await expect(settings.getByRole('textbox',{name:'Page name',exact:true})).toBeDisabled();
});
