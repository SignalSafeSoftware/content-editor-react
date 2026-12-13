import { expect } from '@playwright/test';
import { overlayEditors, overlayWidths } from '../support/overlay-browser.js';
import { selectCanvasChoice } from '../support/canvas-menu.js';
import { selectCanvasWidth } from '../support/canvas-width.js';
import { appendFixture } from '../support/editor-fixtures.js';
import { test } from '../support/test.js';

const id = (n: number) => `00000000-0000-4000-8000-${String(70000+n).padStart(12,'0')}`;
const fixture = [
    {type:'Group',props:{id:id(0),cssClasses:'d-flex flex-column gap-3'}},
    {type:'Dropdown',props:{id:id(1),parentId:id(0),text:'Plain options'}},
    {type:'Dropdown',props:{id:id(2),parentId:id(0),text:'Split options',split:true,cssClasses:'align-self-start'}},
    {type:'ButtonGroup',props:{id:id(3),parentId:id(0),cssClasses:'align-self-start'}},
    {type:'Button',props:{id:id(4),parentId:id(3),text:'Grouped action'}},
    {type:'Dropdown',props:{id:id(5),parentId:id(3),text:'Grouped options'}},
    {type:'Navbar',props:{id:id(6),parentId:id(0),expand:'lg',cssClasses:'bg-primary',colorMode:'dark'}},
    {type:'NavbarToggle',props:{id:id(14),parentId:id(6)}},
    {type:'NavbarCollapse',props:{id:id(13),parentId:id(6)}},
    {type:'Nav',props:{id:id(7),parentId:id(13),navbar:true}},
    {type:'Dropdown',props:{id:id(8),parentId:id(7),text:'Navbar options',nav:true}},
    {type:'Nav',props:{id:id(9),parentId:id(0),variant:'tabs'}},
    {type:'Dropdown',props:{id:id(10),parentId:id(9),text:'Tab options',nav:true}},
    {type:'Nav',props:{id:id(11),parentId:id(0),variant:'pills',cssClasses:'flex-column'}},
    {type:'Dropdown',props:{id:id(12),parentId:id(11),text:'Vertical options',nav:true}},
    {type:'Group',props:{id:id(15),parentId:id(0),cssClasses:'dropdown'}},
    {type:'Text',props:{id:id(16),parentId:id(15),text:'Ordinary dropdown wrapper',element:'p',format:'plain'}},
    ...[1,2,5,8,10,12].map((owner,n)=>({type:'DropdownItem',props:{id:id(20+n),parentId:id(owner),text:`Choice ${n+1}`}})),
];
for (const editor of overlayEditors) for (const theme of ['Sandstone','Darkly']) test(`${editor.name}: ${theme} dropdown editing guides follow visible controls at every width`, async ({page}) => {
    test.setTimeout(90000);
    await page.setViewportSize({width:1600,height:1000});
    await page.goto(editor.url);
    await appendFixture(page,fixture,true);
    await expect(page.locator('.content-authoring-canvas button.dropdown-toggle').filter({hasText:'Plain options'})).toHaveCount(1);
    await selectCanvasChoice(page,'Theme',theme);
    const canvas = page.locator('.content-authoring-canvas');
    const controls = canvas.locator('[data-content-edit-guide]');
    for (const width of overlayWidths) {
        await selectCanvasWidth(page,width);
        const navbarToggle = canvas.locator('.navbar-toggler');
        const navbarControl = canvas.locator(`[data-block-id="${id(8)}"] .dropdown-toggle`);
        if (await navbarToggle.isVisible() && !await navbarControl.isVisible()) await navbarToggle.click();
        await expect(controls).toHaveCount(7);
        for (const control of await controls.all()) {
            await expect(control).toBeVisible();
            await expect(control).toHaveCSS('outline-style','dashed');
            await expect(control).toHaveCSS('outline-width','1px');
            await expect(control).toHaveCSS('outline-offset','0px');
        }
        const root = canvas.locator(`[data-block-id="${id(1)}"]`);
        const toggle = root.locator('.dropdown-toggle');
        await toggle.hover();
        await expect(root).toHaveCSS('outline-style','none');
        await expect(toggle).toHaveCSS('outline-style','dashed');
        await toggle.focus();
        await toggle.press('ArrowLeft');
        await expect(toggle).toBeFocused();
        await expect(toggle).toHaveCSS('outline-style','solid');
        await toggle.press('ArrowDown');
        await expect(root.locator('.dropdown-menu')).toBeVisible();
        await expect(root).toHaveCSS('outline-style','none');
        await toggle.press('Escape');
        await page.locator(`[data-outline-block="${id(1)}"]`).click();
        await expect(root).toHaveAttribute('data-selected','true');
        await expect(toggle).toHaveCSS('outline-style','solid');
        await expect(toggle).toHaveCSS('outline-width','2px');
        await expect(root).toHaveCSS('outline-style','none');
        await page.locator('.editor-selection-path .editor-path-link').first().click();
    }
    await page.locator(`[data-outline-block="${id(15)}"]`).click();
    await expect(canvas.locator(`[data-block-id="${id(15)}"]`)).toHaveCSS('outline-style','solid');
    await page.getByRole('button',{name:'Preview',exact:true}).click();
    await expect(controls).toHaveCount(0);
    for (const toggle of await canvas.locator('.dropdown-toggle').all()) await expect(toggle).toHaveCSS('outline-style','none');
});
