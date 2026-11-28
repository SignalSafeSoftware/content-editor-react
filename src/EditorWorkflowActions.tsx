import { ReadableButton } from './ReadableButton';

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
    return <>
        <ReadableButton type={reviewType} className="btn btn-primary btn-sm" disabled={reviewDisabled} onClick={onReview}>Review</ReadableButton>
        <ReadableButton type="button" className="btn btn-outline-secondary btn-sm" disabled={saveDisabled} onClick={onSave}>{saving ? 'Saving…' : failed ? 'Retry save' : 'Save draft'}</ReadableButton>
        {onCancel && <ReadableButton type="button" className="btn btn-outline-secondary btn-sm" disabled={cancelDisabled} onClick={onCancel}>Cancel</ReadableButton>}
    </>;
}
