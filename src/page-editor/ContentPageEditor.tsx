import { EditorCommandBar } from '../editor/chrome/EditorCommandBar';
import { InspectorDraftProvider } from '../editor/inspector/InspectorDrafts';
import { EditorHistoryControls } from '../editor/chrome/EditorHistoryControls';
import { EditorStatusBar } from '../editor/chrome/EditorStatusBar';
import type { EditorSiteTheme } from '../editor/chrome/EditorLayoutMenu';
import { EditorSidebarLayout } from '../editor/chrome/EditorSidebarLayout';
import { EditorPreviewToggle } from '../editor/chrome/EditorPreviewToggle';
import { EditorPanel } from '../editor/chrome/EditorPanel';
import { EditorTabs } from '../editor/chrome/EditorTabs';
import { EditorCanvasToolbar } from '../editor/canvas/EditorCanvasToolbar';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Modal } from 'react-bootstrap';
import { BootstrapProperties } from '../editor/inspector/BootstrapProperties';
import { ComponentPicker } from '../editor/palette/ComponentPicker';
import { ContentKeyboardHelp } from '../editor/workspace/ContentKeyboardHelp';
import { bootstrapBlockDefinition } from '../blocks/bootstrap/bootstrapRegistry';
import { canInsert, MAX_COMPONENTS, showcasePolicy } from './composition';
import { usePageEditor, type PageEditorSessions, type PageEditorState } from './usePageEditor';
import { PageEditorCanvas } from './PageEditorCanvas';
import { PageEditorTree } from './PageEditorTree';
import { PageEditorProperties } from './PageEditorProperties';
import { PageEditorSource } from './PageEditorSource';
import type { PageEditorSeed, PageEditorPersistence } from './pageEditorPersistence';
import type { ContentDocument } from './contentDocument';

