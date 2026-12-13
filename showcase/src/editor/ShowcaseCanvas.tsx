import { EmptyContent } from '@signalsafe/content-editor-react/EmptyContent';
import { EditorCanvasScroll } from '@signalsafe/content-editor-react/EditorCanvasScroll';
import { ColumnContent } from '@signalsafe/content-editor-react/ColumnContent';
import { useCanvasThemeAttributes } from '@signalsafe/content-editor-react/CanvasTheme';
import { editorContainerFluid } from '@signalsafe/content-editor-react/EditorContainerFields';
import { responsiveContainerClassName } from '@signalsafe/content-editor-react/responsiveLayout';
import { BootstrapInlineCanvasEditor, hasBootstrapInlineTextContent, isBootstrapInlineTextBlock } from '@signalsafe/content-editor-react/BootstrapInlineCanvasEditor';
import { Container } from 'react-bootstrap';
import { isContentEditingTarget, isCanvasInteractionTarget, isCanvasPointerInteractionTarget } from '@signalsafe/content-editor-react/contentEditingCommands';
import type { HTMLAttributes, ReactNode } from 'react';
import { BootstrapBlockRenderer } from '@signalsafe/content-editor-react/BootstrapBlockRenderer';
import { ContentInteractionProvider } from '@signalsafe/content-editor-react/ContentInteractionProvider';
import { bootstrapBlockDefinition, type BootstrapBlock } from '@signalsafe/content-editor-react/bootstrapRegistry';
import { BLOCK_DRAG_TYPE, startReorder } from '@signalsafe/content-editor-react/ReorderHandle';
import { useContentReorderTarget } from '@signalsafe/content-editor-react/useContentReorderTarget';
import { type ShowcaseEditor } from './useShowcaseEditor';

type RichText = Extract<BootstrapBlock, { type: 'Text' | 'CardTitle' | 'CardSubtitle' | 'CardText' | 'FormLabel' | 'InputGroupText' | 'DropdownHeader' }>;
function hasRichText(block: BootstrapBlock): block is RichText { return isBootstrapInlineTextBlock(block); }
function EmptyContainer({ block, editor }: Readonly<{ block: BootstrapBlock; editor: ShowcaseEditor }>) {
    return <EmptyContent type={block.type} onClick={() => { editor.select(block.props.id); editor.setAddOpen(true); }}
        onDragOver={event => { if (event.dataTransfer.types.includes(BLOCK_DRAG_TYPE)) { event.preventDefault(); event.stopPropagation(); } }}
        onDrop={event => { event.preventDefault(); event.stopPropagation(); editor.relocate(block.props.id, event.dataTransfer.getData(BLOCK_DRAG_TYPE)); }} />;
}
function CanvasBlock({ block, editor }: Readonly<{ block: BootstrapBlock; editor: ShowcaseEditor }>) {
    const { edge, handlers } = useContentReorderTarget(BLOCK_DRAG_TYPE, block.props.parentId ?? 'root', (source, after) => editor.move(source, block.props.id, after));
    const active = !editor.preview && editor.inlineId === block.props.id;
    const movable = !editor.preview && !active;
    const surface: HTMLAttributes<HTMLElement> & { 'data-block-id': string; 'data-selected'?: boolean } = {
        'data-block-id': block.props.id,
        'data-selected': !editor.preview && editor.selectedId === block.props.id,
        tabIndex: !editor.preview && !active ? 0 : undefined,
        className: canvasBlockClasses(editor.preview, hasRichText(block), edge),
        draggable: movable,
        onDragStart: movable ? event => { event.stopPropagation(); if (isContentEditingTarget(event.target)) {return;} editor.select(block.props.id); startReorder(event, BLOCK_DRAG_TYPE, block.props.id, block.props.parentId ?? 'root'); } : undefined,
        ...(movable ? handlers : {}),
    };
    const children = editor.blocks.filter(child => child.props.parentId === block.props.id);
    return <BootstrapBlockRenderer block={block} surfaceProps={surface}>
        {canvasBlockContent(block, editor, active, children.length)}
    </BootstrapBlockRenderer>;
}

