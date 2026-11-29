import { ReadableButton } from './ReadableButton';
import { useLayoutEffect, useRef, useState } from 'react';
import { useCommitInspectorDrafts } from './InspectorDrafts';

/** Hosts own saving and review; the shared controls own their presentation. */
export function EditorWorkflowActions({onReview, onSave, onCancel, reviewType = 'button', reviewDisabled = false, saveDisabled = false, cancelDisabled = false, saving = false, failed = false}: Readonly<{
    onReview?: () => void;
    onSave: () => void;
    onCancel?: () => void;
    reviewType?: 'button' | 'submit';
    reviewDisabled?: boolean;
    saveDisabled?: boolean;
    cancelDisabled?: boolean;
    saving?: boolean;
    failed?: boolean;
}>) {
    const commit = useCommitInspectorDrafts();
    const latest = useRef({ onSave, onReview });
    useLayoutEffect(() => { latest.current = { onSave, onReview }; }, [onSave, onReview]);
    const [blocked, setBlocked] = useState(false);
    const ready = () => {
        const accepted = commit();
        setBlocked(!accepted);
        return accepted;
    };
    return <>
        <ReadableButton type={reviewType} className="btn btn-primary btn-sm" disabled={reviewDisabled} onClick={event => {
            if (ready()) latest.current.onReview?.(); else event.preventDefault();
        }}>Review</ReadableButton>
        <ReadableButton type="button" className="btn btn-outline-secondary btn-sm" disabled={saveDisabled} onClick={() => {
            if (ready()) latest.current.onSave();
        }}>{saving ? 'Saving…' : failed ? 'Retry save' : 'Save draft'}</ReadableButton>
        {onCancel && <ReadableButton type="button" className="btn btn-outline-secondary btn-sm" disabled={cancelDisabled} onClick={onCancel}>Cancel</ReadableButton>}
        {blocked && <span role="alert">Correct the highlighted property before saving or reviewing.</span>}
    </>;
}
