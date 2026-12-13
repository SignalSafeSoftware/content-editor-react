import {useRef} from 'react';
import {useEditorControlContrast} from './useEditorControlContrast';
import type { KeyboardEvent } from 'react';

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
export function EditorTabs<T extends string>({ id, label, items, value, onChange, panelId }: Readonly<{
    id: string;
    label: string;
    items: readonly T[];
    value: T;
    onChange: (value: T) => void;
    panelId?: string | ((name: T, index: number) => string);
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
        const buttons = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
        buttons?.item(target)?.focus();
    }
    return <div ref={contrast} role="tablist" aria-label={label} className="nav nav-tabs editor-tabs">
        {items.map((name, index) => <button type="button" role="tab" key={name} id={`${id}-${index}`}
            aria-controls={typeof panelId === 'function' ? panelId(name, index) : panelId ?? `${id}-panel-${name}`} aria-selected={value === name}
            tabIndex={value === name ? 0 : -1} className={`nav-link${value === name ? ' active' : ''}`}
            onKeyDown={event => key(event, index)} onClick={() => onChange(name)}>{name}</button>)}
    </div>;
}