export function ContentPageEditor({ seed, sessions: suppliedSessions, siteTheme, sourceReadOnly = false, persistence, onChange, commands, status, footer, disabled = false, validate, title = 'Content Editor' }: Readonly<{
 seed: PageEditorSeed;
 sessions?: PageEditorSessions;
 siteTheme?: EditorSiteTheme;
 sourceReadOnly?: boolean;
 persistence?: PageEditorPersistence;
 onChange?: (document: ContentDocument) => void;
 commands?: (editor: PageEditorState, state: { pendingSource: boolean; showCanvas: () => void }) => ReactNode;
 status?: (editor: PageEditorState) => ReactNode;
 footer?: ReactNode;
 disabled?: boolean;
 validate?: (document: ContentDocument) => boolean;
 title?: string;
}>) {
    const [localSessions] = useState<PageEditorSessions>(() => new Map());
    const sessions = suppliedSessions ?? localSessions;
    const [tab, setTab] = useState('Canvas');
    const [pendingSource, setPendingSource] = useState(false);
    const [sidebarControlsTarget, setSidebarControlsTarget] = useState<HTMLSpanElement | null>(null);
    const editor = usePageEditor(seed, sessions, () => setTab('Canvas'), persistence, disabled, validate);
    const tabId = useId();
    const changed = useRef(onChange);
    useEffect(() => { changed.current = onChange; }, [onChange]);
    const notified = useRef(editor.document);
    useEffect(() => {
        if (editor.document === notified.current) return;
        notified.current = editor.document;
        changed.current?.(editor.document);
    }, [editor.document]);
    const { blocks, selected, selectedId, preview, inspectorRef } = editor;
    return <InspectorDraftProvider><section className="content-editor-shell" data-preview={preview} aria-label="Content authoring" onKeyDownCapture={editor.shortcut}>
        <output className="visually-hidden" aria-live="polite">{editor.announcement}</output>
        <Modal show={editor.addOpen && !preview} onHide={() => editor.setAddOpen(false)} restoreFocus={false}
            onExited={editor.restoreOutlineFocus} aria-labelledby="add-component-title" centered size="lg" scrollable>
            <Modal.Header closeButton><Modal.Title id="add-component-title">Add element</Modal.Title></Modal.Header>
            <Modal.Body className="component-picker-body">
                {editor.error && <p role="alert" className="text-danger">{editor.error}</p>}
                <p>Select an owning component to add its parts. Compound components include starter content.</p>
                <ComponentPicker groups={showcasePolicy.groups}
                    label={type => showcasePolicy.definition(type).label} canInsert={type => canInsert(blocks, selectedId, type)} full={blocks.length >= MAX_COMPONENTS} onInsert={editor.add} />
            </Modal.Body>
            <Modal.Footer><button className="btn btn-secondary" type="button" onClick={() => editor.setAddOpen(false)}>Cancel</button></Modal.Footer>
        </Modal>
        <EditorCommandBar title={title} label="Content actions">
                <span ref={setSidebarControlsTarget} />
                <EditorPreviewToggle preview={preview} onChange={editor.setMode} />
                <EditorHistoryControls canUndo={editor.history.canUndo} canRedo={editor.history.canRedo} disabled={preview} undo={() => editor.travel('undo')} redo={() => editor.travel('redo')} />
                {commands?.(editor, { pendingSource, showCanvas: () => setTab('Canvas') })}
        </EditorCommandBar>
        {status?.(editor)}
        <EditorSidebarLayout className="showcase-editor content-editor-columns" role="group" aria-label="Content composition" showRight={!preview} controlsTarget={sidebarControlsTarget} {...(siteTheme === undefined ? {} : { siteTheme })} layoutCanvas>
            <PageEditorTree editor={editor} />
            <section className="example-canvas" aria-label="Live component preview">
                <div className="nav nav-tabs editor-workspace-tabs">
                    <EditorTabs id={tabId} label="Content editor views" items={['Canvas', 'Settings', 'Source']} value={tab} onChange={setTab} />
                </div>
                <div className="editor-tab-content" role="tabpanel" id={`${tabId}-panel-Canvas`} aria-labelledby={`${tabId}-0`} hidden={tab !== 'Canvas'}>
                    <PageEditorCanvas editor={editor} status={<EditorCanvasToolbar readOnly={preview} title={editor.page.title || 'Page'} selectedId={selectedId} onSelect={id => editor.select(id)}
                        path={editor.path.map(block => ({ id: block.props.id, type: block.type, label: bootstrapBlockDefinition(block.type).label }))}
                        viewport={null} actions={<ContentKeyboardHelp><p>Element rows use arrow keys, Enter/F2, Delete, Ctrl/⌘+D and Alt+arrow commands. Page properties are in Settings. Undo/redo restores the affected page. Native text fields keep their editing shortcuts.</p></ContentKeyboardHelp>} />} />
                </div>
                <div className="editor-tab-content" role="tabpanel" id={`${tabId}-panel-Settings`} aria-labelledby={`${tabId}-1`} hidden={tab !== 'Settings'}>
                    <PageEditorProperties editor={editor} />
                </div>
                <div className="editor-tab-content" role="tabpanel" id={`${tabId}-panel-Source`} aria-labelledby={`${tabId}-2`} hidden={tab !== 'Source'}>
                    <PageEditorSource readOnly={sourceReadOnly} key={editor.cancelRevision} editor={editor} active={tab === 'Source'} onDraftChange={setPendingSource} />
                </div>
            </section>
            <aside hidden={preview} ref={inspectorRef} className="component-inspector content-editor-inspector" aria-label="Component inspector">
                <EditorPanel fields={false} title="Properties"><div className="editor-panel-fields">
                {editor.error && !editor.addOpen && <p role="alert" className="text-danger">{editor.error}</p>}
                {selected && <fieldset disabled={preview}>
                    <BootstrapProperties key={selected.props.id} blocks={blocks} block={selected} onBlocksChange={(content, label) => editor.commit(content, selectedId, label)} onChange={patch => editor.changeProperties(selectedId, patch)} />
                </fieldset>}
                {!selected && <p className="m-0">Select an element to edit its properties.</p>}
                </div></EditorPanel>
            </aside>
            <EditorStatusBar>{footer}</EditorStatusBar>
        </EditorSidebarLayout>
    </section></InspectorDraftProvider>;
}
