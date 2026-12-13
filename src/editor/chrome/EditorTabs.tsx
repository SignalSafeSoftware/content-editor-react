import type { KeyboardEvent, ReactNode } from 'react';
import { useRef } from 'react';
import { useEditorControlContrast } from '../../appearance/contrast/useEditorControlContrast';

function nextTab(key: string, index: number, count: number): number | undefined {
    switch (key) {
        case 'ArrowRight': return (index + 1) % count;
        case 'ArrowLeft': return (index + count - 1) % count;
        case 'Home': return 0;
        case 'End': return count - 1;
        default: return undefined;
    }
}

/** Controlled tabs share roving focus, keyboard navigation and panel relationships. */
export function EditorTabs<T extends string>({ id, label, items, value, onChange, panelId, onClose, closeLabel, getLabel }: Readonly<{
    id: string;
    label: string;
    items: readonly T[];
    value: T;
    /** Visible content is independent of the item identity used by selection and callbacks. */
    getLabel?: (item: T) => ReactNode;
    onChange: (value: T) => void;
    panelId?: string | ((name: T, index: number) => string);
    onClose?: (name: T) => void;
    closeLabel?: (name: T) => string | undefined;
}>) {
    const contrast=useRef<HTMLDivElement>(null);
    useEditorControlContrast(contrast);
    function key(event: KeyboardEvent<HTMLButtonElement>, index: number) {
        const target = nextTab(event.key, index, items.length);
        if (target === undefined) return;
        const next = items[target];
        if (next === undefined) return;
        event.preventDefault();
        onChange(next);
        const buttons = event.currentTarget.closest('[role="tablist"]')?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
        buttons?.item(target)?.focus();
    }
    return <div ref={contrast} role="tablist" aria-label={label} className="nav nav-tabs editor-tabs">
        {items.map((name, index) => {
            const close = onClose ? closeLabel?.(name) : undefined;
            const tab = <button type="button" role="tab" key={name} id={`${id}-${index}`}
                aria-controls={typeof panelId === 'function' ? panelId(name, index) : panelId ?? `${id}-panel-${name}`} aria-selected={value === name}
                tabIndex={value === name ? 0 : -1} className={`nav-link${value === name ? ' active' : ''}`}
                onKeyDown={event => key(event, index)} onClick={() => onChange(name)}>{getLabel ? getLabel(name) : name}</button>;
            return close ? <div key={name} role="presentation" className={`nav-link editor-closable-tab${value === name ? ' active' : ''}`}>
                {tab}<button type="button" className="editor-tab-close" aria-label={close} title={close} onClick={() => onClose?.(name)}>×</button>
            </div> : tab;
        })}
    </div>;
}
