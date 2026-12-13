// Fixture selector for reusable ExampleEditor integration tests; production has no example navigation.
import { CanvasThemeProvider } from '@signalsafe/content-editor-react/CanvasTheme';
import { useEffect, useState } from 'react';
import { ExampleEditor } from "../../../showcase/src/app/App";
import { loadEditorPreferences, saveEditorPreferences } from "../../../showcase/src/drafts/contentDraft";
import { CATEGORIES, EXAMPLES } from "../../../showcase/src/editor/catalog";
import type { ShowcaseSessions } from "../../../showcase/src/editor/useShowcaseEditor";
export function ShowcaseEditorHost() {
    const [sessions] = useState<ShowcaseSessions>(() => new Map());
    const [preferences] = useState(loadEditorPreferences);
    const [theme, setTheme] = useState(preferences.theme);
    useEffect(() => {
        const stylesheet = document.getElementById('showcase-theme');
        if (stylesheet instanceof HTMLLinkElement) stylesheet.href = `${new URL('../..', document.baseURI).href}${theme === 'Sandstone' ? 'sandstone' : 'bootstrap'}.min.css`;
    }, [theme]);
    const [exampleId, setExampleId] = useState(EXAMPLES.some(example => example.id === preferences.exampleId) ? preferences.exampleId : EXAMPLES[0]?.id ?? '');
    useEffect(() => saveEditorPreferences(exampleId, theme), [exampleId, theme]);
    const example = EXAMPLES.find(item => item.id === exampleId);
    return <>
        <a className="visually-hidden-focusable skip-link" href="#showcase-main">Skip to examples</a>
        <header className="showcase-header">
            <h1 className="h5 m-0">Content editor</h1>
            <label className="theme-picker">Theme<select className="form-select form-select-sm" value={theme} onChange={event => { const value = event.currentTarget.value; if (value === 'Sandstone' || value === 'Bootstrap') setTheme(value); }}><option>Sandstone</option><option>Bootstrap</option></select></label>
        </header>
        <div className="showcase-layout">
            <nav className="example-navigation" aria-label="Editor fixtures">
                <h2 className="visually-hidden">Editor fixtures</h2>
                {CATEGORIES.map(category => <section key={category} aria-label={category}>
                    <h2 className="h6">{category}</h2>
                    {EXAMPLES.filter(item => item.category === category).map(item => <button type="button" className={`example-link ${item.id === exampleId ? 'active' : ''}`} aria-current={item.id === exampleId ? 'page' : undefined} key={item.id} onClick={() => setExampleId(item.id)}>{item.title}</button>)}
                </section>)}
            </nav>
            <main id="showcase-main" className="showcase-main" tabIndex={-1}>
                {example && <CanvasThemeProvider key={example.id} editor="content"><ExampleEditor sourceReadOnly={false} example={example} sessions={sessions} /></CanvasThemeProvider>}
                <section className="coverage-note" aria-label="Reference coverage">
                    <h2 className="h6">About these examples</h2>
                    <p className="small mb-2">Inspired by the Bootswatch Sandstone component reference and rendered by @signalsafe/content-editor-react. Use the side menu to choose content to edit. Drafts are saved in this browser and restored after reload. Export JSON to keep a separate copy. Switching examples preserves edits and undo history.</p>
                    <p className="small mb-0">The package currently covers the examples listed here. Sandstone’s navbars, pagination, radio groups, switches, file uploads, floating labels and input groups do not yet have editor components. The side menu navigates the editor and is separate from the editable content.</p>
                </section>
            </main>
        </div>
        <footer className="showcase-footer small text-body-secondary">Sandstone theme © Thomas Park · Bootstrap © The Bootstrap Authors · <a href="./THEME-LICENSE.txt">MIT theme licenses</a></footer>
    </>;
}
