import type { AriaAttributes, KeyboardEventHandler, ReactNode, Ref } from 'react';
import { EditorActionIcon } from '../chrome/EditorActionIcon';

/** Collection policy and drag behavior remain owned by the document editor. */
export function EditorCollectionRow({ id, index, title, label, selected, current, expanded, toggleLabel,
    onToggle, onSelect, onKeyDown, selectRef, handle, actions,
}: Readonly<{
    id: string;
    index: number;
    title: string;
    label?: string;
    selected: boolean;
    current?: AriaAttributes['aria-current'];
    expanded?: boolean;
    toggleLabel: string;
    onToggle: () => void;
    onSelect: () => void;
    onKeyDown?: KeyboardEventHandler<HTMLButtonElement>;
    selectRef?: Ref<HTMLButtonElement>;
    handle?: ReactNode;
    actions?: ReactNode;
}>) {
    return <div className={`editor-collection-row${selected ? ' selected' : ''}`}>
        {handle}
        {expanded !== undefined && <button type="button" className="editor-icon-action" aria-label={toggleLabel}
            aria-expanded={expanded} onClick={onToggle}><EditorActionIcon action={expanded ? 'expand' : 'collapse'} /></button>}
        <button ref={selectRef} type="button" className="editor-collection-select text-truncate" data-outline-collection={id}
            aria-label={label} aria-pressed={selected} aria-current={current} title={title} onKeyDown={onKeyDown} onClick={onSelect}>
            {String(index + 1).padStart(2, '0')} {title}
        </button>
        {actions}
    </div>;
}
