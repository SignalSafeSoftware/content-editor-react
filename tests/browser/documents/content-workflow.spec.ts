import { expect } from '@playwright/test';
import { createBootstrapBlock } from "../../../src/blocks/bootstrap/bootstrapRegistry";
import { selectCanvasWidth } from '../support/canvas-width.js';
import { appendFixture, readEditorSource } from '../support/editor-fixtures.js';
import { test } from '../support/test.js';
const row='00000000-0000-4000-8000-000000087001';
const column='00000000-0000-4000-8000-000000087002';
const text='00000000-0000-4000-8000-000000087003';
test('explicit Save draft and Cancel retain text and responsive layout across reopening and all canvas sizes',async({page},info)=>{
    test.setTimeout(90000);await page.setViewportSize({width:1600,height:1000});
    await page.goto('http://127.0.0.1:4286');
    const heading=createBootstrapBlock('Text',text,column);heading.props.text='Explicitly saved text';
    await appendFixture(page,[createBootstrapBlock('Row',row),createBootstrapBlock('Column',column,row),heading],true);
    await expect(page.locator(`[data-block-id="${text}"]`)).toBeVisible();
    await expect(page.getByRole('button',{name:'Cancel',exact:true})).toBeDisabled();
    const checkpoint=await readEditorSource(page);
    await page.getByRole('button',{name:'Save draft',exact:true}).click();
    await page.locator(`[data-block-id="${text}"]`).click();
    await page.locator('.content-inline-editor [contenteditable=true]').first().fill('Work in progress after the checkpoint');
    await page.getByRole('button',{name:'Done editing',exact:true}).click();
    await page.locator(`[data-outline-block="${column}"]`).click();
    await page.getByRole('spinbutton',{name:'Desktop width (out of 12)',exact:true}).fill('4');
    await page.getByRole('spinbutton',{name:'Mobile width (out of 12)',exact:true}).fill('6');
    await page.reload();
    await expect(page.locator(`[data-block-id="${text}"]`)).toHaveText('Work in progress after the checkpoint');
    for (const width of [375,576,768,992,1200,1400]) {
        await selectCanvasWidth(page,width);
        const ratio=await page.locator(`[data-block-id="${column}"]`).evaluate((node,row)=>node.getBoundingClientRect().width/(document.querySelector(`[data-block-id="${row}"]`)?.getBoundingClientRect().width ?? 1),row);
        expect(ratio).toBeCloseTo(width<768 ? .5 : 1/3,2);
    }
    page.once('dialog',dialog=>dialog.accept());
    await page.getByRole('button',{name:'Cancel',exact:true}).click();
    expect(await readEditorSource(page)).toEqual(checkpoint);
    await page.reload();expect(await readEditorSource(page)).toEqual(checkpoint);
    for (const width of [375,576,768,992,1200,1400]) {
        await selectCanvasWidth(page,width);
        const ratio=await page.locator(`[data-block-id="${column}"]`).evaluate((node,row)=>node.getBoundingClientRect().width/(document.querySelector(`[data-block-id="${row}"]`)?.getBoundingClientRect().width ?? 1),row);
        expect(ratio).toBeCloseTo(width<768 ? 1 : .5,2);
    }
    await page.getByRole('button',{name:'Templates',exact:true}).click();
    await page.getByRole('menuitem',{name:'Two column',exact:true}).click();
    await page.getByRole('button',{name:'Review',exact:true}).click();
    const review=page.getByRole('dialog',{name:'Review content',exact:true});
    await expect(review).toContainText('Two column');
    await review.getByRole('button',{name:'Preview Two column',exact:true}).click();
    await expect(page.getByRole('button',{name:'Back to editing',exact:true})).toBeVisible();
    await page.getByRole('button',{name:'Back to editing',exact:true}).click();
    await info.attach('content-command-bar',{body:await page.screenshot(),contentType:'image/png'});
});
