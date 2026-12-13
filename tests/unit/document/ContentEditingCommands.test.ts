import { expect, it } from 'vitest';
import { createBootstrapBlock } from "../../../src/blocks/bootstrap/bootstrapRegistry";
import { contentEditingCommand, isCanvasInteractionTarget, isCanvasPointerInteractionTarget } from "../../../src/document/commands/contentEditingCommands";
import { insertContentFamily } from "../../../src/document/commands/contentInsertion";
import type { ContentBlock } from "../../../src/document/contentModel";

const parent = createBootstrapBlock('Group', 'parent');
const child = createBootstrapBlock('Text', 'child', 'parent');
const last = createBootstrapBlock('Text', 'last');
const blocks = [parent, child, last];
const plain = { altKey: false, ctrlKey: false, metaKey: false };
const command = (key: string, id = 'child', collapsed: ReadonlySet<string> = new Set(), visible = blocks, modifiers = plain) => contentEditingCommand(blocks, visible, collapsed, id, { key, ...modifiers });
it.each([
    ['ArrowDown', 'child', 'select', 'last'], ['ArrowUp', 'child', 'select', 'parent'], ['Home', 'child', 'select', 'parent'], ['End', 'parent', 'select', 'last'],
    ['ArrowLeft', 'parent', 'collapse', 'parent'], ['ArrowLeft', 'child', 'select', 'parent'], ['Escape', 'last', 'select', ''],
    ['ArrowRight', 'parent', 'select', 'child'], ['ArrowRight', 'child', 'edit', 'child'], ['Enter', 'child', 'edit', 'child'], ['F2', 'child', 'edit', 'child'],
    ['Delete', 'parent', 'delete', 'parent'], ['Backspace', 'child', 'delete', 'child'],
])('resolves %s on %s using the common navigation contract', (key, id, kind, target) => {
    expect(command(key, id)).toMatchObject({ kind, id: target });
});
it('handles collapsed and hidden branches, unsupported keys, boundary navigation and modified commands', () => {
    expect(command('ArrowRight', 'parent', new Set(['parent']))).toMatchObject({ kind: 'expand' });
    expect(command('ArrowLeft', 'parent', new Set(['parent']))).toMatchObject({ kind: 'select', id: '' });
    expect(command('ArrowRight', 'parent', new Set(), [parent, last])).toBeUndefined();
    expect(command('ArrowDown', 'missing')).toBeUndefined();
    expect(command('ArrowUp', 'parent')).toBeUndefined();
    expect(command('ArrowDown', 'last')).toBeUndefined();
    expect(command('Tab')).toBeUndefined();
    expect(command('ArrowDown', 'parent', new Set(), blocks, { ...plain, altKey: true })).toEqual({ kind: 'move', id: 'parent', offset: 1 });
    expect(command('ArrowUp', 'parent', new Set(), blocks, { ...plain, altKey: true })).toEqual({ kind: 'move', id: 'parent', offset: -1 });
    expect(command('Enter', 'child', new Set(), blocks, { ...plain, altKey: true })).toBeUndefined();
    expect(command('D', 'child', new Set(), blocks, { ...plain, ctrlKey: true })).toMatchObject({ kind: 'duplicate' });
    expect(command('d', 'child', new Set(), blocks, { ...plain, metaKey: true })).toMatchObject({ kind: 'duplicate' });
    expect(command('ArrowDown', 'child', new Set(), blocks, { ...plain, metaKey: true })).toBeUndefined();
});
it('inserts table and card sections in canonical order while preserving subtree order', () => {
    const table = createBootstrapBlock('Table', 'table');
    const body = createBootstrapBlock('TableBody', 'body', 'table');
    const footer = createBootstrapBlock('TableFoot', 'footer', 'table');
    const head = createBootstrapBlock('TableHead', 'head', 'table');
    const caption = createBootstrapBlock('TableCaption', 'caption', 'table');
    expect(insertContentFamily<ContentBlock>([table, body, footer], [head], table, 'TableHead').map(block => block.props.id)).toEqual(['table', 'head', 'body', 'footer']);
    expect(insertContentFamily<ContentBlock>([table, body], [caption], table, 'TableCaption').map(block => block.props.id)).toEqual(['table', 'caption', 'body']);
    const card = createBootstrapBlock('Card', 'card');
    const cardBody = createBootstrapBlock('CardBody', 'card-body', 'card');
    const header = createBootstrapBlock('CardHeader', 'header', 'card');
    expect(insertContentFamily<ContentBlock>([card, cardBody], [header], card, 'CardHeader').map(block => block.props.id)).toEqual(['card', 'header', 'card-body']);
    expect(insertContentFamily<ContentBlock>([parent], [child], parent, 'Text')).toEqual([parent, child]);
    expect(insertContentFamily<ContentBlock>([], [last], undefined, 'Text')).toEqual([last]);
    expect(insertContentFamily<ContentBlock>([card], [cardBody], card, 'CardBody')).toEqual([card, cardBody]);
    expect(insertContentFamily<ContentBlock>([card, createBootstrapBlock('CardImage', 'image', 'card')], [header], card, 'CardHeader')).toHaveLength(3);
    expect(insertContentFamily<ContentBlock>([parent], [parent], undefined, 'Text')).toEqual([parent, parent]);
});

