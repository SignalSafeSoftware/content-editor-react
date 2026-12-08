import { selectCanvasChoice } from './canvas-menu.js';
import { selectSiteChoice } from './site-menu.js';
import { expect, type Locator, type Page } from '@playwright/test';
import { appendFixture } from './editor-fixtures.js';

export const overlayWidths = [375, 576, 768, 992, 1200, 1400] as const;
export const overlayEditors = [
    { name: 'content', url: 'http://127.0.0.1:4286' },
    
] as const;
export type OverlayEditor = typeof overlayEditors[number];
const id = (index: number) => `00000000-0000-4000-8000-${String(90000 + index).padStart(12, '0')}`;
export const oversizedPopoverId = id(30);
const group = id(1);
const dropdown = id(20);
export const overlayFixture = [
    { type: 'Group', props: { id: group, cssClasses: 'd-flex flex-wrap gap-2', element: 'div' } },
    ...(['start', 'top', 'bottom', 'end'] as const).flatMap((placement, index) => [
        { type: 'Popover', props: { id: id(2 + index), parentId: group, title: 'Popover title', text: 'Editable popover explanation.', triggerText: `Popover ${placement}`, placement, cssClasses: 'w-auto' } },
        { type: 'Tooltip', props: { id: id(10 + index), parentId: group, text: `Tooltip ${placement} explanation`, triggerText: `Tooltip ${placement}`, placement, cssClasses: 'w-auto' } },
    ]),
    { type: 'Dropdown', props: { id: dropdown, text: 'Overlay dropdown', variant: 'primary' } },
    { type: 'DropdownItem', props: { id: id(21), parentId: dropdown, text: 'First item' } },
    { type: 'DropdownItem', props: { id: id(22), parentId: dropdown, text: 'Second item' } },
    { type: 'DropdownItem', props: { id: id(23), parentId: dropdown, text: 'Disabled item', disabled: true } },
    { type: 'Popover', props: { id: oversizedPopoverId, title: 'Wide trigger', text: 'A trigger can exceed the visible canvas width.', triggerText: 'Wide popover', placement: 'end' } },
    { type: 'Modal', props: { id: id(40), title: 'Preview overlay dialog', defaultOpen: true, closeButton: true, scrollable: true } },
    { type: 'Text', props: { id: id(41), parentId: id(40), element: 'p', format: 'plain', text: 'Dialog content. '.repeat(200) } },
    { type: 'Text', props: { id: id(50), element: 'p', format: 'plain', text: 'Canvas scroll verification. '.repeat(200) } },
];

export async function prepareOverlays(page: Page, editor: OverlayEditor, theme: string) {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(editor.url);
    await appendFixture(page, overlayFixture, true);
    await selectSiteChoice(page, theme);
    await expect(page.locator(`style[data-site-theme="${theme}"]`)).toBeAttached();
    await selectCanvasChoice(page, 'Theme', theme);
    await expect(page.locator('.content-authoring-canvas')).toHaveAttribute('data-canvas-theme', theme);
    await page.evaluate(() => document.fonts.ready);
}

/** Shared geometry predicate runs inside the browser with no mocked layout. */
function clippingBounds(element: Element) {
    const rect = element.getBoundingClientRect();
    let left = 0, top = 0, right = innerWidth, bottom = innerHeight;
    for (let parent = element.parentElement; parent; parent = parent.parentElement) {
        // Root/body overflow is propagated to the viewport (not their content-height boxes).
        if (parent === document.body || parent === document.documentElement) continue;
        const style = getComputedStyle(parent), bounds = parent.getBoundingClientRect();
        if (/auto|scroll|hidden|clip/.test(style.overflowX)) { left = Math.max(left, bounds.left); right = Math.min(right, bounds.right); }
        if (/auto|scroll|hidden|clip/.test(style.overflowY)) { top = Math.max(top, bounds.top); bottom = Math.min(bottom, bounds.bottom); }
    }
    const tolerance = 1;
    return {
        contained: rect.width > 0 && rect.height > 0 && rect.left >= left - tolerance && rect.right <= right + tolerance && rect.top >= top - tolerance && rect.bottom <= bottom + tolerance,
        intersects: rect.right > left && rect.left < right && rect.bottom > top && rect.top < bottom,
    };
}

export async function expectUnclipped(overlay: Locator) {
    await expect(overlay).toBeVisible();
    await expect.poll(async () => (await overlay.evaluate(clippingBounds)).contained).toBe(true);
}

export async function scrollAway(page: Page, trigger: Locator, overlay: Locator) {
    const scroll = page.locator('.editor-canvas-scroll');
    const bounds = await scroll.boundingBox();
    if (!bounds) throw new Error('Missing canvas scrollport');
    const before = await scroll.evaluate(element => element.scrollTop);
    await page.mouse.move(bounds.x + bounds.width - 25, bounds.y + bounds.height - 25);
    await page.mouse.wheel(0, 1200);
    await expect.poll(() => scroll.evaluate(element => element.scrollTop)).toBeGreaterThan(before);
    await expect.poll(() => trigger.evaluate(element => {
        const port = element.closest('.editor-canvas-scroll');
        if (!port) throw new Error('Missing trigger scrollport');
        const a = element.getBoundingClientRect(), b = port.getBoundingClientRect();
        return a.bottom <= b.top || a.top >= b.bottom;
    })).toBe(true);
    await expect(overlay).toBeHidden();
}

/** A resized canvas may move a trigger out of view; hiding is correct there. */
export async function expectAtAnchor(overlay: Locator, trigger: Locator) {
    const { intersects } = await trigger.evaluate(clippingBounds);
    if (intersects) await expectUnclipped(overlay);
    else await expect(overlay).toBeHidden();
}

export async function resizeOpen(page: Page, overlay: Locator, trigger?: Locator) {
    async function resize(viewport: { width: number; height: number }) {
        await page.setViewportSize(viewport);
        if (trigger) await expectAtAnchor(overlay, trigger);
        else await expectUnclipped(overlay);
    }
    await resize({ width: 1024, height: 640 });
    await resize({ width: 1280, height: 720 });
}

export async function expectHelpKeyboard(page: Page) {
    const trigger = page.getByRole('button', { name: 'Keyboard shortcuts', exact: true });
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'Keyboard shortcuts', exact: true });
    await expect(dialog.locator('.modal-dialog')).toHaveCSS('transform', 'none');
    await resizeOpen(page, dialog.locator('.modal-content'));
    const body = dialog.locator('.modal-body');
    await dialog.getByRole('button', { name: 'Close', exact: true }).first().press('Tab');
    if (await body.evaluate(element => element === document.activeElement)) {
        await body.press('PageDown');
        await expect.poll(() => body.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
        await body.press('Tab');
    }
    const close = dialog.getByRole('button', { name: 'Close', exact: true }).last();
    await expect(close).toBeFocused();
    await expectUnclipped(close);
    await dialog.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
}
