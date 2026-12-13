import {
    BlockTypeSelect,
    BoldItalicUnderlineToggles,
    CodeToggle,
    CreateLink,
    ListsToggle,
    MDXEditor,
    UndoRedo,
    codeBlockPlugin,
    codeMirrorPlugin,
    headingsPlugin,
    lexicalTheme,
    linkDialogPlugin,
    linkPlugin,
    listsPlugin,
    markdownShortcutPlugin,
    quotePlugin,
    tablePlugin,
    thematicBreakPlugin,
    toolbarPlugin,
    type MDXEditorMethods,
} from '@mdxeditor/editor';
import '@mdxeditor/editor/style.css';
import { useCallback, useEffect, useId, useRef, type ReactNode } from 'react';
import { useCanvasTheme } from '../appearance/CanvasTheme';
import { useEditorControlContrast } from '../appearance/contrast/useEditorControlContrast';
import '../content-editor.css';

/** Preserve Lexical theme formats as portable HTML before the display sanitizer strips editor classes. */
function semanticEditorHtml(html: string): string {
    const document = new DOMParser().parseFromString(html, 'text/html');
    const hasFormat = (node: Element, classes: string | undefined) => Boolean(classes?.split(/\s+/).every(name => node.classList.contains(name)));
    for (const span of document.querySelectorAll('span')) {
        const combined = hasFormat(span, lexicalTheme.text?.underlineStrikethrough);
        const tags = [
            ...(combined || hasFormat(span, lexicalTheme.text?.underline) ? ['u'] : []),
            ...(combined || hasFormat(span, lexicalTheme.text?.strikethrough) ? ['s'] : []),
        ];
        for (const tag of tags) {
            const semantic = document.createElement(tag);
            semantic.append(...span.childNodes);
            span.append(semantic);
        }
    }
    return document.body.innerHTML;
}

function MarkdownToolbar({ toolbarEnd, minimal, showLinkControl }: Readonly<{ toolbarEnd?: ReactNode; minimal: boolean; showLinkControl: boolean }>) {
    return <>
        <UndoRedo />
        {minimal ? null : <BlockTypeSelect />}
        <BoldItalicUnderlineToggles />
        <CodeToggle />
        {minimal ? null : <ListsToggle />}
        {showLinkControl ? <CreateLink /> : null}
        {toolbarEnd}
    </>;
}

export function MarkdownEditor({
    label,
    markdown,
    disabled,
    focusOnMount = false,
    hideLabel = false,
    minimal = false,
    showLinkControl = true,
    toolbarEnd,
    onChange,
    onHtmlChange,
}: Readonly<{
    label: string;
    markdown: string;
    disabled?: boolean;
    focusOnMount?: boolean;
    hideLabel?: boolean;
    /** Inline formatting only; omit block and list toolbar controls. */
    minimal?: boolean;
    /** Show the link insertion control in the toolbar. */
    showLinkControl?: boolean;
    toolbarEnd?: ReactNode;
    onChange: (markdown: string) => void;
    onHtmlChange?: (html: string) => void;
}>) {
    const canvasTheme = useCanvasTheme();
    const paletteClasses = canvasTheme ? ` canvas-palette-${canvasTheme.theme} canvas-mode-${canvasTheme.colorMode}` : '';
    const toolbarContents = useCallback(() => <MarkdownToolbar toolbarEnd={toolbarEnd} minimal={minimal} showLinkControl={showLinkControl} />, [toolbarEnd, minimal, showLinkControl]);
    const labelId = useId();
    const contrast=useRef<HTMLElement>(null);
    const portalClassName=`editor-text-${labelId.replace(/[^a-z0-9_-]/gi,'')}`;
    useEditorControlContrast(contrast,portalClassName);
    const editor = useRef<MDXEditorMethods>(null);
    useEffect(() => {
        if (!focusOnMount) return;
        // Used only after the author explicitly enters inline editing.
        const frame = requestAnimationFrame(() => editor.current?.focus());
        return () => cancelAnimationFrame(frame);
    }, [focusOnMount]);
    useEffect(() => {
        if (editor.current && editor.current.getMarkdown() !== markdown)
            editor.current.setMarkdown(markdown);
    }, [markdown]);
    return (
        <section ref={contrast} className="content-text-field" aria-labelledby={labelId}>
            <span id={labelId} className={hideLabel ? 'visually-hidden' : 'form-label d-block'}>
                {label}
            </span>
            <MDXEditor
                ref={editor}
                markdown={markdown}
                {...(disabled === undefined ? {} : { readOnly: disabled })}
                suppressHtmlProcessing={!onHtmlChange}
                className={`content-text-editor ${portalClassName}${paletteClasses}`}
                contentEditableClassName="content-text-content"
                translation={(key, fallback, values) =>
                    key === 'contentArea.editableMarkdown'
                        ? label
                        : Object.entries(values ?? {}).reduce(
                              (text, [name, value]) =>
                                  typeof value === 'string' || typeof value === 'number'
                                      ? text.replaceAll(`{{${name}}}`, String(value))
                                      : text,
                              fallback
                          )
                }
                onChange={(value, initialNormalization) => {
                    if (!disabled && !initialNormalization) {
                        onChange(value);
                        if (onHtmlChange && editor.current)
                            onHtmlChange(semanticEditorHtml(editor.current.getContentEditableHTML()));
                    }
                }}
                plugins={[
                    headingsPlugin(),
                    listsPlugin(),
                    quotePlugin(),
                    linkPlugin(),
                    linkDialogPlugin(),
                    tablePlugin(),
                    thematicBreakPlugin(),
                    codeBlockPlugin(),
                    codeMirrorPlugin({
                        codeBlockLanguages: {
                            '': 'Plain text',
                            js: 'JavaScript',
                            ts: 'TypeScript',
                            json: 'JSON',
                            python: 'Python',
                        },
                    }),
                    markdownShortcutPlugin(),
                    toolbarPlugin({
                        toolbarClassName: 'content-text-toolbar',
                        toolbarContents,
                    }),
                ]}
            />
        </section>
    );
}
