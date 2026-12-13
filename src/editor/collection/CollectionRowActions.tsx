import type { Ref } from 'react';
import { EditorActionIcon } from '../chrome/EditorActionIcon';

type Action = 'duplicate' | 'up' | 'down' | 'add' | 'delete';
const ACTIONS: readonly Action[] = ['duplicate', 'up', 'down', 'add', 'delete'];

/** One owner for page/slide row actions; document policy stays with the host. */
export function CollectionRowActions({ index, count, readOnly, duplicateDisabled, addDisabled,
    labels, titles, className, addButtonRef, onDuplicate, onMove, onAdd, onDelete, showMove = true,
}: Readonly<{
    showMove?: boolean;
    addButtonRef?: Ref<HTMLButtonElement>;
    index: number;
    count: number;
    readOnly: boolean;
    duplicateDisabled: boolean;
    addDisabled: boolean;
    labels: Readonly<Record<Action, string>>;
    titles: Readonly<Record<Action, string>>;
    className: string;
    onDuplicate: () => void;
    onMove: (offset: -1 | 1) => void;
    onAdd: () => void;
    onDelete: () => void;
}>) {
    const disabled = { duplicate: duplicateDisabled, up: index === 0, down: index === count - 1, add: addDisabled, delete: count === 1 };
    const actions = { duplicate: onDuplicate, up: () => onMove(-1), down: () => onMove(1), add: onAdd, delete: onDelete };
    return <div className={className}>{ACTIONS.filter(action => showMove || (action !== 'up' && action !== 'down')).map(action => <button ref={action === 'add' ? addButtonRef : undefined} key={action} type="button" className="editor-icon-action" aria-label={labels[action]} title={titles[action]} disabled={readOnly || disabled[action]} onClick={() => actions[action]()}><EditorActionIcon action={action} /></button>)}</div>;
}
