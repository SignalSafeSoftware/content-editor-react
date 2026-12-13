import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { isBootstrapBlock } from '../../blocks/bootstrap/bootstrapRegistry';
import { blockFamily, duplicateBlockFamily, removeBlockFamily, reorderBlocks } from '../../document/commands/authoringActions';
import { contentEditingCommand, isContentEditingTarget } from '../../document/commands/contentEditingCommands';
import type { ContentBlock } from '../../document/contentModel';
import { layoutAncestorIds, orderedSlideBlocks, layoutParent as parentId } from '../../document/tree/layout';
import { isBootstrapInlineTextBlock } from '../../rich-text/BootstrapInlineCanvasEditor';
import { findOutlineElement } from '../outline/collectionNavigation';
import { useCanvasSelectionScroll } from './useCanvasSelectionScroll';
import { useContentSelection } from './useContentSelection';
export type ContentIssueTarget = Readonly<{ id: string; revision: number; field?: string }>;
type PendingFocusTarget = 'outline' | 'tools' | 'inspector';

function pendingFocusTarget(
    pending: Readonly<{ id: string; target: PendingFocusTarget }>,
    canvas: HTMLElement | null,
    inspector: HTMLElement | null,
    tree: HTMLElement | null,
): HTMLElement | null | undefined {
    if (pending.target === 'inspector')
        return inspector?.querySelector<HTMLElement>(
            'input, textarea, select, [contenteditable="true"]',
        );
    if (pending.target === 'tools')
        return findOutlineElement(canvas, 'data-block-id', pending.id)
            ?.querySelector<HTMLElement>('button, input, select');
    return pending.id ? findOutlineElement(tree, 'data-outline-block', pending.id) : tree?.closest('[data-content-collection-tree]')?.querySelector<HTMLElement>('[data-outline-collection][aria-current=step]');
}


