import { EditorCommandBar } from '@signalsafe/content-editor-react/EditorCommandBar';
import { InspectorDraftProvider } from '@signalsafe/content-editor-react/InspectorDrafts';
import { PageSwitcher, PageTemplateMenu, PageWorkflowActions } from './PageCommands';
import { EditorHistoryControls } from '@signalsafe/content-editor-react/EditorHistoryControls';
import { EditorCanvasMenu } from '@signalsafe/content-editor-react/EditorCanvasMenu';
import type { EditorSiteTheme } from '@signalsafe/content-editor-react/EditorLayoutMenu';
import { EditorSidebarLayout } from '@signalsafe/content-editor-react/EditorSidebarLayout';
import { useSiteColorMode } from '@signalsafe/content-editor-react/ColorModeSelect';
import { useSiteThemeStyles } from '@signalsafe/content-editor-react/useSiteThemeStyles';
import { loadSiteTheme } from './siteTheme';
import { CanvasThemeProvider } from '@signalsafe/content-editor-react/CanvasTheme';
import { EditorPreviewToggle } from '@signalsafe/content-editor-react/EditorPreviewToggle';
import { EditorViewportSelect, EDITOR_VIEWPORT_PRESETS } from '@signalsafe/content-editor-react/EditorViewportSelect';
import { EDITOR_THEMES, isEditorTheme, themeColorMode, themeStylesheet } from '@signalsafe/content-editor-react/editorThemes';
import { EditorPanel } from '@signalsafe/content-editor-react/EditorPanel';
import { EditorTabs } from '@signalsafe/content-editor-react/EditorTabs';
import { EditorCanvasToolbar } from '@signalsafe/content-editor-react/EditorCanvasToolbar';
import { useEffect, useId, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { BootstrapProperties } from '@signalsafe/content-editor-react/BootstrapProperties';
import { ComponentPicker } from '@signalsafe/content-editor-react/ComponentPicker';
import { ContentKeyboardHelp } from '@signalsafe/content-editor-react/ContentKeyboardHelp';
import { bootstrapBlockDefinition } from '@signalsafe/content-editor-react/bootstrapRegistry';
import { canInsert, MAX_COMPONENTS, showcasePolicy } from './composition';
import type { Example } from './catalog';
import { SANDSTONE_EXAMPLE } from './sandstoneExample';
import { useShowcaseEditor, type ShowcaseSessions } from './useShowcaseEditor';
import { ShowcaseCanvas } from './ShowcaseCanvas';
import { PageTree } from './PageTree';
import { PageProperties } from './PageProperties';
import { DraftStatus } from './DraftStatus';
import { DocumentTransfer } from './DocumentTransfer';
import { loadEditorPreferences, saveEditorPreferences } from './contentDraft';
import { ShowcaseJsonPanel } from './ShowcaseJsonPanel';

export function ExampleEditor({ example, sessions, siteTheme }: Readonly<{ example: Example; sessions: ShowcaseSessions; siteTheme?: EditorSiteTheme }>) {
    const [tab, setTab] = useState('Canvas');
    const [pendingSource, setPendingSource] = useState(false);
    const [sidebarControlsTarget, setSidebarControlsTarget] = useState<HTMLSpanElement | null>(null);
    const editor = useShowcaseEditor(example, sessions, () => setTab('Canvas'));
    const tabId = useId();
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
        <EditorCommandBar title="Content Editor" label="Content actions">
                <PageSwitcher editor={editor} />
                <span ref={setSidebarControlsTarget} />
                <EditorPreviewToggle preview={preview} onChange={editor.setMode} />
                <PageTemplateMenu editor={editor} onCanvas={() => setTab('Canvas')} />
                <EditorHistoryControls canUndo={editor.history.canUndo} canRedo={editor.history.canRedo} disabled={preview} undo={() => editor.travel('undo')} redo={() => editor.travel('redo')} />
                <PageWorkflowActions editor={editor} pendingSource={pendingSource} onCanvas={() => setTab('Canvas')} />
                <DocumentTransfer editor={editor} exampleId={example.id} />
        </EditorCommandBar>
        <DraftStatus editor={editor} exampleId={example.id} />
        <EditorSidebarLayout className="showcase-editor content-editor-columns" role="group" aria-label="Content composition" showRight={!preview} controlsTarget={sidebarControlsTarget} siteTheme={siteTheme}>
            <PageTree editor={editor} />
            <section className="example-canvas" aria-label="Live component preview">
                <div className="nav nav-tabs editor-workspace-tabs">
                    {tab === 'Canvas' && <EditorCanvasMenu fallbackWidth={<EditorViewportSelect label="Canvas width" value={editor.viewport} onChange={editor.setViewport}
                        options={[{ id: 'fluid', label: 'Available' }, ...EDITOR_VIEWPORT_PRESETS.map(({width, label}) => ({ id: String(width), label, width })), ...(!EDITOR_VIEWPORT_PRESETS.some(({width}) => String(width) === editor.viewport) && editor.viewport !== 'fluid' ? [{ id: editor.viewport, label: `Custom (${editor.viewport}px)` }] : [])]} />} />}
                    <EditorTabs id={tabId} label="Content editor views" items={['Canvas', 'Settings', 'Source']} value={tab} onChange={setTab} />
                </div>
                <div className="editor-tab-content" role="tabpanel" id={`${tabId}-panel-Canvas`} aria-labelledby={`${tabId}-0`} hidden={tab !== 'Canvas'}>
                    <ShowcaseCanvas editor={editor} status={<EditorCanvasToolbar readOnly={preview} title={editor.page.title || 'Page'} selectedId={selectedId} onSelect={id => editor.select(id)}
                        path={editor.path.map(block => ({ id: block.props.id, type: block.type, label: bootstrapBlockDefinition(block.type).label }))}
                        viewport={null} actions={<ContentKeyboardHelp><p>Element rows use arrow keys, Enter/F2, Delete, Ctrl/⌘+D and Alt+arrow commands. Page properties are in Settings. Undo/redo restores the affected page. Native text fields keep their editing shortcuts.</p></ContentKeyboardHelp>} />} />
                </div>
                <div className="editor-tab-content" role="tabpanel" id={`${tabId}-panel-Settings`} aria-labelledby={`${tabId}-1`} hidden={tab !== 'Settings'}>
                    <PageProperties editor={editor} />
                </div>
                <div className="editor-tab-content" role="tabpanel" id={`${tabId}-panel-Source`} aria-labelledby={`${tabId}-2`} hidden={tab !== 'Source'}>
                    <ShowcaseJsonPanel key={editor.cancelRevision} editor={editor} active={tab === 'Source'} onDraftChange={setPendingSource} />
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
        </EditorSidebarLayout>
    </section></InspectorDraftProvider>;
}
export function App() {
    const [sessions] = useState<ShowcaseSessions>(() => new Map());
    const [theme, setTheme] = useState(loadEditorPreferences().theme);
    const [siteMode, setSiteMode] = useSiteColorMode('signalsafe.content-editor.site-color-mode');
    useSiteThemeStyles(theme, loadSiteTheme, themeColorMode(theme), siteMode);
    useEffect(() => {
        const stylesheet = document.getElementById('showcase-theme');
        if (stylesheet instanceof HTMLLinkElement) { stylesheet.media = 'not all'; stylesheet.href = `${new URL('.', document.baseURI).href}${themeStylesheet(theme)}`; }
        saveEditorPreferences(SANDSTONE_EXAMPLE.id, theme);
    }, [theme]);
    return <>
        <a className="visually-hidden-focusable skip-link" href="#showcase-main">Skip to content editor</a>
        <main id="showcase-main" className="showcase-main" tabIndex={-1}>
            <CanvasThemeProvider editor="content"><ExampleEditor example={SANDSTONE_EXAMPLE} sessions={sessions} siteTheme={{themes: EDITOR_THEMES, theme, onThemeChange: value => { if (isEditorTheme(value)) setTheme(value); }, mode: siteMode, onModeChange: setSiteMode}} /></CanvasThemeProvider>
        </main>
        <footer className="gallery-footer border-top">
            <nav aria-label="Project links" className="d-flex flex-wrap gap-3">
                <a href="https://github.com/SignalSafeSoftware/content-editor-react">Repository</a>
                <a href="https://github.com/SignalSafeSoftware/content-editor-react/blob/main/docs/README.md">Documentation</a>
                <a href="https://www.npmjs.com/package/@signalsafe/content-editor-react">npm</a>
            </nav>
        </footer>
    </>;
}
