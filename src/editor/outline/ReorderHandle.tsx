import type { DragEvent } from 'react';
import { EditorActionIcon } from '../chrome/EditorActionIcon';
export function reorderScope(type: string, scope: string): string {
    return `${type}-scope-${scope.toLowerCase()}`;
}

export const SLIDE_DRAG_TYPE = 'application/x-deliveryplus-slide';
export const BLOCK_DRAG_TYPE = 'application/x-deliveryplus-block';
export function acceptsReorder(event: DragEvent, type: string): boolean {
    return Array.from(event.dataTransfer.types).includes(type);
}
export function dropAfter(event: DragEvent<HTMLElement>): boolean {
    const bounds = event.currentTarget.getBoundingClientRect();
    return event.clientY > bounds.top + bounds.height / 2;
}
export function startReorder(event: DragEvent<HTMLElement>, type: string, id: string, scope = 'root'): void {
    event.dataTransfer.setData(type, id);
    event.dataTransfer.setData(reorderScope(type, scope), id);
    event.dataTransfer.effectAllowed = 'move';
}

/** Native drag plus a keyboard equivalent; movement controls never edit content. */
export function ReorderHandle({
    id,
    label,
    type,
    onMove,
    scope = 'root',
}: Readonly<{
    scope?: string;
    id: string;
    label: string;
    type: string;
    onMove: (offset: -1 | 1) => void;
}>) {
    return (
        <button
            type="button"
            draggable
            className="editor-icon-action lesson-reorder-handle"
            aria-label={`Reorder ${label}`}
            title="Drag to reorder. Alt+Arrow Up or Down also moves this item."
            onDragStart={(event) => {
                startReorder(event, type, id, scope);
            }}
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
                if (event.altKey && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
                    event.preventDefault();
                    event.stopPropagation();
                    onMove(event.key === 'ArrowUp' ? -1 : 1);
                }
            }}
        >
            <EditorActionIcon action="grip" />
        </button>
    );
}