/** Own selection, focus and structural commands while the host validates accepted changes. */
export function useContentCanvasController<Data extends { content: ContentBlock[] }>({
    data, editing, tab, setTab, selectionKey: slideSelectionKey, issueTarget,
    inspectorTarget, treeTarget, onChange, focusIssueField, maxBlocks,
}: Readonly<{
    data: Data; editing: boolean; tab: 'Canvas' | 'Settings' | 'Source';
    setTab: (tab: 'Canvas' | 'Settings' | 'Source') => void;
    selectionKey: string | number; issueTarget?: ContentIssueTarget;
    inspectorTarget: HTMLElement | null; treeTarget: HTMLElement | null;
    onChange: (data: Data, label?: string, group?: string) => boolean;
    focusIssueField?: (element: HTMLElement, field?: string) => HTMLElement | null | undefined;
    maxBlocks: number;
}>) {
    const canvas = useRef<HTMLFieldSetElement>(null);
    const rootBreadcrumb = useRef<HTMLButtonElement>(null);
    const { selectedId, setSelectedId, inlineId, setInlineId, collapsedBlocks, toggleBranch, revealAncestors } = useContentSelection(slideSelectionKey);
    const revealCanvasSelection = useCanvasSelectionScroll(canvas, selectedId);
    const orderedBlocks = orderedSlideBlocks(data.content);
    const visibleBlocks = orderedBlocks.filter((block) =>
        layoutAncestorIds(block, data.content).every((id) => !collapsedBlocks.has(id)),
    );
    const [moveAnnouncement, setMoveAnnouncement] = useState('');
    const pendingFocus = useRef<{ id: string; target: PendingFocusTarget } | null>(
        null,
    );
    const [focusRevision, setFocusRevision] = useState(0);
    const requestFocus = useCallback((id: string, target: PendingFocusTarget) => {
        pendingFocus.current = { id, target };
        setFocusRevision((value) => value + 1);
    }, []);

    useEffect(() => {
        const pending = pendingFocus.current;
        if (!pending) return;
        // Puck projects newly selected/inserted content in its own effect. Focus after
        // that projection has mounted, rather than falling back to the slide button.
        const frame = requestAnimationFrame(() => {
            if (pendingFocus.current !== pending) return;
            // Consume this request before focus can synchronously enqueue a newer one.
            pendingFocus.current = null;
            const target = pendingFocusTarget(pending, canvas.current, inspectorTarget, treeTarget);
            const fallback = rootBreadcrumb.current;
            (target ?? fallback)?.focus();
        });
        return () => cancelAnimationFrame(frame);
    }, [data, selectedId, inlineId, treeTarget, inspectorTarget, focusRevision]);

    const closeInline = useCallback(() => {
        requestFocus(inlineId, 'outline');
        setInlineId('');
    }, [inlineId, requestFocus, setInlineId]);

    useEffect(() => {
        if (!editing || tab !== 'Canvas') setInlineId('');
    }, [editing, tab, setInlineId]);
    const startInline = (id: string) => {
        const block = data.content.find((item) => item.props.id === id);
        if (!block || !('text' in block.props) || (isBootstrapBlock(block) && !isBootstrapInlineTextBlock(block))) return;
        revealAncestors(layoutAncestorIds(block, data.content));
        setSelectedId(id);
        setInlineId(id);
        setTab('Canvas');
    };
    const moveBlock = (source: string, target: string, after = false) => {
        const content = reorderBlocks(orderedSlideBlocks(data.content), source, target, after);
        if (JSON.stringify(content) === JSON.stringify(data.content)) return;
        if (!onChange({ ...data, content }, 'Component moved')) return;
        setMoveAnnouncement('Component order updated.');
    };
    const moveBlockBy = (id: string, offset: -1 | 1) => {
        const source = data.content.find((block) => block.props.id === id);
        if (!source) return;
        const siblings = data.content.filter((block) => parentId(block) === parentId(source));
        const target = siblings[siblings.indexOf(source) + offset];
        if (target) moveBlock(id, target.props.id, offset === 1);
    };
    const selectBlock = (id: string) => {
        const block = data.content.find(item => item.props.id === id);
        if (block) revealAncestors(layoutAncestorIds(block, data.content));
        revealCanvasSelection(id);
        if (inlineId) setInlineId('');
        setSelectedId(id);
        setTab('Canvas');
    };
    const [previousIssueTarget, setPreviousIssueTarget] = useState<typeof issueTarget>();
    if (previousIssueTarget !== issueTarget) {
        setPreviousIssueTarget(issueTarget);
        if (issueTarget) setTab('Canvas');
    }
    // Preserve the package selection API's effect ordering with its slide-reset effect.
    useEffect(() => {
        if (issueTarget) {
            setInlineId(issueTarget.field === 'Text' ? issueTarget.id : '');
            setSelectedId(issueTarget.id);
        }
    }, [issueTarget, setInlineId, setSelectedId]);
    useEffect(() => {
        if (selectedId !== issueTarget?.id || !inspectorTarget) return;
        const focus = () => {
            if (issueTarget.field === 'Text') {
                canvas.current
                    ?.querySelector<HTMLElement>(
                        '.content-inline-editor textarea, .content-inline-editor [contenteditable="true"]',
                    )
                    ?.focus();
                return;
            }
            inspectorTarget.querySelectorAll<HTMLDetailsElement>('details').forEach((panel) => {
                panel.open = true;
            });
            focusIssueField?.(inspectorTarget, issueTarget.field)?.focus();
        };
        focus();
        const frame = requestAnimationFrame(focus);
        return () => cancelAnimationFrame(frame);
    }, [issueTarget, selectedId, inspectorTarget, focusIssueField]);

    const focusBlock = (id: string) => {
        requestFocus(id, 'outline');
        selectBlock(id);
    };
    const deleteBlock = (id: string) => {
        const ordered = orderedSlideBlocks(data.content);
        const removed = new Set(blockFamily(data.content, id).map((block) => block.props.id));
        const remaining = ordered.filter((block) => !removed.has(block.props.id));
        const next =
            remaining[
                Math.min(
                    ordered.findIndex((block) => block.props.id === id),
                    remaining.length - 1,
                )
            ];
        if (!onChange({ ...data, content: removeBlockFamily(data.content, id) }, 'Component deleted')) return;
        focusBlock(next?.props.id ?? '');
        setMoveAnnouncement('Component deleted. Undo is available.');
    };
    const duplicateBlock = (id: string) => {
        const family = blockFamily(data.content, id);
        if (!family.length || data.content.length + family.length > maxBlocks) return;
        const duplicated = duplicateBlockFamily(data.content, id);
        if (!duplicated || !onChange({ ...data, content: duplicated.content }, 'Component duplicated')) return;
        focusBlock(duplicated.selectedId);
        setMoveAnnouncement('Component duplicated.');
    };
    const editSelection = (block: ContentBlock) => {
        const id = block.props.id;
        if (isBootstrapBlock(block) ? isBootstrapInlineTextBlock(block) : 'text' in block.props) startInline(id);
        else {
            selectBlock(id);
            requestFocus(id, block.type === 'Image' ? 'tools' : 'inspector');
        }
    };
    const selectionKey = (event: KeyboardEvent<HTMLElement>, id: string) => {
        if (isContentEditingTarget(event.target)) return;
        const command = contentEditingCommand(data.content, visibleBlocks, collapsedBlocks, id, event);
        if (!command) return;
        consumeSelectionEvent(event);
        switch (command.kind) {
            case 'select': focusBlock(command.id); break;
            case 'expand': case 'collapse': toggleBranch(command.id); break;
            case 'move': moveBlockBy(command.id, command.offset); break;
            case 'duplicate': duplicateBlock(command.id); break;
            case 'delete': deleteBlock(command.id); break;
            case 'edit': editSelection(command.block); break;
        }
    };
    return { canvas, rootBreadcrumb, selectedId, setSelectedId, inlineId, setInlineId,
        collapsedBlocks, toggleBranch, orderedBlocks, visibleBlocks, moveAnnouncement,
        requestFocus, closeInline, startInline, moveBlock, selectBlock, focusBlock,
        deleteBlock, duplicateBlock, selectionKey, revealCanvasSelection };
}
function consumeSelectionEvent(event: KeyboardEvent<HTMLElement>): void {
    event.preventDefault(); event.stopPropagation();
}
