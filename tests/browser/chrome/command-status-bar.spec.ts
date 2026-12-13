import { expect, type Page } from '@playwright/test';
import { overlayEditors, overlayWidths } from '../support/overlay-browser.js';
import { EDITOR_THEMES } from "../../../src/appearance/editorThemes";
import { selectCanvasWidth } from '../support/canvas-width.js';
import { appendFixture } from '../support/editor-fixtures.js';
import { selectSiteChoice } from '../support/site-menu.js';
import { test } from '../support/test.js';
import { expectReadableBorder, expectReadableText } from '../support/text-contrast.js';
import { COMMAND_HEIGHT, expectTabRow, expectToolbarGeometry } from '../support/toolbar-geometry';

const id = (index: number) => `00000000-0000-4000-8000-${String(98000 + index).padStart(12,'0')}`;
const fixture = [
    ...Array.from({length:5},(_,index)=>({type:'Group',props:{id:id(index),...(index ? {parentId:id(index-1)} : {})}})),
    {type:'Text',props:{id:id(5),parentId:id(4),text:'Scrolling content. '.repeat(450),element:'p',format:'plain'}},
    {type:'Text',props:{id:id(6),text:'W'.repeat(240),element:'p',format:'plain',cssClasses:'text-nowrap'}},
];
async function focusByKeyboard(page: Page, selector: string) {
    const target=page.locator(selector);
    await target.focus(); await target.press('Tab'); await page.keyboard.press('Shift+Tab');
    await expect(target).toBeFocused();
    await expect(target).toHaveCSS('outline-style','solid');
    expect(await target.evaluate(node=>parseFloat(getComputedStyle(node).outlineWidth))).toBeGreaterThanOrEqual(2);
}
for (const theme of EDITOR_THEMES) for (const mode of ['Light','Dark']) test(`${theme} ${mode}: compact commands and page footers remain usable at all six widths`,async({page},info)=>{
    test.setTimeout(180000);
    await page.setViewportSize({width:1600,height:1000});
    for (const editor of overlayEditors) {
        await page.goto(editor.url);
        await selectSiteChoice(page,theme); await selectSiteChoice(page,mode);
        await page.setViewportSize({width:1280,height:720});
        await expectToolbarGeometry(page,COMMAND_HEIGHT); await expectTabRow(page,mode==='Dark');
        await page.setViewportSize({width:1600,height:1000});
        await page.getByRole('button',{name:'Save draft',exact:true}).click();
        await appendFixture(page,fixture,true);
        const command=page.locator('.content-editor-toolbar');
        for (const name of ['Templates','Review','Save draft','Cancel']) await expect(command.getByRole('button',{name,exact:true})).toBeVisible();
        for (const name of ['Preview','Review','Save draft','Cancel']) {
            const button=command.getByRole('button',{name,exact:true});
            await expect(button).toBeEnabled();
            if (name!=='Review') await expect(button).toHaveClass(/btn-outline-secondary/);
            await page.mouse.move(1,1); await expectReadableText(button);
            if (name!=='Review') await expectReadableBorder(button);
            await button.hover(); await expectReadableText(button);
            await page.mouse.down();
            try { await expectReadableText(button); }
            finally { await page.mouse.move(1,1); await page.mouse.up(); }
            await button.focus(); await button.press('Tab'); await page.keyboard.press('Shift+Tab');
            await expect(button).toBeFocused(); await expect(button).toHaveCSS('outline-style','solid');
            await expectReadableText(button); await button.evaluate(node=>{if (node instanceof HTMLElement) node.blur();});
        }
        const layout=command.getByRole('button',{name:'Layout',exact:true});
        await expect(layout).toHaveClass(/btn-outline-secondary/);
        await expectReadableText(layout);
        await layout.hover();
        await expectReadableText(layout);
        await layout.focus(); await layout.press('ArrowDown');
        const layoutMenu=page.getByRole('menu',{name:'Layout',exact:true});
        const panels=layoutMenu.getByRole('menuitem',{name:'Panels',exact:true});
        await panels.focus(); await panels.press('ArrowRight');
        await expect(layoutMenu.getByRole('menu',{name:'Panels',exact:true})).toBeVisible();
        await page.keyboard.press('Escape'); await expect(panels).toBeFocused();
        await page.keyboard.press('Escape'); await expect(layout).toBeFocused();
        await expect(layout).toHaveCSS('outline-style','solid');
        const data=command.getByRole('button',{name:'Data',exact:true});
        if (await data.count()) {
            await data.click();
            await expectReadableText(page.getByRole('menu',{name:'Data',exact:true}).getByRole('menuitem',{name:'Export JSON',exact:true}));
            await data.press('Escape'); await expect(data).toBeFocused();
        }
        for (const name of ['Undo','Redo']) {
            const button=command.getByRole('button',{name,exact:true});
            await expect(button).toHaveText(''); await expect(button.locator('svg')).toHaveCount(1);
            await expect(button).toHaveAttribute('title',new RegExp(name));
        }
        await expect(command.getByRole('button',{name:'Undo',exact:true})).toBeEnabled();
        await expect(command.getByRole('button',{name:'Redo',exact:true})).toBeDisabled();
        expect(await command.getByRole('button',{name:'Redo',exact:true}).evaluate(node=>Number(getComputedStyle(node).opacity))).toBeLessThan(1);
        await focusByKeyboard(page,'.content-editor-toolbar button[aria-label="Undo"]');
        await command.getByRole('button',{name:'Undo',exact:true}).click();
        await expect(page.locator(`.content-authoring-canvas [data-block-id="${id(5)}"]`)).toHaveCount(0);
        await command.getByRole('button',{name:'Redo',exact:true}).click();
        await expect(page.locator(`.content-authoring-canvas [data-block-id="${id(5)}"]`)).toHaveCount(1);
        const status=page.locator('.editor-canvas-statusbar');
        const footer=page.locator('.editor-page-statusbar');
        const scroll=page.locator('.editor-canvas-scroll');
        await expect(page.locator('.editor-page-statusbar').locator('.editor-canvas-statusbar')).toHaveCount(1);
        expect(await status.evaluate(node=>Boolean(node.closest('.editor-canvas-viewport, .content-editor-columns')))).toBe(false);
        for (const name of ['Settings','Source','Canvas']) {
            await page.getByRole('tab',{name,exact:true}).click();
            await expect(status).toBeVisible();
        }
        for (const width of overlayWidths) {
            await selectCanvasWidth(page,width);
            await page.locator(`[data-outline-block="${id(5)}"]`).click();
            await expect(status.locator('[aria-current="location"]')).toHaveAccessibleName('Text');
            await status.scrollIntoViewIfNeeded();
            const before=await footer.boundingBox(), viewport=await scroll.boundingBox();
            if (!before || !viewport) throw new Error('Missing canvas/status geometry');
            expect(before.x).toBe(0);
            expect(before.width).toBe(await page.evaluate(()=>innerWidth));
            expect(before.y+before.height).toBe(await page.evaluate(()=>innerHeight));
            expect(await scroll.evaluate(node=>node.scrollHeight>node.clientHeight)).toBe(true);
            // Native authored widgets may own inner scrolling; a wider canvas must overflow this viewport.
            if (width > await scroll.evaluate(node=>node.clientWidth)) expect(await scroll.evaluate(node=>node.scrollWidth>node.clientWidth)).toBe(true);
            await scroll.evaluate(node=>{node.scrollTop=node.scrollHeight;node.scrollLeft=node.scrollWidth;});
            const after=await footer.boundingBox();
            expect(after?.x).toBe(before.x); expect(after?.y).toBe(before.y);
            const bar=page.getByRole('scrollbar',{name:'Canvas horizontal scroll',exact:true});
            if (await bar.count()) {
                const box=await bar.boundingBox();
                if (!box) throw new Error('Missing horizontal scrollbar');
                expect(box.y+box.height).toBeLessThanOrEqual(before.y+1);
                await bar.focus(); await bar.press('Home'); await expect(bar).toHaveCSS('outline-style','solid');
            }
            const ancestors=status.locator('summary');
            await ancestors.focus(); await ancestors.press('Enter');
            const menu=status.locator('.editor-path-menu');
            await expect(menu).toBeVisible();
            const menuBox=await menu.boundingBox();
            if (!menuBox) throw new Error('Missing ancestor menu');
            expect(menuBox.y+menuBox.height).toBeLessThanOrEqual(before.y+1);
            await ancestors.press('Tab');
            await expect(menu.getByRole('button').first()).toBeFocused();
            await page.keyboard.press('Enter');
            await expect(status.locator('[aria-current="location"]')).toBeFocused();
            await expect(status.locator('[aria-current="location"]')).toHaveAccessibleName('Group');
            await expect(status.locator('[aria-current="location"]')).toHaveCSS('outline-style','solid');
        }
        await command.getByRole('button',{name:'Keyboard shortcuts',exact:true}).click();
        const dialog=page.getByRole('dialog',{name:'Keyboard shortcuts',exact:true});
        await expect(dialog).toBeVisible(); await dialog.getByRole('button',{name:'Close',exact:true}).last().click();
        await expect(command.getByRole('button',{name:'Keyboard shortcuts',exact:true})).toBeFocused();
        await command.getByRole('button',{name:'Preview',exact:true}).click();
        for (const path of await status.locator('.editor-path-link').all()) await expect(path).toBeDisabled();
        await expect(command.getByRole('button',{name:'Undo',exact:true})).toBeDisabled();
        await command.getByRole('button',{name:'Back to editing',exact:true}).click();
        await info.attach(`${editor.name}-command-status`,{body:await page.screenshot(),contentType:'image/png'});
    }
});
