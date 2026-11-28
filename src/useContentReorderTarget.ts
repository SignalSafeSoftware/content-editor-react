import { useEffect, useState, type HTMLAttributes } from 'react';
import { acceptsReorder, dropAfter, reorderScope } from './ReorderHandle';

/** The same validated insertion edge for an outline row or a native canvas surface. */
export function useContentReorderTarget(type: string, scope: string, onMove: (source: string, after: boolean) => void) {
    const [edge, setEdge] = useState<'before' | 'after'>();
    useEffect(() => {
        if (!edge) return;
        const clear = () => setEdge(undefined);
        document.addEventListener('dragend', clear);
        return () => document.removeEventListener('dragend', clear);
    }, [edge]);
    const handlers: Pick<HTMLAttributes<HTMLElement>, 'onDragOver' | 'onDragLeave' | 'onDrop'> = {
        onDragOver: event => {
            if (!acceptsReorder(event, type)) return;
            const scopes = Array.from(event.dataTransfer.types).filter(value => value.startsWith(`${type}-scope-`));
            if (scopes.length && !scopes.includes(reorderScope(type, scope))) { event.dataTransfer.dropEffect = 'none'; setEdge(undefined); return; }
            event.preventDefault(); event.stopPropagation(); event.dataTransfer.dropEffect = 'move'; setEdge(dropAfter(event) ? 'after' : 'before');
        },
        onDragLeave: event => {
            if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setEdge(undefined);
        },
        onDrop: event => {
            if (!acceptsReorder(event, type)) return;
            event.preventDefault(); event.stopPropagation();
            const scopes = Array.from(event.dataTransfer.types).filter(value => value.startsWith(`${type}-scope-`));
            if (!scopes.length || scopes.includes(reorderScope(type, scope))) onMove(event.dataTransfer.getData(type), dropAfter(event));
            setEdge(undefined);
        },
    };
    return { edge, handlers };
}
