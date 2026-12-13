import { expect, type Page } from '@playwright/test';
import { overlayWidths } from '../support/overlay-browser.js';
import { EDITOR_THEMES } from "../../../src/appearance/editorThemes";
import { BOOTSTRAP_BLOCK_TYPES, type BootstrapBlock } from "../../../src/blocks/bootstrap/bootstrapRegistry";
import { componentGuideBatches, componentGuideFixture } from '../../fixtures/component-guides.js';
import { selectCanvasChoice } from '../support/canvas-menu.js';
import { selectCanvasWidth } from '../support/canvas-width.js';
import { inspectComponentGuides } from '../support/component-guide-inspection.js';
import { appendFixture, readEditorSource } from '../support/editor-fixtures.js';
import { selectSiteChoice } from '../support/site-menu.js';
import { test } from '../support/test.js';

async function clearSelection(page: Page) {
    await page.locator('.editor-selection-path .editor-path-link').first().click();
    await page.mouse.move(0,0);
}
async function resetTabs(page: Page, batch: readonly BootstrapBlock[]) {
    for (const toggle of await page.locator('.content-authoring-canvas .navbar-toggler:visible').all()) {
        if (await toggle.getAttribute('aria-expanded') === 'false') await toggle.click();
    }
    for (const block of batch.filter(item=>item.type==='Accordion')) {
        const header = page.locator(`.content-authoring-canvas [data-block-id="${block.props.id}"] .accordion-button`).first();
        if (await header.getAttribute('aria-expanded') === 'false') await header.click();
    }
    for (const block of batch.filter(item=>item.type==='Tabs'||item.type==='TabContainer')) {
        await page.locator(`.content-authoring-canvas [data-block-id="${block.props.id}"]`).getByRole('tab').first().click();
    }
    await expect(page.locator('.content-authoring-canvas .collapsing')).toHaveCount(0);
    await clearSelection(page);
}
async function inspectFocus(page: Page) {
    const candidate = page.locator('.content-authoring-canvas [data-content-edit-guide]')
        .locator('button:not(:disabled),input:not(:disabled)').first();
    const ownControl = page.locator('.content-authoring-canvas button[data-content-edit-guide]:not(:disabled)').first();
    const control = await candidate.count() ? candidate : ownControl;
    await expect(control).toBeVisible();
    await control.focus(); await control.press('Tab'); await page.keyboard.press('Shift+Tab');
    await expect(control).toBeFocused();
    const indicator = await control.evaluate(node => {
        const surface = node.closest('[data-content-edit-guide],[data-block-id]');
        if (!surface) throw new Error('Missing focus surface');
        const css=getComputedStyle(surface); return {style:css.outlineStyle,width:parseFloat(css.outlineWidth),visible:node.matches(':focus-visible')};
    });
    expect(indicator).toMatchObject({style:'solid',visible:true});
    expect(indicator.width).toBeGreaterThanOrEqual(2);
    for (const input of await page.locator('.content-authoring-canvas .btn-check').all()) {
        await input.focus();
        await input.press('ArrowLeft');
        await expect(input).toBeFocused();
        const label = input.locator('xpath=following-sibling::label');
        await expect(label).toHaveCSS('outline-style', 'solid');
        await expect(label).toHaveCSS('outline-width', '2px');

    }
    await clearSelection(page);
}
async function selectionFrame(page: Page, block: BootstrapBlock) {
    await page.locator(`[data-outline-block="${block.props.id}"]`).click();
    const owner=page.locator(`.content-authoring-canvas [data-block-id="${block.props.id}"]`);
    await expect(owner).toHaveAttribute('data-selected','true');
    const frame = await owner.evaluate(node=>{
        const css=getComputedStyle(node),after=getComputedStyle(node,'::after');
        return {outline:css.outlineStyle,content:after.content,style:after.borderTopStyle,width:after.borderTopWidth,color:after.borderTopColor,left:after.left,right:after.right};
    });
    expect(frame).toMatchObject({outline:'none',style:'solid',width:'2px'});
    await clearSelection(page);
    return frame;
}
async function checkOpenSurfaces(page: Page, batch: readonly BootstrapBlock[]) {
    const canvas = page.locator('.content-authoring-canvas');
    const check = async () => {
        await page.mouse.move(0, 0);
        const result = await canvas.evaluate(inspectComponentGuides, batch);
        expect(result.missingControls).toEqual([]);
        expect(result.missingTexts).toEqual([]);
    };
    for (const toggle of await canvas.locator('.navbar-toggler:visible').all()) {
        if (await toggle.getAttribute('aria-expanded') === 'false') await toggle.click();
    }
    for (const button of await canvas.locator('.accordion-header > button:visible').all()) {
        if (await button.getAttribute('aria-expanded') === 'false') await button.click();
        await expect(canvas.locator('.collapsing')).toHaveCount(0);
        await check();
    }
    for (const tab of await canvas.getByRole('tab').all()) {
        if (await tab.isEnabled() && await tab.isVisible()) { await tab.click(); await check(); }
    }
    for (const toggle of await canvas.locator('.dropdown-toggle:visible:not(:disabled)').all()) {
        await toggle.click();
        await expect(canvas.locator('.dropdown-menu.show').first()).toBeVisible();
        await check();
        await toggle.press('Escape');
    }
    await clearSelection(page);
}
async function previewBehavior(page: Page, batch: readonly BootstrapBlock[]) {
    await page.getByRole('button',{name:'Preview',exact:true}).click();
    const canvas=page.locator('.content-authoring-canvas');
    await expect(canvas.locator('[data-content-edit-guide],[data-content-edit-guide-root],[data-content-edit-static],.content-empty-component')).toHaveCount(0);
    expect(await canvas.locator('[data-block-id]').evaluateAll(nodes=>nodes.filter(node=>['dashed','dotted'].includes(getComputedStyle(node).outlineStyle)).length)).toBe(0);
    for (const spinner of await canvas.locator('.spinner-border,.spinner-grow').all()) expect(await spinner.evaluate(node=>getComputedStyle(node).animationName)).not.toBe('none');
    for (const block of batch.filter(item=>item.type==='Carousel')) {
        const carousel=canvas.locator(`[data-block-id="${block.props.id}"]`);
        const active=carousel.locator('.carousel-item:not([hidden])');
        await expect(active).toHaveCount(1);
        const first=await active.getAttribute('data-block-id');
        await carousel.getByRole('button',{name:'Next slide',exact:true}).click();
        await expect(active).not.toHaveAttribute('data-block-id',first ?? '');
    }
    const check=canvas.getByRole('checkbox',{name:'Your choice',exact:true});
    if (await check.count()) { const before=await check.isChecked(); await check.focus(); await check.press('Space'); await expect(check).toBeChecked({checked:!before}); }
    await page.getByRole('button',{name:'Back to editing',exact:true}).click();
}

