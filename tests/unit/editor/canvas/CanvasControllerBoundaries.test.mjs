import { flushSync } from 'react-dom';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useContentCanvasController } from "../../../../src/editor/canvas/useContentCanvasController";
import { createBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";
import { resizeColumns } from "../../../../src/editor/canvas/ColumnResizeHandle";

const initialResizeObserver = globalThis.ResizeObserver;
let frames;
beforeEach(() => {
    vi.stubGlobal('ResizeObserver', initialResizeObserver);
    frames = new Map(); let id = 0;
    vi.stubGlobal('requestAnimationFrame', callback => { frames.set(++id, callback); return id; });
    vi.stubGlobal('cancelAnimationFrame', id => frames.delete(id));
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
function flush() { act(() => { const pending = [...frames.values()]; frames.clear(); pending.forEach(callback => callback(0)); }); }
function options(extra = {}) {
    return { data: { content: [createBootstrapBlock('Text', 'first'), createBootstrapBlock('Text', 'second')] }, editing: true,
        tab: 'Canvas', setTab: vi.fn(), selectionKey: 'one', inspectorTarget: null, treeTarget: null, onChange: vi.fn(() => true), maxBlocks: 100, ...extra };
}
function key(value, extra = {}) { return { key: value, altKey: false, ctrlKey: false, metaKey: false, target: globalThis.document.createElement('div'), preventDefault: vi.fn(), stopPropagation: vi.fn(), ...extra }; }

it('ignores stale structural commands and rejected moves without announcing success', () => {
    const props = options({ onChange: vi.fn(() => false) });
    const hook = renderHook(() => useContentCanvasController(props));
    act(() => hook.result.current.moveBlock('first', 'second', true));
    expect(props.onChange).toHaveBeenCalledOnce();
    expect(hook.result.current.moveAnnouncement).toBe('');
    act(() => hook.result.current.selectionKey(key('ArrowDown', { altKey: true }), 'missing'));
    expect(props.onChange).toHaveBeenCalledOnce();
    act(() => hook.result.current.startInline('missing'));
    expect(hook.result.current.inlineId).toBe('');
    act(() => hook.result.current.selectBlock('first'));
    act(() => hook.result.current.startInline('first'));
    act(() => hook.result.current.selectBlock('second'));
    expect(hook.result.current.inlineId).toBe('');
    hook.unmount();
});

it('routes non-text edit commands to their owned inspector and image tools', () => {
    const image = { type: 'Image', props: { id: 'image', src: '', alt: '', caption: '', size: 'full', alignment: 'center' } };
    const group = createBootstrapBlock('Group', 'group');
    const props = options({ data: { content: [image, group] } });
    const hook = renderHook(() => useContentCanvasController(props));
    const inspector = globalThis.document.createElement('div'); const field = globalThis.document.createElement('input'); inspector.append(field); globalThis.document.body.append(inspector);
    const focus = vi.spyOn(field, 'focus');
    hook.result.current.canvas.current = globalThis.document.createElement('fieldset');
    const tools = globalThis.document.createElement('div'); tools.dataset.blockId = 'image'; const action = globalThis.document.createElement('button'); tools.append(action); hook.result.current.canvas.current.append(tools);
    const toolFocus = vi.spyOn(action, 'focus');
    act(() => hook.result.current.selectionKey(key('Enter'), 'image')); flush();
    expect(toolFocus).toHaveBeenCalled();
    hook.rerender();
    act(() => hook.result.current.startInline('group'));
    expect(hook.result.current.inlineId).toBe('');
    act(() => hook.result.current.selectionKey(key('Enter'), 'group')); flush();
    expect(focus).not.toHaveBeenCalled();
    hook.unmount(); inspector.remove();
});

it('focuses declared inspector targets and tolerates missing outline collections', () => {
    const inspector = globalThis.document.createElement('div'); const input = globalThis.document.createElement('input'); inspector.append(input); globalThis.document.body.append(inspector);
    const focused = vi.spyOn(input, 'focus');
    const props = options({ inspectorTarget: inspector });
    const hook = renderHook(() => useContentCanvasController(props));
    act(() => hook.result.current.requestFocus('first', 'inspector')); flush();
    expect(focused).toHaveBeenCalled();
    act(() => hook.result.current.requestFocus('', 'outline')); flush();
    act(() => hook.result.current.requestFocus('missing', 'tools')); flush();
    hook.unmount(); inspector.remove();
});

it('does not steal authoring keys from native controls or inactive selections', () => {
    const props = options(); const hook = renderHook(() => useContentCanvasController(props));
    const input = globalThis.document.createElement('input');
    const editing = key('Delete', { target: input });
    act(() => hook.result.current.selectionKey(editing, 'first'));
    expect(editing.preventDefault).not.toHaveBeenCalled();
    const ignored = key('Escape');
    act(() => hook.result.current.selectionKey(ignored, 'missing'));
    expect(props.onChange).not.toHaveBeenCalled();
    hook.unmount();
});

it('preserves unrelated content and refuses impossible column totals during resize', () => {
    const left = createBootstrapBlock('Column', 'left', 'row'); const right = createBootstrapBlock('Column', 'right', 'row');
    left.props.width = 8; right.props.width = 8;
    const text = createBootstrapBlock('Text', 'text'); const data = { content: [left, right, text] };
    expect(resizeColumns(data, 'left', 'right', 4)).toBe(data);
    left.props.width = 6; right.props.width = 6;
    const resized = resizeColumns(data, 'left', 'right', 4);
    expect(resized.content[1].props.width).toBe(8);
    expect(resized.content[2]).toBe(text);
});

it('restores focus to an existing outline row and ignores movement beyond sibling boundaries', () => {
    const framesTree = globalThis.document.createElement('div');
    const row = globalThis.document.createElement('button'); row.dataset.outlineBlock = 'first';
    framesTree.append(row); globalThis.document.body.append(framesTree);
    const props = options({ treeTarget: framesTree });
    const hook = renderHook(() => useContentCanvasController(props));
    act(() => hook.result.current.requestFocus('first', 'outline')); flush();
    expect(row).toHaveFocus();
    act(() => hook.result.current.selectionKey(key('ArrowUp', { altKey: true }), 'first'));
    expect(props.onChange).not.toHaveBeenCalled();
    hook.unmount(); framesTree.remove();
});

it('clears an issue target and preserves selection when a duplicate is rejected by its host', () => {
    const props = options({ issueTarget: { id: 'first', revision: 1 }, onChange: vi.fn(() => false) });
    const hook = renderHook(value => useContentCanvasController(value), { initialProps: props });
    expect(hook.result.current.selectedId).toBe('first');
    hook.rerender({ ...props, issueTarget: undefined });
    act(() => hook.result.current.duplicateBlock('first'));
    expect(props.onChange).toHaveBeenCalledOnce();
    expect(hook.result.current.selectedId).toBe('first');
    expect(hook.result.current.moveAnnouncement).toBe('');
});

it('refuses to duplicate children of a dangling source identity', () => {
    const child = createBootstrapBlock('Text', 'child', 'missing');
    const props = options({ data: { content: [child] } });
    const hook = renderHook(() => useContentCanvasController(props));
    act(() => hook.result.current.duplicateBlock('missing'));
    expect(props.onChange).not.toHaveBeenCalled();
    expect(hook.result.current.moveAnnouncement).toBe('');
});


it('preserves a newer focus request made synchronously by a host focus handler', () => {
    const inspector = globalThis.document.createElement('div');
    const field = globalThis.document.createElement('input'); inspector.append(field);
    const tree = globalThis.document.createElement('div');
    const row = globalThis.document.createElement('button'); row.dataset.outlineBlock = 'second'; tree.append(row);
    globalThis.document.body.append(inspector, tree);
    const props = options({ inspectorTarget: inspector, treeTarget: tree });
    const hook = renderHook(() => useContentCanvasController(props));
    field.addEventListener('focus', () => flushSync(() => hook.result.current.requestFocus('second', 'outline')), { once: true });
    try {
        act(() => hook.result.current.requestFocus('first', 'inspector'));
        flush();
        expect(field).toHaveFocus();
        flush();
        expect(row).toHaveFocus();
    } finally {
        hook.unmount(); inspector.remove(); tree.remove();
    }
});

it('discards an obsolete frame when a host supersedes its focus request earlier in the same animation frame', () => {
    const inspector = globalThis.document.createElement('div');
    const field = globalThis.document.createElement('input'); inspector.append(field);
    const tree = globalThis.document.createElement('div');
    const row = globalThis.document.createElement('button'); row.dataset.outlineBlock = 'second'; tree.append(row);
    globalThis.document.body.append(inspector, tree);
    const props = options({ inspectorTarget: inspector, treeTarget: tree });
    const hook = renderHook(() => useContentCanvasController(props));
    const firstFocus = vi.spyOn(field, 'focus');
    const secondFocus = vi.spyOn(row, 'focus');
    try {
        flush();
        globalThis.requestAnimationFrame(() => hook.result.current.requestFocus('second', 'outline'));
        act(() => hook.result.current.requestFocus('first', 'inspector'));
        flush();
        expect(firstFocus).not.toHaveBeenCalled();
        expect(secondFocus).not.toHaveBeenCalled();
        flush();
        expect(row).toHaveFocus();
        expect(secondFocus).toHaveBeenCalledOnce();
    } finally {
        hook.unmount(); inspector.remove(); tree.remove();
    }
});
