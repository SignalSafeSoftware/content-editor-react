import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { blockFamily } from '../../document/commands/authoringActions';
import type { ContentBlock } from '../../document/contentModel';
import { layoutAncestorIds, layoutParent as parentId } from '../../document/tree/layout';
import { EditorActionIcon } from '../chrome/EditorActionIcon';
import { ComponentPickerIcon } from '../palette/ComponentPickerIcon';
import { nestedComponentLabel } from './nestedComponentLabel';
import { BLOCK_DRAG_TYPE, startReorder } from './ReorderHandle';
import { ReorderTarget } from './ReorderTarget';

export function ContentOutline({visibleBlocks, orderedBlocks, blocks, selected, selectionPath, collapsedBlocks,
    componentLabel, toggleBranch, selectionKey, selectBlock, moveBlock, duplicateBlock, deleteBlock, children, readOnly = false, componentLimit = 100,
}: Readonly<{
    visibleBlocks: readonly ContentBlock[];
    orderedBlocks: readonly ContentBlock[];
    blocks: readonly ContentBlock[];
    selected: ContentBlock | undefined;
    selectionPath: readonly ContentBlock[];
    collapsedBlocks: ReadonlySet<string>;
    componentLabel: (block: ContentBlock) => string;
    toggleBranch: (id: string) => void;
    selectionKey: (event: KeyboardEvent<HTMLElement>, id: string) => void;
    selectBlock: (id: string) => void;
    moveBlock: (source: string, target: string, after?: boolean) => void;
    duplicateBlock: (id: string) => void;
    deleteBlock: (id: string) => void;
    children?: ReactNode;
    readOnly?: boolean;
    componentLimit?: number;
}>) {
    const outline = useRef<HTMLDivElement>(null);
    const revealedId = useRef('');
    useEffect(() => {
        if (!selected) { revealedId.current = ''; return; }
        if (revealedId.current === selected.props.id) return;
        for (const ancestor of selectionPath) {
            if (ancestor !== selected && collapsedBlocks.has(ancestor.props.id)) toggleBranch(ancestor.props.id);
        }
        // The unconditional owned div is attached before this synchronous effect setup.
        const root = outline.current as HTMLDivElement;
        const row = Array.from(root.querySelectorAll<HTMLElement>('[data-outline-block]'))
            .find(element => element.dataset.outlineBlock === selected.props.id);
        const scroller = root.closest<HTMLElement>('.editor-tree-list, .slide-tree-list');
        if (!row) return;
        revealedId.current = selected.props.id;
        if (!scroller) return;
        const bounds = row.getBoundingClientRect(), viewport = scroller.getBoundingClientRect();
        if (bounds.top < viewport.top) scroller.scrollTop += bounds.top - viewport.top;
        else if (bounds.bottom > viewport.bottom) scroller.scrollTop += bounds.bottom - viewport.bottom;
    }, [selected, selectionPath, collapsedBlocks, toggleBranch, visibleBlocks]);
    const byId = new Map(blocks.map(block => [block.props.id, block]));
    return <div ref={outline} className="content-outline editor-panel"><div className="editor-list-group">
                            {visibleBlocks.map((block) => {
                                const index = orderedBlocks.indexOf(block);
                                const label = componentLabel(block);
                                const ancestors = layoutAncestorIds(block, blocks);
                                const ancestorLabels = ancestors.flatMap(id => {
                                    const owner = byId.get(id);
                                    return owner ? [componentLabel(owner)] : [];
                                });
                                const shortLabel = nestedComponentLabel(label, ancestorLabels);
                                const hasChildren = blocks.some(
                                    (child) => parentId(child) === block.props.id,
                                );
                                return (
                                    <ReorderTarget
                                        className={outlineRowClass(block, selected, selectionPath)}
                                        key={block.props.id}
                                        type={BLOCK_DRAG_TYPE}
                                        scope={parentId(block) ?? 'root'}
                                        label={`${index + 1}. ${componentLabel(block)}`}
                                        onMove={(source, after) => { if (!readOnly) moveBlock(source, block.props.id, after); }}
                                    >
                                        {hasChildren ? (
                                            <button
                                                type="button"
                                                className="editor-icon-action"
                                                style={{
                                                    marginLeft: `${ancestors.length * 0.75}rem`,
                                                }}
                                                aria-label={`${collapsedBlocks.has(block.props.id) ? 'Expand' : 'Collapse'} ${componentLabel(block)} ${index + 1}`}
                                                aria-expanded={!collapsedBlocks.has(block.props.id)}
                                                onClick={() => toggleBranch(block.props.id)}
                                            >
                                                <EditorActionIcon action={collapsedBlocks.has(block.props.id) ? 'collapse' : 'expand'} />
                                            </button>
                                        ) : null}
                                        <button
                                            type="button"
                                            className="block-row editor-list-item"
                                            style={{
                                                paddingLeft: hasChildren
                                                    ? '0.25rem'
                                                    : `${2 + ancestors.length * 0.75}rem`,
                                            }}
                                            draggable={!readOnly}
                                            onDragStart={(event) => {
                                                if (readOnly) return;
                                                startReorder(event, BLOCK_DRAG_TYPE, block.props.id, parentId(block) ?? 'root');
                                            }}
                                            title={label}
                                            aria-label={`${index + 1}. ${componentLabel(block)}`}
                                            onKeyDown={(event) =>
                                                selectionKey(event, block.props.id)
                                            }
                                            data-outline-block={block.props.id}
                                            aria-pressed={block === selected}
                                            onClick={() => selectBlock(block.props.id)}
                                        >
                                            <span className="content-outline-icon"><ComponentPickerIcon type={block.type} /></span>
                                            <span className="content-outline-selector text-truncate">{shortLabel}</span>
                                        </button>
                                        {block === selected && (
                                            <div className="list-row-actions">
                                                <button
                                                    type="button"
                                                    className="editor-icon-action"
                                                    aria-label="Duplicate component"
                                                    title="Duplicate component"
                                                    disabled={
                                                        readOnly || blocks.length +
                                                            blockFamily(
                                                                blocks,
                                                                block.props.id,
                                                            ).length >
                                                        componentLimit
                                                    }
                                                    onClick={() => duplicateBlock(block.props.id)}
                                                >
                                                    <EditorActionIcon action="duplicate" />
                                                </button>
                                                <button
                                                    type="button"
                                                    className="editor-icon-action"
                                                    disabled={readOnly}
                                                    aria-label="Delete block"
                                                    title="Delete block"
                                                    onClick={() => deleteBlock(block.props.id)}
                                                >
                                                    <EditorActionIcon action="delete" />
                                                </button>
                                            </div>
                                        )}
                                    </ReorderTarget>
                                );
                            })}
{children}</div></div>;
}
function outlineRowClass(block: ContentBlock, selected: ContentBlock | undefined, path: readonly ContentBlock[]): string {
    if (block === selected) return 'editor-list-row selected';
    if (path.includes(block)) return 'editor-list-row selection-ancestor';
    return 'editor-list-row';
}

