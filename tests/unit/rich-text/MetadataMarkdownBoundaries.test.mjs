import { createElement, Fragment } from 'react';
import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import MetadataMarkdownEditor from "../../../src/rich-text/MetadataMarkdownEditor";

const state = vi.hoisted(() => ({
    props: undefined,
    toolbar: undefined,
    available: true,
    markdown: '',
    setMarkdown: vi.fn(),
}));
vi.mock('@mdxeditor/editor', async () => {
    const { createElement, forwardRef, useImperativeHandle } = await import('react');
    const toolbarButton = (name) => (props) =>
        createElement(
            'button',
            { type: 'button', 'data-options': JSON.stringify(props.options) },
            name,
        );
    const plugin = () => ({});
    return {
        MDXEditor: forwardRef((props, ref) => {
            useImperativeHandle(ref, () =>
                state.available
                    ? { getMarkdown: () => state.markdown, setMarkdown: state.setMarkdown }
                    : null,
            );
            state.props = props;
            return createElement(
                Fragment,
                null,
                createElement('textarea', {
                    'aria-label': props.translation('contentArea.editableMarkdown', 'Markdown'),
                    readOnly: props.readOnly,
                    defaultValue: props.markdown,
                }),
                createElement(state.toolbar),
            );
        }),
        BlockTypeSelect: toolbarButton('Blocks'),
        BoldItalicUnderlineToggles: toolbarButton('Styles'),
        ListsToggle: toolbarButton('Lists'),
        UndoRedo: toolbarButton('History'),
        headingsPlugin: plugin,
        listsPlugin: plugin,
        markdownShortcutPlugin: plugin,
        quotePlugin: plugin,
        toolbarPlugin: (options) => {
            state.toolbar = options.toolbarContents;
            return {};
        },
    };
});
beforeEach(() => {
    state.available = true;
    state.markdown = 'Initial';
    state.setMarkdown.mockReset();
});
afterEach(cleanup);
function editor(props = {}) {
    return createElement(MetadataMarkdownEditor, {
        label: 'Description',
        markdown: 'Initial',
        onChange: vi.fn(),
        ...props,
    });
}
it('retains the same toolbar component type through controlled rerenders', () => {
    const view = render(editor());
    const toolbar = state.toolbar;
    const buttons = view.container.querySelectorAll('button');
    expect(buttons).toHaveLength(4);
    expect(buttons[2].dataset.options).toBe('["Bold","Italic"]');
    expect(buttons[3].dataset.options).toBe('["bullet","number"]');
    view.rerender(editor({ markdown: 'Replacement' }));
    expect(state.toolbar).toBe(toolbar);
    expect(view.container.querySelectorAll('button')[0]).toBe(buttons[0]);
});
it('updates an available editor only when controlled markdown differs', () => {
    const view = render(editor());
    expect(state.setMarkdown).not.toHaveBeenCalled();
    view.rerender(editor({ markdown: 'Changed' }));
    expect(state.setMarkdown).toHaveBeenCalledExactlyOnceWith('Changed');
});
it('tolerates an unavailable editor handle during synchronization', () => {
    state.available = false;
    const view = render(editor());
    view.rerender(editor({ markdown: 'Changed' }));
    expect(state.setMarkdown).not.toHaveBeenCalled();
    expect(view.container.querySelector('textarea')).not.toBeNull();
});
it('localizes the accessible editor name and interpolates only string/number placeholders', () => {
    render(editor());
    const translate = state.props.translation;
    expect(translate('contentArea.editableMarkdown', 'Markdown')).toBe('Description');
    expect(translate('toolbar', 'Fallback')).toBe('Fallback');
    expect(
        translate('toolbar', '{{name}} {{count}} {{ignored}}', {
            name: 'Value',
            count: 3,
            ignored: false,
        }),
    ).toBe('Value 3 {{ignored}}');
});
it('forwards optional placeholder and blur callbacks without adding absent props', () => {
    const view = render(editor());
    expect(Object.hasOwn(state.props, 'placeholder')).toBe(false);
    expect(Object.hasOwn(state.props, 'onBlur')).toBe(false);
    const onBlur = vi.fn();
    view.rerender(editor({ placeholder: 'Write here', onBlur }));
    expect(state.props.placeholder).toBe('Write here');
    state.props.onBlur();
    expect(onBlur).toHaveBeenCalledOnce();
});
it('ignores initial normalization and disabled edits while forwarding genuine enabled edits', () => {
    const onChange = vi.fn();
    const view = render(editor({ onChange }));
    state.props.onChange('Normalized', true);
    expect(onChange).not.toHaveBeenCalled();
    state.props.onChange('Authored', false);
    expect(onChange).toHaveBeenCalledExactlyOnceWith('Authored');
    view.rerender(editor({ onChange, disabled: true }));
    state.props.onChange('Ignored', false);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(state.props.readOnly).toBe(true);
});
