/// <reference types="../styles.d.ts" preserve="true" />
import type { MDXEditorMethods } from '@mdxeditor/editor';
import {
    BlockTypeSelect,
    BoldItalicUnderlineToggles,
    ListsToggle,
    MDXEditor,
    UndoRedo,
    headingsPlugin,
    listsPlugin,
    markdownShortcutPlugin,
    quotePlugin,
    toolbarPlugin,
} from '@mdxeditor/editor';
import '@mdxeditor/editor/style.css';
import { useEffect, useId, useRef } from 'react';
import '../MetadataMarkdownEditor.css';

export interface MetadataMarkdownEditorProps {
    label: string;
    markdown: string;
    placeholder?: string;
    disabled?: boolean;
    onChange: (markdown: string) => void;
    onBlur?: () => void;
}

function MetadataToolbar() {
    return (
        <>
            <UndoRedo />
            <BlockTypeSelect />
            <BoldItalicUnderlineToggles options={['Bold', 'Italic']} />
            <ListsToggle options={['bullet', 'number']} />
        </>
    );
}

export default function MetadataMarkdownEditor({
    label,
    markdown,
    placeholder,
    disabled = false,
    onChange,
    onBlur,
}: Readonly<MetadataMarkdownEditorProps>) {
    const labelId = useId();
    const editor = useRef<MDXEditorMethods>(null);
    useEffect(() => {
        if (editor.current && editor.current.getMarkdown() !== markdown) {
            editor.current.setMarkdown(markdown);
        }
    }, [markdown]);
    return (
        <section className="content-metadata-field mb-3" aria-labelledby={labelId}>
            <span id={labelId} className="form-label d-block">
                {label}
            </span>
            <MDXEditor
                ref={editor}
                markdown={markdown}
                readOnly={disabled}
                suppressHtmlProcessing
                className="content-metadata-editor"
                contentEditableClassName="content-metadata-content"
                {...(placeholder === undefined ? {} : { placeholder })}
                translation={(key, fallback, values) =>
                    key === 'contentArea.editableMarkdown'
                        ? label
                        : Object.entries(values ?? {}).reduce(
                              (text, [name, value]) =>
                                  typeof value === 'string' || typeof value === 'number'
                                      ? text.replaceAll(`{{${name}}}`, String(value))
                                      : text,
                              fallback,
                          )
                }
                {...(onBlur === undefined ? {} : { onBlur })}
                onChange={(value, initialNormalization) => {
                    if (!disabled && !initialNormalization) onChange(value);
                }}
                plugins={[
                    headingsPlugin({ allowedHeadingLevels: [2, 3] }),
                    listsPlugin(),
                    quotePlugin(),
                    markdownShortcutPlugin(),
                    toolbarPlugin({
                        toolbarClassName: 'content-metadata-toolbar',
                        toolbarContents: MetadataToolbar,
                    }),
                ]}
            />
        </section>
    );
}
