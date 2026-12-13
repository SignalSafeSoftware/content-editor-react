/**
 * Reusable read-only JSON display using the host-supplied JSONEditor runtime.
 * Falls back to a disabled textarea when the library is not available.
 */
import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from 'react';
import { Form } from 'react-bootstrap';

import '../../JsonEditor.css';

/** Instance API we use from the CDN jsoneditor library (loaded in index.html). */
interface JsonEditorInstance {
    set: (json: Record<string, unknown>) => void;
    update?: (json: Record<string, unknown>) => void;
    destroy: () => void;
    expandAll?: () => void;
    collapseAll?: () => void;
    /** Present on CDN jsoneditor; reflow when the container size changes. */
    resize?: () => void;
}

/** Options we pass to the CDN JSONEditor constructor. */
interface JsonEditorOptions {
    mode?: string;
    search?: boolean;
    mainMenuBar?: boolean;
    navigationBar?: boolean;
    history?: boolean;
    onEditable?: () => boolean;
    onError?: (err: unknown) => void;
}

/** Constructor type for the CDN library. */
type JsonEditorConstructor = new (
    container: HTMLElement,
    options?: JsonEditorOptions,
    initialJson?: Record<string, unknown>
) => JsonEditorInstance;

/** Window with optional JSONEditor from CDN. */
interface JsonEditorWindow {
    JSONEditor?: JsonEditorConstructor;
}

function getJsonEditorConstructor(): JsonEditorConstructor | null {
    const w = globalThis as typeof globalThis & JsonEditorWindow;
    return typeof w.JSONEditor === 'function' ? w.JSONEditor : null;
}

function buildJsonEditorOptions(reportError: (message: string) => void): JsonEditorOptions {
    return {
        mode: 'view',
        search: true,
        mainMenuBar: false,
        navigationBar: true,
        history: false,
        onEditable: () => false,
        onError: () => {
            reportError('The JSON display could not render this value.');
        },
    };
}

function attachResizeObserver(
    container: HTMLElement,
    editor: JsonEditorInstance
): ResizeObserver | undefined {
    if (typeof ResizeObserver !== 'function') return undefined;
    const resizeObserver = new ResizeObserver(() => {
        editor.resize?.();
    });
    resizeObserver.observe(container);
    requestAnimationFrame(() => {
        editor.resize?.();
    });
    return resizeObserver;
}

function destroyJsonEditor(editor: JsonEditorInstance): void {
    try {
        editor.destroy();
    } catch {
        // A third-party cleanup failure must not prevent the owner from unmounting.
    }
}

export interface JsonEditorProps {
    /** Current JSON value (object). */
    value: Record<string, unknown>;
    className?: string;
}

export interface JsonEditorHandle {
    expandAll: () => void;
    collapseAll: () => void;
}

/**
 * Graph JSON uses view mode with package-owned styling and a read-only fallback.
 */
const JsonEditor = forwardRef<JsonEditorHandle, JsonEditorProps>(function JsonEditor(
    { value, className },
    ref
) {
    const errorId = useId();
    const [editorError, setEditorError] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);
    const editorRef = useRef<JsonEditorInstance | null>(null);
    const initialValue = useRef(value);

    useImperativeHandle(
        ref,
        () => ({
            expandAll: () => editorRef.current?.expandAll?.(),
            collapseAll: () => editorRef.current?.collapseAll?.(),
        }),
        []
    );
    const [useFallback, setUseFallback] = useState(false);
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return undefined;
        const JSONEditorClass = getJsonEditorConstructor();
        if (!JSONEditorClass) {
            setUseFallback(true);
            return undefined;
        }
        setUseFallback(false);
        try {
            const editor = new JSONEditorClass(
                container,
                buildJsonEditorOptions(setEditorError),
                initialValue.current
            );
            editorRef.current = editor;
            const resizeObserver = attachResizeObserver(container, editor);
            return () => {
                resizeObserver?.disconnect();
                destroyJsonEditor(editor);
                editorRef.current = null;
            };
        } catch {
            setUseFallback(true);
            return undefined;
        }
    }, []);

    // Sync value from parent into editor (e.g. after load)
    useEffect(() => {
        if (editorRef.current && !useFallback) {
            try {
                if (typeof editorRef.current.update === 'function') {
                    editorRef.current.update(value);
                } else {
                    editorRef.current.set(value);
                }
            } catch {
                editorRef.current.set(value);
            }
        }
        if (useFallback) {
            setEditorError('');
        }
    }, [value, useFallback]);

    if (useFallback) {
        return (
            <Form.Group
                className={`h-100 d-flex flex-column min-h-0 json-editor-embedded-in-panel ${className ?? ''}`}
            >
                <Form.Control
                    as="textarea"
                    aria-label="JSON editor"
                    aria-invalid={editorError ? true : undefined}
                    aria-describedby={editorError ? errorId : undefined}
                    rows={4}
                    className="font-monospace small flex-grow-1 min-h-0 border-top-0 rounded-top-0"
                    style={{ minHeight: 0, height: '100%', resize: 'none' }}
                    value={JSON.stringify(value, null, 2)}
                    disabled
                />
                {editorError && (
                    <p id={errorId} role="alert" className="text-danger mb-0">
                        {editorError}
                    </p>
                )}
            </Form.Group>
        );
    }

    return (
        <>
            <div
                ref={containerRef}
                className={`h-100 min-h-0 json-editor-embedded-in-panel ${className ?? ''}`}
                style={{ height: '100%', minHeight: 0, minWidth: 0 }}
                role="application"
                aria-label="JSON editor"
                aria-describedby={editorError ? errorId : undefined}
            />
            {editorError && (
                <p id={errorId} role="alert" className="text-danger mb-0">
                    {editorError}
                </p>
            )}
        </>
    );
});

export default JsonEditor;
