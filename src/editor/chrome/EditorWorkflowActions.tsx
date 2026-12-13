import { useLayoutEffect, useRef, useState } from 'react';
import { ReadableButton } from '../../appearance/contrast/ReadableButton';
import { useCommitInspectorDrafts } from '../inspector/InspectorDrafts';
import { EditorActionIcon } from './EditorActionIcon';

/** Hosts own saving and review; the shared controls own their presentation. */
export function EditorWorkflowActions({onReview, onSave, onCancel, onCommitBlocked, reviewType = 'button', reviewDisabled = false, saveDisabled = false, cancelDisabled = false, saving = false, failed = false}: Readonly<{
    onReview?: () => void;
    onSave: () => void;
    onCancel?: () => void;
    onCommitBlocked?: () => void;
    reviewType?: 'button' | 'submit';
    reviewDisabled?: boolean;
    saveDisabled?: boolean;
    cancelDisabled?: boolean;
    saving?: boolean;
    failed?: boolean;
}>) {
    const commit = useCommitInspectorDrafts();
    const latest = useRef({ onSave, onReview, onCommitBlocked });
    useLayoutEffect(() => { latest.current = { onSave, onReview, onCommitBlocked }; }, [onSave, onReview, onCommitBlocked]);
    const [blocked, setBlocked] = useState(false);
    const ready = () => {
        const accepted = commit();
        setBlocked(!accepted);
        if (!accepted) latest.current.onCommitBlocked?.();
        return accepted;
    };
    const saveLabel = saving ? 'Saving…' : saveActionLabel(failed);
    return <>
        <ReadableButton type={reviewType} className="btn btn-outline-secondary btn-sm" aria-label="Review" title="Review" disabled={reviewDisabled} onClick={event => {
            if (ready()) latest.current.onReview?.(); else event.preventDefault();
        }}><EditorActionIcon action="review" /></ReadableButton>
        <ReadableButton type="button" className="btn btn-outline-secondary btn-sm" aria-label={saveLabel} title={saveLabel} disabled={saveDisabled} onClick={() => {
            if (ready()) latest.current.onSave();
        }}><EditorActionIcon action="save" /></ReadableButton>
        {onCancel && <ReadableButton type="button" className="btn btn-outline-secondary btn-sm" aria-label="Cancel" title="Cancel" disabled={cancelDisabled} onClick={onCancel}><EditorActionIcon action="cancel" /></ReadableButton>}
        {blocked && <span role="alert">Correct the highlighted property before saving or reviewing.</span>}
    </>;
}

function saveActionLabel(failed: boolean): string {
    return failed ? 'Retry save' : 'Save draft';
}
