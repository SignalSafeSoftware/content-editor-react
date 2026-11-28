import type { ReactNode } from 'react';
import { useContentReorderTarget } from './useContentReorderTarget';

/** A visible insertion edge follows the same before/after rule used on drop. */
export function ReorderTarget({ type, scope = 'root', label, className, onMove, children }: Readonly<{
    type: string; scope?: string; label: string; className: string;
    onMove: (source: string, after: boolean) => void; children: ReactNode;
}>) {
    const { edge, handlers } = useContentReorderTarget(type, scope, onMove);
    return <div {...handlers} className={`lesson-reorder-target ${className}`} data-drop-position={edge} data-drop-label={edge ? `Move ${edge} ${label}` : undefined}>{children}</div>;
}
