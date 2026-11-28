import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { lexicalTheme, type MDXEditorMethods, type MDXEditorProps } from '@mdxeditor/editor';
import { MarkdownEditor } from '@signalsafe/content-editor-react/MarkdownEditor';
import { BootstrapInlineCanvasEditor } from '@signalsafe/content-editor-react/BootstrapInlineCanvasEditor';
import { InlineCanvasEditor } from '@signalsafe/content-editor-react/InlineCanvasEditor';
const adapter = vi.hoisted<{
    current: MDXEditorProps | undefined;
    html: string;
    focus: ReturnType<typeof vi.fn<MDXEditorMethods['focus']>>;
}>(() => ({ current: undefined, html: '<strong>Updated</strong><script>unsafe()</script>', focus: vi.fn<MDXEditorMethods['focus']>() }));
vi.mock('@mdxeditor/editor', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@mdxeditor/editor')>();
    const { forwardRef, useImperativeHandle, useRef } = await import('react');
    return {
        ...actual,
        MDXEditor: forwardRef<MDXEditorMethods, MDXEditorProps>((props, ref) => {
            adapter.current = props;
            const markdown = useRef(props.markdown);
            useImperativeHandle(
                ref,
                () => ({
                    getMarkdown: () => markdown.current,
                    setMarkdown: (next) => {
                        markdown.current = next;
                    },
                    insertMarkdown: (next) => {
                        markdown.current += next;
                    },
                    focus: adapter.focus,
                    getContentEditableHTML: () => adapter.html,
                    getSelectionMarkdown: () => '',
                }),
                [],
            );
            return (
                <textarea
                    aria-label="External MDX adapter"
                    readOnly={props.readOnly}
                    defaultValue={props.markdown}
                    onChange={(event) => {
                        markdown.current = event.target.value;
                        props.onChange?.(event.target.value, false);
                    }}
                />
            );
        }),
    };
});
afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    adapter.focus.mockClear();
    adapter.html = '<strong>Updated</strong><script>unsafe()</script>';
});
function current() {
    if (!adapter.current) throw new Error('Missing MDX boundary');
    return adapter.current;
}
it('ignores initial normalization and disabled edits, translates interpolation values and emits requested HTML', () => {
    const change = vi.fn(),
        html = vi.fn();
    const view = render(
        <MarkdownEditor
            label="Author prose"
            markdown="Original"
            onChange={change}
            onHtmlChange={html}
        />,
    );
    act(() => current().onChange?.('Normalized', true));
    expect(change).not.toHaveBeenCalled();
    expect(current().translation?.('contentArea.editableMarkdown', 'Default')).toBe('Author prose');
    expect(
        current().translation?.('other', 'Hello {{name}} {{count}} {{keep}}', {
            name: 'World',
            count: 2,
            keep: false,
        }),
    ).toBe('Hello World 2 {{keep}}');
    expect(current().translation?.('other', 'No values')).toBe('No values');
    fireEvent.change(screen.getByRole('textbox', { name: 'External MDX adapter' }), {
        target: { value: 'Edited' },
    });
    expect(change).toHaveBeenCalledExactlyOnceWith('Edited');
    expect(html).toHaveBeenCalledWith('<strong>Updated</strong><script>unsafe()</script>');
    view.rerender(
        <MarkdownEditor
            label="Author prose"
            markdown="External undo"
            disabled
            onChange={change}
            onHtmlChange={html}
        />,
    );
    act(() => current().onChange?.('Disabled event', false));
    expect(change).toHaveBeenCalledTimes(1);
});
it('keeps queued post-unmount notifications safe when the external editor ref has been released', () => {
    const change = vi.fn(),
        html = vi.fn();
    const view = render(
        <MarkdownEditor label="Queued" markdown="" onChange={change} onHtmlChange={html} />,
    );
    const notification = current().onChange;
    view.unmount();
    act(() => notification?.('Queued value', false));
    expect(change).toHaveBeenCalledWith('Queued value');
    expect(html).not.toHaveBeenCalled();
});
it('preserves inline sanitation and external undo while keeping pointer and Escape actions inside the editor', () => {
    const changed = vi.fn(),
        closed = vi.fn(),
        pointer = vi.fn();
    const view = render(
        <div onPointerDown={pointer}>
            <BootstrapInlineCanvasEditor
                text="Original"
                format="plain"
                onChange={changed}
                onClose={closed}
            />
        </div>,
    );
    const textbox = screen.getByRole('textbox', { name: 'External MDX adapter' });
    fireEvent.pointerDown(textbox);
    expect(pointer).not.toHaveBeenCalled();
    fireEvent.change(textbox, { target: { value: 'New prose' } });
    expect(changed).toHaveBeenCalledWith('<strong>Updated</strong>');
    view.rerender(
        <BootstrapInlineCanvasEditor
            text="External replacement"
            format="plain"
            onChange={changed}
            onClose={closed}
        />,
    );
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'ArrowLeft' });
    expect(closed).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Escape' });
    expect(closed).toHaveBeenCalledOnce();
});
it('keeps the ordinary inline editor pointer boundary and keyboard completion action', () => {
    const pointer = vi.fn(),
        close = vi.fn();
    render(
        <div onPointerDown={pointer}>
            <InlineCanvasEditor
                type="Heading"
                text="Text"
                headingLevel={3}
                onChange={vi.fn()}
                onClose={close}
            />
        </div>,
    );
    fireEvent.pointerDown(screen.getByRole('textbox'));
    fireEvent.click(screen.getByRole('textbox'));
    expect(pointer).not.toHaveBeenCalled();
    expect(screen.getByRole('group', { name: 'Inline text editor' })).toHaveAttribute(
        'data-heading-level',
        '3',
    );
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Escape' });
    expect(close).toHaveBeenCalledOnce();
});

