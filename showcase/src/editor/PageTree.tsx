import { EditorIssuesPanel } from '@signalsafe/content-editor-react/EditorIssuesPanel';
import { EditorPanel } from '@signalsafe/content-editor-react/EditorPanel';
import { ContentOutline } from '@signalsafe/content-editor-react/ContentOutline';
import { EditorCollectionAdd } from '@signalsafe/content-editor-react/EditorCollectionAdd';
import { bootstrapBlockDefinition, isBootstrapBlock } from '@signalsafe/content-editor-react/bootstrapRegistry';
import { MAX_PAGE_COMPONENTS } from '../document/contentDocument';
import type { ContentBlock } from '@signalsafe/content-editor-react/contentModel';
import type { ShowcaseEditor } from './useShowcaseEditor';

export function PageTree({ editor }: Readonly<{ editor: Omit<ShowcaseEditor, 'ordered' | 'visible'> & {ordered: ContentBlock[];visible:ContentBlock[]} }>) {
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
