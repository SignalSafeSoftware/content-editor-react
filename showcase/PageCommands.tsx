import { useId, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { EditorTemplateMenu } from '@signalsafe/content-editor-react/EditorTemplateMenu';
import { EditorWorkflowActions } from '@signalsafe/content-editor-react/EditorWorkflowActions';
import { ComponentPickerIcon } from '@signalsafe/content-editor-react/ComponentPickerIcon';
import { contentDocumentSchema, MAX_PAGES } from './contentDocument';
import { createPageTemplate, PAGE_TEMPLATES } from './pageTemplates';
import type { ShowcaseEditor } from './useShowcaseEditor';

export function PageTemplateMenu({editor, onCanvas}: Readonly<{editor: ShowcaseEditor; onCanvas: () => void}>) {
    return !editor.preview && <EditorTemplateMenu items={PAGE_TEMPLATES.map(template => ({
        id:template.id, label:template.label, icon:<ComponentPickerIcon type={template.icon} />,
        disabled:editor.document.pages.length >= MAX_PAGES,
        onSelect:() => {
            const page = createPageTemplate(template.id);
            if (editor.changeDocument({...editor.document,pages:[...editor.document.pages,page]}, 'Page template added',page.id)) onCanvas();
        },
    }))} />;
}
export function PageWorkflowActions({editor, onCanvas, pendingSource}: Readonly<{editor: ShowcaseEditor; onCanvas: () => void; pendingSource: boolean}>) {
    const [review, setReview] = useState(false);
    const titleId = useId();
    const valid = !review || contentDocumentSchema.safeParse(editor.document).success;
    return <>
        <EditorWorkflowActions onReview={() => setReview(true)} onSave={editor.saveDraft} onCancel={() => editor.cancelChanges(pendingSource)} reviewDisabled={pendingSource}
            saveDisabled={pendingSource || editor.draft.status.kind === 'invalid'} cancelDisabled={editor.draft.status.kind === 'invalid' || (!editor.canCancel && !(pendingSource && editor.hasCheckpoint))} />
        <Modal show={review} onHide={() => setReview(false)} aria-labelledby={titleId} centered scrollable>
            <Modal.Header closeButton><Modal.Title id={titleId}>Review content</Modal.Title></Modal.Header>
            <Modal.Body>
                <p>{valid ? 'Page structure is valid. Preview each page to check its content and layout.' : 'Resolve the document issues before exporting.'}</p>
                <ul className="list-group">{editor.document.pages.map((page,index) => <li key={page.id} className="list-group-item d-flex flex-wrap align-items-center gap-2">
                    <span className="me-auto">{page.title || `Page ${index+1}`} · {page.blocks.length} elements{!page.blocks.length && ' · Empty page'}</span>
                    <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => {setReview(false);editor.selectPage(page.id);editor.setMode(true);onCanvas();}}>Preview {page.title || `page ${index+1}`}</button>
                </li>)}</ul>
            </Modal.Body>
            <Modal.Footer><button type="button" className="btn btn-secondary" onClick={() => setReview(false)}>Close</button></Modal.Footer>
        </Modal>
    </>;
}