function canvasBlockContent(block: BootstrapBlock, editor: ShowcaseEditor, active: boolean, childCount: number): ReactNode {
    if (hasRichText(block)) {
        if (active) {return <BootstrapInlineCanvasEditor text={block.props.text} format={block.props.format} onChange={text => editor.changeProperties(block.props.id, {text, format: 'html'})} onClose={editor.closeText} />;}
        return !editor.preview && !hasBootstrapInlineTextContent(block) ? <span className="content-empty-text">Add text</span> : undefined;
    }
    if (block.type === 'Column' && !editor.preview && !childCount) {return <ColumnContent empty onAdd={() => {editor.select(block.props.id); editor.setAddOpen(true);}}
        onDragOver={event => {if (event.dataTransfer.types.includes(BLOCK_DRAG_TYPE)) {event.preventDefault(); event.stopPropagation();}}}
        onDrop={event => {event.preventDefault(); event.stopPropagation(); editor.relocate(block.props.id, event.dataTransfer.getData(BLOCK_DRAG_TYPE));}} />;}
    if (childCount) {return <BlockTree editor={editor} parentId={block.props.id} />;}
    return !editor.preview && bootstrapBlockDefinition(block.type).allowedChildren.length > 0 ? <EmptyContainer block={block} editor={editor} /> : undefined;
}
function BlockTree({ editor, parentId }: Readonly<{ editor: ShowcaseEditor; parentId?: string }>) {
    return <>{editor.blocks.filter(block => block.props.parentId === parentId).map(block => <CanvasBlock key={block.props.id} block={block} editor={editor} />)}</>;
}
function targetBlock(target: EventTarget | null): string | undefined {
    return target instanceof Element ? target.closest<HTMLElement>('[data-block-id]')?.dataset.blockId : undefined;
}
export function ShowcaseCanvas({ editor, status }: Readonly<{ editor: ShowcaseEditor; status?: ReactNode }>) {
    const themeAttributes = useCanvasThemeAttributes();
    const { canvasRef } = editor;
    return <EditorCanvasScroll status={status} viewport={editor.viewport} className="preview-scroll" role="region" aria-label="Page canvas"><div {...themeAttributes} ref={canvasRef} className="preview-surface content-authoring-canvas" data-editing={!editor.preview} data-viewport={editor.viewport}
        style={{ width: editor.viewport === 'fluid' ? '100%' : `${editor.viewport}px` }}
        onClickCapture={event => {
            if (editor.preview || !(event.target instanceof Element) || event.target.closest('.content-inline-editor, .content-empty-component')) {return;}
            if (event.target.closest('[role="tab"], .accordion-button')) {
                const owner = event.target.closest('.accordion-button') ? event.target.closest('.accordion') : event.target.closest('[role="tablist"]');
                editor.select(targetBlock(owner) ?? ''); return;
            }
            if (isCanvasPointerInteractionTarget(event.target)) {return;}
            const id = targetBlock(event.target); const block = editor.blocks.find(item => item.props.id === id);
            event.preventDefault(); event.stopPropagation();
            if (block && hasRichText(block)) {editor.openText(block.props.id);} else {editor.select(id ?? '', id ? 'canvas' : undefined);}
        }}
        onDoubleClickCapture={event => { if (!editor.preview && !isContentEditingTarget(event.target) && !isCanvasInteractionTarget(event.target)) { const id = targetBlock(event.target); if (id) {editor.edit(id);} } }}
        onKeyDownCapture={event => { if (event.target instanceof Element && event.target.closest('[role="tab"], .accordion-button')) {return;} if (!isContentEditingTarget(event.target) && !isCanvasInteractionTarget(event.target)) { const id = targetBlock(event.target); if (id) {editor.selectionKey(event, id);} } }}
        onDragOver={event => { if (!editor.preview && !targetBlock(event.target) && event.dataTransfer.types.includes(BLOCK_DRAG_TYPE)) {event.preventDefault();} }}
        onDrop={event => { if (!editor.preview && !targetBlock(event.target)) { event.preventDefault(); editor.relocate('', event.dataTransfer.getData(BLOCK_DRAG_TYPE)); } }}>
        <ContentInteractionProvider key={`${editor.page.id}:${editor.revision}`} blocks={editor.blocks} resetKey={`${editor.page.id}:${editor.revision}`} authoring={!editor.preview} selectedId={editor.selectedId}>
            <Container fluid={editorContainerFluid(editor.page.width)} data-content-page={editor.page.id} className={`page-content ${responsiveContainerClassName(editorContainerFluid(editor.page.width))} p-${editor.page.padding} bg-${editor.page.background}`}>
            {!editor.preview && !editor.blocks.length ? <button className="content-empty-component" type="button" onClick={() => editor.setAddOpen(true)}>Add your first component</button> : <BlockTree editor={editor} />}
            </Container>
        </ContentInteractionProvider>
    </div></EditorCanvasScroll>;
}

function canvasBlockClasses(preview: boolean, richText: boolean, edge: string | undefined): string {
    const editable = !preview && richText ? 'showcase-editable-text ' : '';
    const drop = !preview && edge ? `showcase-drop-${edge}` : '';
    return editable + drop;
}
