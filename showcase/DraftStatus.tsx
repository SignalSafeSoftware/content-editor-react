import { downloadText } from './contentFiles';
import type { ShowcaseEditor } from './useShowcaseEditor';

export function DraftStatus({ editor, exampleId }: Readonly<{ editor: ShowcaseEditor; exampleId: string }>) {
    const { draft } = editor;
    if (draft.status.kind === 'invalid') return <div role="alert" className="draft-recovery alert alert-warning">
        <p className="mb-2">The saved draft could not be loaded. Its original data was left untouched. Export it for recovery, or replace it with the current document.</p>
        <button className="btn btn-sm btn-outline-secondary me-2" type="button" onClick={() => { if (draft.status.kind === 'invalid') downloadText(draft.status.raw, `content-${exampleId}-recovery.txt`, 'text/plain'); }}>Export saved data</button>
        <button className="btn btn-sm btn-outline-primary" type="button" onClick={draft.replaceSavedDraft}>Replace saved draft</button>
    </div>;
    if (draft.status.kind === 'unavailable') return <div role="alert" className="draft-recovery alert alert-warning">Could not save the draft in this browser. Export JSON to keep a copy. <button type="button" className="btn btn-sm btn-outline-secondary" onClick={draft.retry}>Retry saving</button></div>;
    return null;
}