for (const theme of EDITOR_THEMES) for (const mode of ['light','dark'] as const) test(`${theme} ${mode}: complete catalog edit guides are independent of site appearance at six sizes`,async({page,context},info)=>{
    test.setTimeout(240000);
    expect(new Set(componentGuideFixture.map(block=>block.type))).toEqual(new Set(BOOTSTRAP_BLOCK_TYPES));
    const alternate=await context.newPage(); const pages=[page,alternate];
    for (const [index,host] of pages.entries()) {
        await host.setViewportSize({width:1600,height:1000}); await host.goto('http://127.0.0.1:4286');
        await selectSiteChoice(host,index===0?theme:(theme==='Sandstone'?'Darkly':'Sandstone'));
        await selectCanvasChoice(host,'Theme',theme);
        await selectCanvasChoice(host,'Variant',mode==='dark'?'Dark':'Light');
    }
    for (const [batchIndex,batch] of componentGuideBatches.entries()) {
        const original: unknown[]=[];
        for (const host of pages) { await appendFixture(host,batch,true); original.push(await readEditorSource(host)); }
        for (const width of overlayWidths) {
            const snapshots=[];
            for (const host of pages) {
                await selectCanvasWidth(host,width); await resetTabs(host,batch);
                const result=await host.locator('.content-authoring-canvas').evaluate(inspectComponentGuides,batch);
                expect(result.missingControls).toEqual([]); expect(result.missingTexts).toEqual([]);
                expect(result.overlaps).toEqual([]); expect(result.movingGuides).toEqual([]);
                expect(result.signatures).toHaveLength(batch.length);
                expect(result.markers.every(marker=>marker.outline==='dashed'&&marker.width==='1px')).toBe(true);
                snapshots.push(result);
                await inspectFocus(host); await checkOpenSurfaces(host,batch);
            }
            expect(snapshots[1].signatures).toEqual(snapshots[0].signatures);
            expect(snapshots[1].markers).toEqual(snapshots[0].markers);
            expect(snapshots[1].emptySurfaces).toEqual(snapshots[0].emptySurfaces);
            for (const block of batch.filter(item=>item.type==='Row'||item.type==='Column')) expect(await selectionFrame(alternate,block)).toEqual(await selectionFrame(page,block));
        }
        for (const [index,host] of pages.entries()) { await previewBehavior(host,batch); expect(await readEditorSource(host)).toEqual(original[index]); }
        await info.attach(`catalog-${batchIndex}`,{body:JSON.stringify({theme,mode,types:batch.map(block=>block.type),widths:overlayWidths}),contentType:'application/json'});
    }
    await alternate.close();
});
