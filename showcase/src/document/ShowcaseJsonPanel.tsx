import { useEffect, useState } from 'react';
import { MAX_PAGE_COMPONENTS, parseContentDocument } from './contentDocument';
import JsonTextEditor from '@signalsafe/content-editor-react/JsonTextEditor';
import type { ShowcaseEditor } from '../editor/useShowcaseEditor';

export function ShowcaseJsonPanel({ editor, active, onDraftChange, readOnly = false }: Readonly<{ editor: ShowcaseEditor; active: boolean; readOnly?: boolean; onDraftChange?: (pending: boolean) => void }>) {
    const current = JSON.stringify(editor.document, null, 2);
    const [draft, setDraft] = useState<Readonly<{ text: string; base: string }> | null>(null);
    const [error, setError] = useState('');
    useEffect(() => { onDraftChange?.(draft !== null); }, [draft, onDraftChange]);
    const stale = draft !== null && draft.base !== current;
    const apply = (pending: Readonly<{ text: string; base: string }>) => {
        try {
            const value: unknown = JSON.parse(pending.text);
            const parsed = parseContentDocument(value);
            if (!parsed.success) { setError(`Use a valid pages document with unique page IDs, valid relationships, supported page properties, and at most ${MAX_PAGE_COMPONENTS} components per page and twelve levels.`); return; }
            if (editor.changeDocument(parsed.data, 'JSON changed') || JSON.stringify(parsed.data) === JSON.stringify(editor.document)) { setDraft(null); setError(''); }

        } catch { setError('Enter valid JSON. Your current content has not changed.'); }
    };
    return <section className="json-panel json-editor-embedded-in-panel" aria-label="Content JSON">
        {error && <p role="alert" className="text-danger">{error}</p>}
        {stale && <p role="alert" className="text-warning-emphasis">Content changed after JSON editing started. Cancel your JSON changes to load the latest content.</p>}
        {active && <JsonTextEditor readOnly={readOnly} ariaLabel="Component JSON" value={draft?.text ?? current} disabled={editor.preview} invalid={Boolean(error)} onChange={text => {
            if (text === current) setError('');
            setDraft(previous => text === current ? null : { text, base: previous?.base ?? current });
        }} />}
        {draft && <div className="d-flex gap-2" role="toolbar" aria-label="Source actions">
            <button type="button" className="btn btn-primary" disabled={editor.preview || stale} onClick={() => apply(draft)}>Apply JSON</button>
            <button type="button" className="btn btn-secondary" onClick={() => { setDraft(null); setError(''); }}>Cancel JSON changes</button>
        </div>}
    </section>;
}