it('resynchronizes external bootstrap text and preserves explicit inline heading metadata', () => {
    const close = vi.fn(),
        change = vi.fn();
    const view = render(
        <BootstrapInlineCanvasEditor
            text="First"
            format="plain"
            onChange={change}
            onClose={close}
        />,
    );
    expect(current().markdown).toBe('First');
    view.rerender(
        <BootstrapInlineCanvasEditor
            text="External **undo**"
            format="plain"
            onChange={change}
            onClose={close}
        />,
    );
    expect(current().markdown).toBe(String.raw`External \*\*undo\*\*`);
    expect(change).not.toHaveBeenCalled();
    view.rerender(
        <InlineCanvasEditor
            type="Heading"
            text="Heading"
            headingLevel={4}
            onChange={change}
            onClose={close}
        />,
    );
    expect(screen.getByRole('group', { name: 'Inline text editor' })).toHaveAttribute(
        'data-heading-level',
        '4',
    );
});

it('lets ordinary typing keys propagate from the inline editor', () => {
    const close = vi.fn(),
        key = vi.fn();
    const view = render(
        <InlineCanvasEditor type="Paragraph" text="Draft" onChange={vi.fn()} onClose={close} />,
    );
    const parent = view.container.parentElement;
    if (!parent) throw new Error('Missing editor host');
    parent.addEventListener('keydown', key);
    try {
        fireEvent.keyDown(screen.getByRole('group', { name: 'Inline text editor' }), {
            key: 'ArrowRight',
        });
        expect(key).toHaveBeenCalledOnce();
        expect(close).not.toHaveBeenCalled();
    } finally {
        parent.removeEventListener('keydown', key);
    }
});

it('emits portable semantic underline and strike markup from Lexical formatting classes', () => {
    const changed=vi.fn();
    adapter.html=`<span class="${lexicalTheme.text?.underlineStrikethrough}">Both</span><span class="${lexicalTheme.text?.underline}">Under</span><span class="${lexicalTheme.text?.strikethrough}">Strike</span><span>Plain</span>`;
    render(<MarkdownEditor label="Formatted" markdown="" onChange={vi.fn()} onHtmlChange={changed} />);
    fireEvent.change(screen.getByRole('textbox'),{target:{value:'Formatted text'}});
    const html=changed.mock.calls[0]?.[0];
    if(typeof html!=='string') throw new Error('Missing HTML change');
    const output=new DOMParser().parseFromString(html,'text/html');
    expect(output.querySelector('s u')?.textContent).toBe('Both');
    expect([...output.querySelectorAll('u')].map(node=>node.textContent)).toContain('Under');
    expect([...output.querySelectorAll('s')].map(node=>node.textContent)).toContain('Strike');
});
