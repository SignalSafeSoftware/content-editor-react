import { EditorIssuesPanel } from '../editor/chrome/EditorIssuesPanel';
import { EditorPanel } from '../editor/chrome/EditorPanel';
import { ContentOutline } from '../editor/outline/ContentOutline';
import { EditorCollectionAdd } from '../editor/collection/EditorCollectionAdd';
import { bootstrapBlockDefinition, isBootstrapBlock } from '../blocks/bootstrap/bootstrapRegistry';
import { MAX_PAGE_COMPONENTS } from './contentDocument';
import type { ContentBlock } from '../document/contentModel';
import type { PageEditorState } from './usePageEditor';

export function PageEditorTree({ editor }: Readonly<{ editor: Omit<PageEditorState, 'ordered' | 'visible'> & {ordered: ContentBlock[];visible:ContentBlock[]} }>) {
    const { preview, outlineRef } = editor;
    return <nav ref={outlineRef} className="component-outline" aria-label="Elements tree">
        <EditorPanel title="Elements" fields={false} actions={<EditorCollectionAdd label="Add element" disabled={preview || editor.blocks.length >= MAX_PAGE_COMPONENTS} onAdd={() => editor.openAdd(editor.page.id)} />}>
            <div className="editor-tree-list">
                <ContentOutline blocks={editor.blocks} orderedBlocks={editor.ordered} visibleBlocks={editor.visible} selected={editor.selected} selectionPath={editor.path} collapsedBlocks={editor.collapsed}
                    readOnly={preview} componentLimit={MAX_PAGE_COMPONENTS} componentLabel={block => isBootstrapBlock(block) ? bootstrapBlockDefinition(block.type).label : block.type} toggleBranch={editor.toggleBranch} selectionKey={editor.selectionKey}
                    selectBlock={id => editor.select(id)} moveBlock={editor.move} deleteBlock={editor.remove} duplicateBlock={editor.duplicate} />
            </div>
        </EditorPanel>
        {!preview && <EditorIssuesPanel count={editor.error ? 1 : 0}>{editor.error ? <p role="alert" className="text-danger p-3 m-0">{editor.error}</p> : undefined}</EditorIssuesPanel>}
    </nav>;
}
