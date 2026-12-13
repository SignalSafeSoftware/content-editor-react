import { expect, type Locator, type Page } from '@playwright/test';
import { expectUnclipped, overlayEditors, overlayWidths, prepareOverlays } from '../support/overlay-browser.js';
import { EDITOR_THEMES } from "../../../src/appearance/editorThemes";
import { openCanvasSettings, selectCanvasChoice } from '../support/canvas-menu.js';
import { selectCanvasWidth } from '../support/canvas-width.js';
import { openPanelsMenu } from '../support/panels-menu.js';
import { selectSiteChoice } from '../support/site-menu.js';
import { test } from '../support/test.js';
import { expectReadableText } from '../support/text-contrast.js';

async function expectToggleStates(toggle: Locator) {
    await expectReadableText(toggle);
    await toggle.hover();
    await expectReadableText(toggle);
    await toggle.focus();
    await expectReadableText(toggle);
}

async function expectMenuStates(item: Locator) {
    await item.scrollIntoViewIfNeeded();
    await expect(item).toBeVisible();
    await expectReadableText(item);
    await item.hover();
    await expectReadableText(item);
    await item.press('ArrowDown');
    await item.focus();
    await expect(item).toBeFocused();
    await expectReadableText(item);
}

async function expectSubmenu(page: Page, menuName: 'Layout', section: string) {
    const toggle = page.getByRole('button', {name: menuName, exact: true});
    await expectToggleStates(toggle);
    await toggle.click();
    await expectReadableText(toggle);
    const root = page.getByRole('menu', {name: menuName, exact: true});
    const owner = root.getByRole('menuitem', {name: section, exact: true});
    await expectUnclipped(root);
    await expectMenuStates(owner);
    await owner.press('ArrowRight');
    const submenu = root.getByRole('menu', {name: section, exact: true});
    await expectUnclipped(submenu);
    if (section === 'Theme') await expect(submenu.getByRole('menuitemradio')).toHaveCount(EDITOR_THEMES.length);
    if (section === 'Width') await expect(submenu.getByRole('menuitemradio')).toHaveCount(overlayWidths.length + 1);
    if (section === 'Variant') await expect(submenu.getByRole('menuitemradio')).toHaveCount(2);
    const selected = submenu.getByRole('menuitemradio', {checked: true});
    await expect(selected).toHaveCount(1);
    await expect(selected.locator('.editor-menu-check svg')).toHaveCount(1);
    // Read every option, then cover hover and keyboard focus on the selected option.
    for (const choice of await submenu.getByRole('menuitemradio').all()) {
        await choice.scrollIntoViewIfNeeded();
        await expectReadableText(choice);
    }
    await expectMenuStates(selected);
    await selected.press('Escape');
    await expect(submenu).toBeHidden();
    await expect(owner).toBeFocused();
    await owner.press('Escape');
    await expect(root).toBeHidden();
    await expect(toggle).toBeFocused();
    await expectReadableText(toggle);
}

for (const editor of overlayEditors) for (const theme of EDITOR_THEMES) {
    test(`${editor.name}: ${theme} dropdowns remain readable and unclipped in both modes at every width`, async ({page}, info) => {
        test.setTimeout(240000);
        await prepareOverlays(page, editor, theme);
        for (const mode of ['Light', 'Dark']) {
            await selectSiteChoice(page, mode);
            await selectCanvasChoice(page, 'Variant', mode);
            for (const width of overlayWidths) {
                await selectCanvasWidth(page, width);
                for (const section of ['Theme','Variant','Width'] as const) {
                    const fields=await openCanvasSettings(page,section);
                    for (const field of await fields.getByRole('menuitemradio').all()) {
                        await expectReadableText(field); await field.focus(); await expect(field).toBeFocused();
                    }
                    await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
                }
                await page.getByRole('tab', {name:'Canvas',exact:true}).click();
                const panels = page.getByRole('button', {name: 'Layout', exact: true});
                await expectToggleStates(panels);
                await openPanelsMenu(page);
                await expectReadableText(panels);
                const panelMenu = page.getByRole('menu', {name: 'Panels', exact: true});
                await expectUnclipped(panelMenu);
                for (const item of await panelMenu.getByRole('menuitemcheckbox').all()) {
                    await expect(item).toHaveAttribute('aria-checked', 'true');
                    await expect(item.locator('.editor-menu-check svg')).toHaveCount(1);
                    await expectMenuStates(item);
                }
                await panels.press('Escape');
                {
                    const dataToggle = page.getByRole('button', {name: 'Data', exact: true});
                    await expectToggleStates(dataToggle);
                    await dataToggle.click();
                    await expectReadableText(dataToggle);
                    const data = page.getByRole('menu', {name: 'Data', exact: true});
                    await expectUnclipped(data);
                    for (const item of await data.getByRole('menuitem').all()) await expectMenuStates(item);
                    await page.keyboard.press('Escape');
                }
                for (const section of ['Theme', 'Variant']) await expectSubmenu(page, 'Layout', section);
                const toggle = page.locator('.content-authoring-canvas .dropdown-toggle');
                await expectToggleStates(toggle);
                await toggle.press('ArrowDown');
                await expectReadableText(toggle);
                const menu = page.locator('.content-authoring-canvas .dropdown-menu.show');
                await expectUnclipped(menu);
                await expectMenuStates(menu.getByText('First item', {exact: true}));
                await page.keyboard.press('Escape');
            }
        }
        await openCanvasSettings(page);
        await info.attach('readable-canvas-settings', {body: await page.screenshot(), contentType: 'image/png'});
    });
}
