import { layoutParent } from '../tree/layout';

type BlockIdentity = Readonly<{ props: Readonly<{ id: string }> }>;
export type ContentEditingCommand<Block extends BlockIdentity = BlockIdentity> =
    | Readonly<{ kind: 'select' | 'delete' | 'duplicate' | 'expand' | 'collapse'; id: string }>
    | Readonly<{ kind: 'edit'; id: string; block: Block }>
    | Readonly<{ kind: 'move'; id: string; offset: -1 | 1 }>;
export type ContentEditingKey = Readonly<{ key: string; altKey: boolean; ctrlKey: boolean; metaKey: boolean }>;

/** One component-navigation contract for outline and canvas, independent of a host document. */
export function contentEditingCommand<Block extends BlockIdentity>(
    blocks: readonly Block[], visible: readonly Block[], collapsed: ReadonlySet<string>, id: string, event: ContentEditingKey,
): ContentEditingCommand<Block> | undefined {
    if (event.altKey) return alternateMoveCommand(event.key, id);
    const block = visible.find(item => item.props.id === id);
    if (!block) return undefined;
    if (event.ctrlKey || event.metaKey) return event.key.toLowerCase() === 'd' ? { kind: 'duplicate', id } : undefined;
    const index = visible.indexOf(block);
    const hasChildren = blocks.some(child => layoutParent(child) === id);
    if (event.key === 'ArrowLeft' && hasChildren && !collapsed.has(id)) return { kind: 'collapse', id };
    if (event.key === 'ArrowRight' && hasChildren) {
        if (collapsed.has(id)) return { kind: 'expand', id };
        const child = visible.find(item => layoutParent(item) === id);
        return child ? { kind: 'select', id: child.props.id } : undefined;
    }
    let adjacent: Block | undefined;
    switch (event.key) {
        case 'ArrowDown': adjacent = visible[index + 1]; break;
        case 'ArrowUp': adjacent = visible[index - 1]; break;
        case 'Home': adjacent = visible[0]; break;
        case 'End': adjacent = visible.at(-1); break;
        case 'ArrowLeft': case 'Escape': return { kind: 'select', id: layoutParent(block) ?? '' };
        case 'Enter': case 'F2': case 'ArrowRight': return { kind: 'edit', id, block };
        case 'Delete': case 'Backspace': return { kind: 'delete', id };
    }
    return adjacent ? { kind: 'select', id: adjacent.props.id } : undefined;
}

/** Native controls, rich text and dialogs own their editing keys. */
export function isContentEditingTarget(target: EventTarget | null): boolean {
    return target instanceof Element && Boolean(target.closest('input, textarea, select, [contenteditable=true], .content-inline-editor, [role=dialog]'));
}
export function contentHistoryCommand(event: ContentEditingKey & Readonly<{ shiftKey?: boolean }>, target: EventTarget | null): 'undo' | 'redo' | undefined {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || isContentEditingTarget(target)) return undefined;
    const key = event.key.toLowerCase();
    if (key !== 'z' && key !== 'y') return undefined;
    return key === 'y' || event.shiftKey ? 'redo' : 'undo';
}

/** Authored disclosure controls and inline editors own their pointer/keyboard events. */
export function isCanvasInteractionTarget(target: EventTarget | null): boolean {
    return target instanceof Element && Boolean(target.closest('[data-puck-overlay-portal], .dropdown-toggle, .dropdown-menu, .content-inline-editor, .content-empty-component'));
}

/** Pointer selection may select authored menu items; their keyboard navigation stays native. */
export function isCanvasPointerInteractionTarget(target: EventTarget | null): boolean {
    if (target instanceof Element && target.closest('.dropdown-item[data-block-id]:not(.disabled):not(:disabled)')) return false;
    return isCanvasInteractionTarget(target);
}

function alternateMoveCommand(key: string, id: string): Readonly<{kind: 'move'; id: string; offset: -1 | 1}> | undefined {
    if (key === 'ArrowUp' || key === 'ArrowDown') return {kind: 'move', id, offset: key === 'ArrowUp' ? -1 : 1};
    return undefined;
}