it('preserves native editing and dialog shortcuts while resolving platform history keys', async () => {
    const { contentHistoryCommand, isContentEditingTarget } = await import("../../../src/document/commands/contentEditingCommands");
    const base = { ...plain, key: 'z', ctrlKey: true };
    expect(contentHistoryCommand(base, document.createElement('div'))).toBe('undo');
    expect(contentHistoryCommand({ ...base, shiftKey: true }, null)).toBe('redo');
    expect(contentHistoryCommand({ ...base, key: 'y', ctrlKey: false, metaKey: true }, null)).toBe('redo');
    expect(contentHistoryCommand({ ...base, ctrlKey: false }, null)).toBeUndefined();
    expect(contentHistoryCommand({ ...base, altKey: true }, null)).toBeUndefined();
    expect(contentHistoryCommand({ ...base, key: 'x' }, null)).toBeUndefined();
    expect(contentHistoryCommand(base, document.createElement('input'))).toBeUndefined();
    expect(isContentEditingTarget(null)).toBe(false);
    const dialog = document.createElement('div'); dialog.setAttribute('role', 'dialog'); const button = document.createElement('button'); dialog.append(button);
    expect(contentHistoryCommand(base, button)).toBeUndefined();
});

it('gives marked canvas controls, inline editors and insert controls ownership of their events', () => {
    for (const markup of ['<div class="dropdown-menu"><a class="dropdown-item"><span>Item</span></a></div>', '<button class="dropdown-toggle"><span>Menu</span></button>', '<button data-puck-overlay-portal="true"><span>Toggle</span></button>', '<div class="content-inline-editor"><span>Text</span></div>', '<button class="content-empty-component"><span>Add</span></button>']) {
        const host = document.createElement('div'); host.innerHTML = markup;
        expect(isCanvasInteractionTarget(host.querySelector('span'))).toBe(true);
    }
    expect(isCanvasInteractionTarget(document.createElement('button'))).toBe(false);
    expect(isCanvasInteractionTarget(null)).toBe(false);
});

it('selects enabled authored menu items by pointer while preserving native menu keys', () => {
    const host = document.createElement('div');
    host.innerHTML = '<div class="dropdown-menu"><button class="dropdown-item" data-block-id="item"><span>Item</span></button></div>';
    const item = host.querySelector('button')!;
    const child = host.querySelector('span');
    expect(isCanvasInteractionTarget(child)).toBe(true);
    expect(isCanvasPointerInteractionTarget(child)).toBe(false);
    item.disabled = true;
    expect(isCanvasPointerInteractionTarget(child)).toBe(true);
    item.disabled = false; item.classList.add('disabled');
    expect(isCanvasPointerInteractionTarget(child)).toBe(true);
    expect(isCanvasPointerInteractionTarget(null)).toBe(false);
    expect(isCanvasPointerInteractionTarget(document.createElement('button'))).toBe(false);
});
