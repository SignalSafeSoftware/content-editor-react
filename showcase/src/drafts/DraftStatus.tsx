import { downloadText } from '../document/contentFiles';
import type { PageEditorState } from '../../../src/page-editor/usePageEditor';

export function DraftStatus({ editor, exampleId }: Readonly<{ editor: PageEditorState; exampleId: string }>) {
    const { draft } = editor;
    const status = draft.status;
    if (status.kind === 'invalid') return <div role="alert" className="draft-recovery alert alert-warning">
        <p className="mb-2">The saved draft could not be loaded. Its original data was left untouched. Export it for recovery, or replace it with the current document.</p>
        <button className="btn btn-sm btn-outline-secondary me-2" type="button" onClick={() => downloadText(status.raw, `content-${exampleId}-recovery.txt`, 'text/plain')}>Export saved data</button>
        <button className="btn btn-sm btn-outline-primary" type="button" onClick={draft.replaceSavedDraft}>Replace saved draft</button>
    </div>;
    if (status.kind === 'unavailable') return <div role="alert" className="draft-recovery alert alert-warning">Could not save the draft in this browser. Export JSON to keep a copy. <button type="button" className="btn btn-sm btn-outline-secondary" onClick={draft.retry}>Retry saving</button></div>;
    return null;
}
