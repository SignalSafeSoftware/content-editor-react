import { expect, type Locator, type Page } from '@playwright/test';
import { overlayEditors } from '../support/overlay-browser.js';
import { EDITOR_THEMES } from "../../../src/appearance/editorThemes";
import { EDITOR_VIEWPORT_PRESETS } from "../../../src/editor/chrome/EditorViewportSelect";
import { openCanvasSettings, selectCanvasChoice } from '../support/canvas-menu.js';
import { selectCanvasWidth } from '../support/canvas-width.js';
import { expectReadableControlIcon } from '../support/control-icons.js';
import { appendFixture } from '../support/editor-fixtures.js';
import { selectSiteChoice } from '../support/site-menu.js';
import { test } from '../support/test.js';
import { expectReadableText } from '../support/text-contrast.js';

async function readable(control: Locator) {
    await expect(async () => expectReadableText(control)).toPass({ timeout: 3000 });
}

async function controlStates(page: Page, control: Locator, reverseTabOrder = false) {
    await control.scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0);
    await readable(control);
    await test.step('hover', async () => {
        await control.hover();
        await readable(control);
    });
    await test.step('keyboard focus', async () => {
        await control.focus();
        await control.press(reverseTabOrder ? 'Shift+Tab' : 'Tab');
        await page.keyboard.press(reverseTabOrder ? 'Tab' : 'Shift+Tab');
        await expect(control).toBeFocused();
        await expect(control).toHaveJSProperty('disabled', false);
        await expect
            .poll(() => control.evaluate((node) => node.matches(':focus-visible')))
            .toBe(true);
        await expect
            .poll(() =>
                control.evaluate((node) => {
                    const css = getComputedStyle(node);
                    return (
                        (css.outlineStyle !== 'none' && parseFloat(css.outlineWidth) > 0) ||
                        css.boxShadow !== 'none'
                    );
                })
            )
            .toBe(true);
        await readable(control);
    });
}

