import { createElement as h, useState } from 'react';
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { flushSync } from 'react-dom';
import { EditorCanvasScroll } from "../../../../src/editor/canvas/EditorCanvasScroll";
import { EditorTabs } from "../../../../src/editor/chrome/EditorTabs";
import { EditorCanvasToolbar } from "../../../../src/editor/canvas/EditorCanvasToolbar";
import { EditorTemplateMenu } from "../../../../src/editor/chrome/EditorTemplateMenu";
import { EditorWorkflowActions } from "../../../../src/editor/chrome/EditorWorkflowActions";
import { EditorSubmenu } from "../../../../src/editor/chrome/EditorSubmenu";
import { EditorLayoutMenu } from "../../../../src/editor/chrome/EditorLayoutMenu";
import { LayoutPropertyFields } from "../../../../src/editor/inspector/LayoutPropertyFields";
import { AuthoringNumberField } from "../../../../src/editor/inspector/NumericDraftField";
import { PropertyField } from "../../../../src/editor/inspector/PropertyField";
import { BLOCK_DRAG_TYPE, reorderScope } from "../../../../src/editor/outline/ReorderHandle";
import { ContentOutline } from "../../../../src/editor/outline/ContentOutline";
import { ContentInteractionProvider } from "../../../../src/runtime/ContentInteractionProvider";
import { useContentRuntime } from "../../../../src/runtime/ContentRuntime";
import { installCanvasRasterizer } from "../../../support/appearance/canvasRasterizer";
import { useEditorControlContrast } from "../../../../src/appearance/contrast/useEditorControlContrast";
import { ContentImage, IMAGE_DEFAULT_PROPS } from "../../../../src/blocks/bootstrap/ContentImage";
import { createBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

it('keeps keyboard breadcrumb selection focused while pointer selection leaves focus with the pointer', () => {
    function Toolbar() {
        const [selectedId, onSelect] = useState('child');
        return h(EditorCanvasToolbar, { title: 'Page', selectedId, onSelect, path: [{ id: 'child', label: 'Child' }], viewport: null, actions: null });
    }
    render(h(Toolbar));
    const root = screen.getByRole('button', { name: 'Page' });
    fireEvent.click(root, { detail: 0 });
    expect(root).toHaveFocus();
    const child = screen.getByRole('button', { name: 'Child' });
    fireEvent.click(child, { detail: 1 });
    expect(root).toHaveFocus();
    expect(child).toHaveAttribute('aria-current', 'location');
});

it('leaves disabled templates unavailable and uses ordinary defaults for enabled choices', async () => {
    const selected = vi.fn();
    render(h(EditorTemplateMenu, { items: [{ id: 'plain', label: 'Blank', onSelect: selected }, { id: 'unavailable', label: 'Unavailable', disabled: true, onSelect: selected }] }));
    fireEvent.click(screen.getByRole('button', { name: 'Templates' }));
    const blank = await screen.findByRole('menuitem', { name: 'Blank' });
    fireEvent.click(screen.getByRole('menuitem', { name: 'Unavailable' }));
    expect(selected).not.toHaveBeenCalled();
    fireEvent.click(blank);
    expect(selected).toHaveBeenCalledOnce();
});

it('exposes saving and retry status through the accessible save action', () => {
    const saved = vi.fn();
    const view = render(h(EditorWorkflowActions, { onSave: saved, saving: true, saveDisabled: true }));
    expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled();
    view.rerender(h(EditorWorkflowActions, { onSave: saved, failed: true }));
    fireEvent.click(screen.getByRole('button', { name: 'Retry save' }));
    expect(saved).toHaveBeenCalledOnce();
});

it('closes an open submenu from its toggle and supports a standalone toggle without siblings', async () => {
    const toggle = vi.fn();
    render(h(EditorSubmenu, { label: 'Commands', menuLabel: 'Command items', open: true, parentOpen: true, onToggle: toggle }, h('button', { className: 'dropdown-item' }, 'Run')));
    fireEvent.keyDown(screen.getByRole('menuitem', { name: 'Commands' }), { key: 'Escape' });
    await act(async () => { await Promise.resolve(); });
    expect(toggle).toHaveBeenCalledWith(false);
    expect(screen.getByRole('menuitem', { name: 'Commands' })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole('menuitem', { name: 'Commands' }), { key: 'ArrowDown' });
});

it('allows Escape from embedded layout inputs while retaining ordinary editing keys', async () => {
    const bubbled = vi.fn();
    render(h('div', { onKeyDown: bubbled }, h(EditorLayoutMenu, null, h('input', { 'aria-label': 'Custom setting' }))));
    fireEvent.click(screen.getByRole('button', { name: 'Layout' }));
    const input = await screen.findByRole('textbox', { name: 'Custom setting' });
    fireEvent.keyDown(input, { key: 'x' });
    expect(bubbled).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(bubbled).toHaveBeenCalled();
});

it('clears optional layout values and rejects numbers outside the field bounds', () => {
    const changed = vi.fn();
    render(h(LayoutPropertyFields, { block: createBootstrapBlock('Row', 'row'), onChange: changed }));
    fireEvent.change(screen.getByLabelText('Vertical alignment'), { target: { value: '' } });
    expect(changed).toHaveBeenCalledWith('alignment', null);
    changed.mockClear();
    fireEvent.change(screen.getByLabelText('Spacing'), { target: { value: '6' } });
    expect(changed).not.toHaveBeenCalled();
});

it('reports fractional numeric errors and rejects empty or invalid standalone property numbers', () => {
    const changed = vi.fn();
    const view = render(h(AuthoringNumberField, { label: 'Fraction', path: [], value: 3, onChange: changed, min: 0, max: 2, step: 0.1 }));
    expect(screen.getByLabelText('Fraction')).toHaveValue(3);
    expect(screen.getByRole('alert')).toHaveTextContent('a number from 0 to 2');
    view.unmount();
    render(h(PropertyField, { field: { type: 'number', label: 'Count' }, value: 1, onChange: changed }));
    fireEvent.change(screen.getByLabelText('Count'), { target: { value: '' } });
    expect(changed).not.toHaveBeenCalled();
});

it('styles explicit object-fit images without imposing an aspect ratio', () => {
    render(h(ContentImage, { ...IMAGE_DEFAULT_PROPS, src: '/photo.png', alt: 'Photo', objectFit: 'contain' }));
    expect(screen.getByRole('img')).toHaveClass('object-fit-contain');
});

it('does not execute learner actions during authoring even when a host callback exists', () => {
    const action = vi.fn();
    const wrapper = ({ children }) => h(ContentInteractionProvider, { authoring: true, selectedId: 'missing', onAction: action }, children);
    const hook = renderHook(useContentRuntime, { wrapper });
    act(() => hook.result.current.execute({ action: 'show', targetId: 'dialog' }));
    expect(action).not.toHaveBeenCalled();
    expect(hook.result.current.state).toEqual({});
});

function outlineProps(blocks, extra = {}) {
    return { visibleBlocks: blocks, orderedBlocks: blocks, blocks, selected: blocks[0], selectionPath: [], collapsedBlocks: new Set(), componentLabel: block => block.type, toggleBranch: vi.fn(), selectionKey: vi.fn(), selectBlock: vi.fn(), moveBlock: vi.fn(), duplicateBlock: vi.fn(), deleteBlock: vi.fn(), ...extra };
}

it('keeps read-only outline drag attempts inert and uses root scope for detached blocks', () => {
    const blocks = [createBootstrapBlock('Text', 'text')];
    const props = outlineProps(blocks, { readOnly: true });
    const view = render(h(ContentOutline, props));
    const row = screen.getByRole('button', { name: '1. Text' });
    const dataTransfer = { setData: vi.fn(), getData: () => 'source', types: [BLOCK_DRAG_TYPE, reorderScope(BLOCK_DRAG_TYPE, 'root')] };
    fireEvent.dragStart(row, { dataTransfer });
    expect(dataTransfer.setData).not.toHaveBeenCalled();
    fireEvent.drop(row.parentElement, { dataTransfer });
    expect(props.moveBlock).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Duplicate component' })).toBeDisabled();
    view.rerender(h(ContentOutline, { ...props, readOnly: false }));
    fireEvent.dragStart(row, { dataTransfer });
    expect(dataTransfer.setData).toHaveBeenCalled();
});

it('waits for selected outline rows to be mounted before marking them revealed', () => {
    const block = createBootstrapBlock('Text', 'text');
    const props = outlineProps([block], { visibleBlocks: [] });
    const view = render(h(ContentOutline, props));
    expect(screen.queryByRole('button', { name: '1. Text' })).toBeNull();
    view.rerender(h(ContentOutline, { ...props, visibleBlocks: [block] }));
    expect(screen.getByRole('button', { name: '1. Text' })).toHaveAttribute('aria-pressed', 'true');
});


it('renders detached outline children without requiring an absent ancestor label', () => {
    const block = createBootstrapBlock('Text', 'text', 'removed-parent');
    render(h(ContentOutline, outlineProps([block])));
    expect(screen.getByRole('button', { name: '1. Text' })).toHaveTextContent('Text');
});

it('rejects non-finite numeric choices without forwarding an invalid property value', () => {
    const changed = vi.fn();
    render(h(PropertyField, { field: { type: 'select', label: 'Quantity', options: [{ label: 'One', value: 1 }, { label: 'Unbounded', value: Infinity }] }, value: 1, onChange: changed }));
    fireEvent.change(screen.getByLabelText('Quantity'), { target: { value: 'Infinity' } });
    expect(changed).not.toHaveBeenCalled();
});


it('tolerates a host contrast hook before its optional surface has mounted', () => {
    const hook = renderHook(() => useEditorControlContrast({ current: null }));
    expect(hook.result.current).toBeUndefined();
    hook.unmount();
});

it('preserves filled host button styling and existing readability ownership', () => {
    const canvasContext = globalThis.CanvasRenderingContext2D;
    installCanvasRasterizer();
    const host = globalThis.document.createElement('section');
    const button = globalThis.document.createElement('button');
    button.className = 'btn btn-primary editor-readable-button'; button.textContent = 'Host command';
    host.append(button); globalThis.document.body.append(host);
    vi.spyOn(button, 'getClientRects').mockReturnValue([new globalThis.DOMRect(0, 0, 80, 20)]);
    const hook = renderHook(() => useEditorControlContrast({ current: host }));
    expect(button).toHaveClass('btn-primary', 'editor-readable-button');
    expect(button).toHaveAttribute('data-editor-contrast-owner');
    hook.unmount();
    expect(button).toHaveClass('editor-readable-button');
    expect(button).not.toHaveAttribute('data-editor-contrast-owner');
    host.remove();
    vi.stubGlobal('CanvasRenderingContext2D', canvasContext);
});

it('ignores queued sidebar geometry measurements after the layout unmounts', async () => {
    const { EditorSidebarLayout } = await import("../../../../src/editor/chrome/EditorSidebarLayout");
    const callbacks = [];
    const observer = globalThis.ResizeObserver;
    vi.stubGlobal('ResizeObserver', class { constructor(callback) { callbacks.push(callback); } observe() {} disconnect() {} });
    const view = render(h(EditorSidebarLayout, null, 'Host content'));
    expect(globalThis.document.querySelector('.editor-page-statusbar')).toBeInTheDocument();
    view.unmount();
    await act(async () => callbacks.forEach(callback => callback([])));
    expect(globalThis.document.querySelector('.editor-page-statusbar')).toBeNull();
    vi.stubGlobal('ResizeObserver', observer);
});

it('notifies the learner host of untargeted actions without altering interaction state', () => {
    const action = vi.fn();
    const wrapper = ({ children }) => h(ContentInteractionProvider, { onAction: action }, children);
    const hook = renderHook(useContentRuntime, { wrapper });
    act(() => hook.result.current.execute({ action: 'none' }));
    expect(action).toHaveBeenCalledWith({ action: 'none' });
    expect(hook.result.current.state).toEqual({});
});


it('keeps selection stable when a partially loaded host tab inventory has an empty slot', () => {
    const changed = vi.fn();
    const items = ['First']; items[2] = 'Last';
    render(h(EditorTabs, { id: 'tabs', label: 'Host tabs', items, value: 'First', onChange: changed }));
    fireEvent.keyDown(screen.getByRole('tab', { name: 'First' }), { key: 'ArrowRight' });
    expect(changed).not.toHaveBeenCalled();
    expect(screen.getByRole('tab', { name: 'First' })).toHaveAttribute('aria-selected', 'true');
});


function scrollGeometry() {
    vi.spyOn(globalThis.HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(400);
    vi.spyOn(globalThis.HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(800);
    vi.spyOn(globalThis.HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(200);
    vi.spyOn(globalThis.HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(600);
}

function DismissibleScroll({ dismissEvent }) {
    const [open, setOpen] = useState(true);
    const dismiss = () => flushSync(() => setOpen(false));
    return h('section', { [dismissEvent]: dismiss }, open ? h(EditorCanvasScroll, { viewport: 'fluid' }, 'Canvas content') : h('p', null, 'Canvas closed'));
}

it.each([['horizontal', 'ArrowRight'], ['vertical', 'ArrowDown']])('tolerates host capture dismissal before a %s scrollbar key handler runs', (axis, key) => {
    scrollGeometry();
    render(h(DismissibleScroll, { dismissEvent: 'onKeyDownCapture' }));
    fireEvent.keyDown(screen.getByRole('scrollbar', { name: `Canvas ${axis} scroll` }), { key });
    expect(screen.getByText('Canvas closed')).toBeInTheDocument();
    expect(screen.queryByRole('scrollbar')).toBeNull();
});

it('tolerates host focus dismissal during a scrollbar pointer gesture', () => {
    scrollGeometry();
    render(h(DismissibleScroll, { dismissEvent: 'onFocusCapture' }));
    fireEvent.pointerDown(screen.getByRole('scrollbar', { name: 'Canvas horizontal scroll' }));
    expect(screen.getByText('Canvas closed')).toBeInTheDocument();
    expect(screen.queryByRole('scrollbar')).toBeNull();
});

it('supports a sidebar layout mounted in a detached document fragment', async () => {
    const { EditorSidebarLayout } = await import("../../../../src/editor/chrome/EditorSidebarLayout");
    const fragment = globalThis.document.createDocumentFragment();
    const view = render(h(EditorSidebarLayout, null, 'Detached host content'), { container: fragment });
    expect(view.container.querySelector('.editor-page-statusbar')).not.toBeNull();
    expect(view.container.querySelector('.editor-page-status-spacer')).not.toBeNull();
    view.unmount();
    expect(fragment.childNodes).toHaveLength(0);
});
