import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createExternalSnapshot } from '../../internal/externalSnapshot';
import '../../JsonEditor.css';
interface JsonTextInstance {
    getText: () => string;
    setText: (text: string) => void;
    destroy: () => void;
    resize?: () => void;
    aceEditor?: { setReadOnly: (readOnly: boolean) => void };
}
interface JsonTextOptions {
    mode: 'code' | 'view';
    modes?: readonly string[];
    search: boolean;
    history: boolean;
    onEditable?: () => boolean;
    onChange: () => void;
    onModeChange: () => void;
}
type JsonTextConstructor = new (
    container: HTMLElement,
    options: JsonTextOptions
) => JsonTextInstance;
export interface JsonTextEditorProps {
    value: string;
    onChange: (text: string) => void;
    disabled?: boolean;
    readOnly?: boolean;
    ariaLabel?: string;
    describedBy?: string;
    invalid?: boolean;
}
/** The existing JSONEditor library, with raw text preserved for incomplete drafts and array roots. */
export default function JsonTextEditor({
    value,
    onChange,
    disabled = false,
    readOnly = false,
    ariaLabel = 'JSON editor',
    describedBy,
    invalid = false,
}: Readonly<JsonTextEditorProps>) {
    const container = useRef<HTMLDivElement>(null);
    const [editor] = useState(() => createExternalSnapshot<JsonTextInstance | null | undefined>(undefined));
    const latest = useRef({ value, onChange });
    const instance = useSyncExternalStore(editor.subscribe, editor.getSnapshot, editor.getSnapshot);
    const fallback = instance === null;
    useEffect(() => {
        latest.current = { value, onChange };
    }, [value, onChange]);
    useEffect(() => {
        const host = container.current;
        const runtime = globalThis as typeof globalThis & { JSONEditor?: JsonTextConstructor };
        if (!host || !runtime.JSONEditor) {
            editor.set(null);
            return;
        }
        const labelInputs = () =>
            host
                .querySelectorAll('textarea')
                .forEach((input) => input.setAttribute('aria-label', ariaLabel));
        let instance: JsonTextInstance | undefined;
        let observer: ResizeObserver | undefined;
        let destroyed = false;
        try {
            instance = new runtime.JSONEditor(host, {
                mode: disabled ? 'view' : 'code',
                ...(!disabled && !readOnly ? { modes: ['code', 'tree', 'text'] } : {}),
                search: true,
                history: !disabled && !readOnly,
                ...(disabled || readOnly ? { onEditable: () => false } : {}),
                onModeChange: labelInputs,
                onChange: () => {
                    const active = editor.getSnapshot();
                    if (!disabled && !readOnly && active) latest.current.onChange(active.getText());
                },
            });
            instance.aceEditor?.setReadOnly(disabled || readOnly);
            instance.setText(latest.current.value);
            editor.set(instance);
            labelInputs();

            if (typeof ResizeObserver === 'function') {
                observer = new ResizeObserver(() => {
                    if (!destroyed) instance?.resize?.();
                });
                observer.observe(host);
            }
        } catch {
            instance?.destroy();
            instance = undefined;
            editor.set(null);
            host.replaceChildren();
            editor.set(null);
        }
        return () => {
            destroyed = true;
            observer?.disconnect();
            instance?.destroy();
            editor.set(null);
        };
    }, [disabled, readOnly, ariaLabel, editor]);
    useEffect(() => {
        const active = editor.getSnapshot();
        if (active && active.getText() !== value) active.setText(value);
    }, [value, editor]);
    return (
        <div className="json-text-editor">
            <div
                ref={container}
                hidden={fallback}
                role="application"
                aria-label={fallback ? undefined : ariaLabel}
                aria-invalid={invalid}
                aria-describedby={describedBy}
                style={{ height: '36rem', maxWidth: '100%', minWidth: 0 }}
            />
            {fallback && (
                <textarea
                    className="form-control font-monospace"
                    aria-label={ariaLabel}
                    aria-invalid={invalid}
                    aria-describedby={describedBy}
                    rows={24}
                    maxLength={4000000}
                    value={value}
                    onChange={(event) => { if (!readOnly) onChange(event.target.value); }}
                    disabled={disabled}
                    readOnly={readOnly}
                />
            )}
        </div>
    );
}
