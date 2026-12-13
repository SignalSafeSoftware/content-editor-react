import { createElement } from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { MarkdownEditor } from "../../../src/rich-text/MarkdownEditor";

const adapter = vi.hoisted(() => ({ toolbar: undefined, available: true, focus: vi.fn() }));
vi.mock('@mdxeditor/editor', async () => {
    const { createElement, Fragment, forwardRef, useImperativeHandle } = await import('react');
    const control = label => () => createElement('button', { type: 'button' }, label);
    const plugin = () => ({});
    return {
        lexicalTheme: { text: {} },
        MDXEditor: forwardRef((props, ref) => {
            useImperativeHandle(ref, () => adapter.available ? {
                focus: adapter.focus, getMarkdown: () => props.markdown, setMarkdown: () => {}, getContentEditableHTML: () => '',
            } : null);
            return createElement(Fragment, null, createElement('textarea', { className: props.className, 'aria-label': 'Editor', readOnly: true, value: props.markdown }), createElement(adapter.toolbar));
        }),
        UndoRedo: control('History'), BlockTypeSelect: control('Block style'), BoldItalicUnderlineToggles: control('Inline style'),
        CodeToggle: control('Code'), ListsToggle: control('Lists'), CreateLink: control('Link'),
        headingsPlugin: plugin, listsPlugin: plugin, quotePlugin: plugin, linkPlugin: plugin,
        linkDialogPlugin: plugin, tablePlugin: plugin, thematicBreakPlugin: plugin,
        codeBlockPlugin: plugin, codeMirrorPlugin: plugin, markdownShortcutPlugin: plugin,
        toolbarPlugin: options => { adapter.toolbar = options.toolbarContents; return {}; },
    };
});

const initialResizeObserver = globalThis.ResizeObserver;
beforeEach(() => vi.stubGlobal('ResizeObserver', initialResizeObserver));
afterEach(() => { cleanup(); adapter.available = true; adapter.focus.mockReset(); vi.unstubAllGlobals(); });
it('keeps inline controls while omitting block, list and link actions for a minimal editor', () => {
    const view = render(createElement(MarkdownEditor, { label: 'Description', markdown: 'Text', minimal: true, showLinkControl: false, onChange: vi.fn() }));
    expect(screen.getByRole('button', { name: 'Inline style' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Code' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Block style' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Lists' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Link' })).toBeNull();
    view.unmount();
});
it('tolerates a focus request after the external handle becomes unavailable', () => {
    let frame = () => {};
    vi.stubGlobal('requestAnimationFrame', callback => { frame = callback; return 1; });
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    adapter.available = false;
    const view = render(createElement(MarkdownEditor, { label: 'Description', markdown: '', focusOnMount: true, onChange: vi.fn() }));
    act(() => frame(0));
    expect(adapter.focus).not.toHaveBeenCalled();
    view.unmount();
});

it('inherits the canvas palette for its rich-text editing surface', async () => {
    const { CanvasThemeProvider } = await import("../../../src/appearance/CanvasTheme");
    const view = render(createElement(CanvasThemeProvider, null, createElement(MarkdownEditor, { label: 'Description', markdown: 'Text', onChange: vi.fn() })));
    expect(view.container.querySelector('.canvas-palette-Sandstone.canvas-mode-light')).toBeInTheDocument();
});
