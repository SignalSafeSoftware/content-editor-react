/** Vertical trees reserve Left/Right for branches; grids use both axes. */
export function collectionKeyIndex(key: string, index: number, count: number, grid = false): number | undefined {
    let next: number;
    if (key === 'Home') next = 0;
    else if (key === 'End') next = count - 1;
    else if (key === 'ArrowDown' || (grid && key === 'ArrowRight')) next = index + 1;
    else if (key === 'ArrowUp' || (grid && key === 'ArrowLeft')) next = index - 1;
    else return undefined;
    return next >= 0 && next < count ? next : undefined;
}

/** Compare values rather than interpolating authored identifiers into selectors. */
export function findOutlineElement(root: HTMLElement | null, attribute: string, id: string): HTMLElement | undefined {
    return Array.from(root?.querySelectorAll<HTMLElement>(`[${attribute}]`) ?? []).find(element => element.getAttribute(attribute) === id);
}

export type CollectionEditingCommand =
    | Readonly<{ kind: 'select'; index: number }>
    | Readonly<{ kind: 'move'; offset: -1 | 1 }>
    | Readonly<{ kind: 'duplicate' | 'delete' | 'expand' | 'collapse' | 'edit' }>;

/** Page and slide rows share navigation and authoring keys; hosts enforce their limits. */
export function collectionEditingCommand(event: Readonly<{ key: string; altKey: boolean; ctrlKey: boolean; metaKey: boolean }>, index: number, count: number): CollectionEditingCommand | undefined {
    if (event.altKey) return event.key === 'ArrowUp' || event.key === 'ArrowDown' ? { kind: 'move', offset: event.key === 'ArrowUp' ? -1 : 1 } : undefined;
    if (event.ctrlKey || event.metaKey) return event.key.toLowerCase() === 'd' ? { kind: 'duplicate' } : undefined;
    const adjacent = collectionKeyIndex(event.key, index, count);
    if (adjacent !== undefined) return { kind: 'select', index: adjacent };
    switch (event.key) {
        case 'Delete': case 'Backspace': return { kind: 'delete' };
        case 'ArrowRight': return { kind: 'expand' };
        case 'ArrowLeft': return { kind: 'collapse' };
        case 'Enter': case 'F2': return { kind: 'edit' };
        default: return undefined;
    }
}