for (const editor of overlayEditors)
    for (const theme of EDITOR_THEMES)
        for (const mode of ['Light', 'Dark'] as const)
            for (const { width } of EDITOR_VIEWPORT_PRESETS) {
                test(
                    `${editor.name}: ${theme} ${mode} ${width}px contrast states`,
                    {
                        tag: ['@contrast', '@hover', '@focus', '@selected', '@disabled'],
                        annotation: {
                            type: 'contrast-case',
                            description: JSON.stringify({
                                editor: editor.name,
                                theme,
                                mode,
                                width,
                            }),
                        },
                    },
                    async ({ page }) => {
                        await page.setViewportSize({ width: 1600, height: 1000 });
                        await page.goto(editor.url);
                        await appendFixture(
                            page,
                            [
                                {
                                    type: 'Text',
                                    props: {
                                        id: '00000000-0000-4000-8000-000000099991',
                                        element: 'p',
                                        format: 'plain',
                                        text: 'Editable contrast fixture.',
                                    },
                                },
                            ],
                            true
                        );
                        await selectSiteChoice(page, theme);
                        await selectSiteChoice(page, mode);
                        await selectCanvasChoice(page, 'Theme', theme);
                        await selectCanvasChoice(page, 'Variant', mode);
                        await selectCanvasWidth(page, width);
                        const canvas = page.locator('.content-authoring-canvas');
                        await expect(canvas).toHaveAttribute('data-canvas-theme', theme);
                        await expect
                            .poll(() =>
                                canvas.evaluate((node) =>
                                    Math.round(node.getBoundingClientRect().width)
                                )
                            )
                            .toBe(width);

                        await test.step('selected element and tabs', async () => {
                            const selected = page.locator('[data-outline-block]').first();
                            await selected.click();
                            await expect(selected).toHaveAttribute('aria-pressed', 'true');
                            await controlStates(page, selected);
                            await page.getByRole('tab', { name: 'Settings', exact: true }).click();
                            const tab = page.getByRole('tab', { name: 'Settings', exact: true });
                            await expect(tab).toHaveAttribute('aria-selected', 'true');
                            await controlStates(page, tab);
                            await readable(page.getByRole('tab', { name: 'Canvas', exact: true }));
                        });

                        await test.step('property fields', async () => {
                            for (const section of ['Theme','Variant','Width'] as const) {
                                const settings=await openCanvasSettings(page,section);
                                const choice=settings.getByRole('menuitemradio',{checked:true});
                                // Tab past the final radio choice dismisses its native menu.
                                // Move inward before returning so keyboard focus is measured on a mounted choice.
                                const reverseTabOrder=await choice.evaluate(node=>{
                                    const menu=node.closest('[role=menu]');
                                    const choices=Array.from(menu?.querySelectorAll('[role=menuitemradio]')??[]);
                                    return node===choices.at(-1);
                                });
                                await controlStates(page,choice,reverseTabOrder);
                                await page.keyboard.press('Escape');
                                await page.keyboard.press('Escape');
                            }
                            await page.getByRole('tab', { name: 'Settings', exact: true }).click();
                            const title = page.getByRole('textbox', {
                                name: 'Bootstrap classes',
                                exact: true,
                            });
                            await controlStates(page, title);
                        });

                        await page.getByRole('tab', { name: 'Canvas', exact: true }).click();
                        const add = page
                            .getByRole('button', { name: 'Add element', exact: true })
                            .first();
                        await add.focus();
                        await add.press('Enter');
                        const dialog = page.getByRole('dialog', {
                            name: 'Add element',
                            exact: true,
                        });
                        await expect(dialog).toBeVisible();
                        const close = dialog.locator('.btn-close');
                        await expect(async () => expectReadableControlIcon(close)).toPass({
                            timeout: 3000,
                        });
                        await close.focus();
                        await expect(close).toBeFocused();
                        await expect(async () => expectReadableControlIcon(close)).toPass({
                            timeout: 3000,
                        });
                        await close.hover();
                        await expect(async () => expectReadableControlIcon(close)).toPass({
                            timeout: 3000,
                        });

                        await test.step('picker selected, enabled and disabled controls', async () => {
                            const layout = dialog.getByRole('tab', { name: 'Layout', exact: true });
                            await layout.click();
                            await expect(layout).toHaveAttribute('aria-selected', 'true');
                            await controlStates(page, layout);
                            await controlStates(
                                page,
                                dialog.getByRole('button', { name: 'Row', exact: true })
                            );
                            const disabled = dialog.getByRole('button', {
                                name: 'Column',
                                exact: true,
                            });
                            await disabled.scrollIntoViewIfNeeded();
                            await expect(disabled).toBeDisabled();
                            // Disabled controls retain Bootstrap's opacity, rather than pretending to be enabled.
                            // Their source ink is checked separately; inactive controls are exempt from WCAG text contrast.
                            await readable(disabled);
                            const opacity = await disabled.evaluate((node) =>
                                Number(getComputedStyle(node).opacity)
                            );
                            expect(opacity).toBeGreaterThan(0);
                            expect(opacity).toBeLessThan(1);
                            const bounds = await disabled.boundingBox();
                            if (!bounds) throw new Error('Missing disabled control bounds');
                            await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
                            await readable(disabled);
                            await disabled.evaluate((node) => {
                                if (node instanceof HTMLElement) node.focus();
                            });
                            await expect(disabled).not.toBeFocused();
                            await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
                            await expect(dialog).toBeVisible();
                            await expect(page.locator('[data-outline-block]')).toHaveCount(1);
                        });
                        await page.keyboard.press('Escape');
                        await expect(dialog).toBeHidden();
                        await expect(
                            page.locator('[data-outline-block][aria-pressed=true]')
                        ).toBeFocused();

                        await test.step('dropdown selected choice, hover and keyboard focus', async () => {
                            const layout = page.getByRole('button', {
                                name: 'Layout',
                                exact: true,
                            });
                            await controlStates(page, layout);
                            await layout.click();
                            const root = page.getByRole('menu', { name: 'Layout', exact: true });
                            const variant = root.getByRole('menuitem', {
                                name: 'Variant',
                                exact: true,
                            });
                            await variant.click();
                            const selected = root
                                .getByRole('menu', { name: 'Variant', exact: true })
                                .getByRole('menuitemradio', { name: mode, checked: true });
                            await expect(selected.locator('.editor-menu-check svg')).toHaveCount(1);
                            await readable(selected);
                            await selected.hover();
                            await readable(selected);
                            await selected.focus();
                            await selected.press(mode === 'Dark' ? 'Home' : 'End');
                            await page.keyboard.press(mode === 'Dark' ? 'End' : 'Home');
                            await expect(selected).toBeFocused();
                            await readable(selected);
                            await page.keyboard.press('Escape');
                            await expect(variant).toBeFocused();
                            await page.keyboard.press('Escape');
                            await expect(layout).toBeFocused();
                        });
                    }
                );
            }
