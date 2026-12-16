import { useCallback, useEffect, useMemo, useState, type ComponentProps } from 'react';
import { ContentPageEditor } from '@signalsafe/content-editor-react/ContentPageEditor';
import type { PageEditorSessions, PageEditorState } from '@signalsafe/content-editor-react/usePageEditor';
import type { PageEditorPersistence } from '@signalsafe/content-editor-react/pageEditorPersistence';
import type { EditorSiteTheme } from '@signalsafe/content-editor-react/EditorLayoutMenu';
import { CanvasThemeProvider } from '@signalsafe/content-editor-react/CanvasTheme';
import { useSiteColorMode } from '@signalsafe/content-editor-react/ColorModeSelect';
import { useSiteThemeStyles } from '@signalsafe/content-editor-react/useSiteThemeStyles';
import { EDITOR_THEMES, isEditorTheme, themeColorMode, themeStylesheet } from '@signalsafe/content-editor-react/editorThemes';
import { loadSiteTheme } from '../appearance/siteTheme';
import { PageSwitcher, PageTemplateMenu, PageWorkflowActions } from '../pages/PageCommands';
import { DocumentTransfer } from '../document/DocumentTransfer';
import { DraftStatus } from '../drafts/DraftStatus';
import { loadContentDraft, loadContentCheckpoint, saveContentDraft, saveContentCheckpoint, loadEditorPreferences, saveEditorPreferences } from '../drafts/contentDraft';
import { SANDSTONE_EXAMPLE } from '../examples/sandstoneExample';
import type { Example } from '../editor/catalog';
type ExampleCommands = NonNullable<ComponentProps<typeof ContentPageEditor>['commands']>;
function renderExampleCommands(editor: PageEditorState, state: Parameters<ExampleCommands>[1], exampleId: string) {
    return <><PageSwitcher editor={editor} /><PageTemplateMenu editor={editor} onCanvas={state.showCanvas} /><PageWorkflowActions editor={editor} pendingSource={state.pendingSource} onCanvas={state.showCanvas} /><DocumentTransfer editor={editor} exampleId={exampleId} /></>;
}
function renderExampleStatus(editor: PageEditorState, exampleId: string) {
    return <DraftStatus editor={editor} exampleId={exampleId} />;
}
export function ExampleEditor({ example, sessions, siteTheme, sourceReadOnly = true }: Readonly<{ example: Example; sessions: PageEditorSessions; siteTheme?: EditorSiteTheme; sourceReadOnly?: boolean }>) {
    const persistence = useMemo<PageEditorPersistence>(() => ({
        load: () => loadContentDraft(example.id), loadCheckpoint: () => loadContentCheckpoint(example.id),
        save: (document, selection) => saveContentDraft(example.id, document, selection),
        checkpoint: (document, selection) => saveContentCheckpoint(example.id, document, selection),
    }), [example.id]);
    const commands = useCallback<ExampleCommands>((editor, state) => renderExampleCommands(editor, state, example.id), [example.id]);
    const status = useCallback((editor: PageEditorState) => renderExampleStatus(editor, example.id), [example.id]);
    return <ContentPageEditor seed={example} sessions={sessions} persistence={persistence} {...(siteTheme ? { siteTheme } : {})} sourceReadOnly={sourceReadOnly}
        commands={commands}
        status={status}
        footer={<nav aria-label="Project links" className="gallery-project-links d-flex flex-wrap gap-3"><a href="https://github.com/SignalSafeSoftware/content-editor-react">Repository</a><a href="https://github.com/SignalSafeSoftware/content-editor-react/blob/main/docs/README.md">Documentation</a><a href="https://www.npmjs.com/package/@signalsafe/content-editor-react">npm</a></nav>}
    />;
}
export function App() {
    const [sessions] = useState<PageEditorSessions>(() => new Map());
    const [theme, setTheme] = useState(loadEditorPreferences().theme);
    const [siteMode, setSiteMode] = useSiteColorMode('signalsafe.content-editor.site-color-mode');
    useSiteThemeStyles(theme, loadSiteTheme, themeColorMode(theme), siteMode);
    useEffect(() => {
        const stylesheet = document.getElementById('showcase-theme');
        if (stylesheet instanceof HTMLLinkElement) { stylesheet.media = 'not all'; stylesheet.href = `${new URL('./', document.baseURI).href}${themeStylesheet(theme)}`; }
        saveEditorPreferences(SANDSTONE_EXAMPLE.id, theme);
    }, [theme]);
    return <>
        <a className="visually-hidden-focusable skip-link" href="#showcase-main">Skip to content editor</a>
        <main id="showcase-main" className="showcase-main" tabIndex={-1}>
            <CanvasThemeProvider editor="content"><ExampleEditor example={SANDSTONE_EXAMPLE} sessions={sessions} siteTheme={{themes: EDITOR_THEMES, theme, onThemeChange: value => { if (isEditorTheme(value)) setTheme(value); }, mode: siteMode, onModeChange: setSiteMode}} /></CanvasThemeProvider>
        </main>
    </>;
}
