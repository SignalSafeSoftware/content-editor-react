import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { EditorHistoryControls } from "../../../../src/editor/chrome/EditorHistoryControls";
import { EditorLayoutMenu } from "../../../../src/editor/chrome/EditorLayoutMenu";
import { EditorPreviewToggle } from "../../../../src/editor/chrome/EditorPreviewToggle";
import { EditorTemplateMenu } from "../../../../src/editor/chrome/EditorTemplateMenu";
import { EditorWorkflowActions } from "../../../../src/editor/chrome/EditorWorkflowActions";
import { InspectorDraftProvider, useInspectorDraft } from "../../../../src/editor/inspector/InspectorDrafts";

afterEach(cleanup);
it('presents toolbar commands as named outlined icon buttons while retaining command behavior', () => {
    const review = vi.fn(), save = vi.fn(), cancel = vi.fn(), undo = vi.fn(), preview = vi.fn();
    render(<>
        <EditorWorkflowActions onReview={review} onSave={save} onCancel={cancel} />
        <EditorHistoryControls canUndo canRedo={false} undo={undo} redo={vi.fn()} />
        <EditorPreviewToggle preview={false} onChange={preview} />
        <EditorLayoutMenu compact />
        <EditorTemplateMenu items={[]} />
    </>);
    for (const name of ['Review', 'Save draft', 'Cancel', 'Undo', 'Redo', 'Preview', 'Layout', 'Templates']) {
        const button = screen.getByRole('button', {name});
        expect(button).toHaveClass('btn-outline-secondary');
        expect(button).not.toHaveTextContent(/\S/);
        expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
        expect(button).toHaveAttribute('title');
    }
    for (const name of ['Review', 'Save draft', 'Cancel', 'Undo', 'Preview']) fireEvent.click(screen.getByRole('button', {name}));
    expect(review).toHaveBeenCalledOnce(); expect(save).toHaveBeenCalledOnce(); expect(cancel).toHaveBeenCalledOnce(); expect(undo).toHaveBeenCalledOnce(); expect(preview).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button', {name:'Redo'})).toBeDisabled();
});

it('reveals blocked inspector edits only when save or review cannot commit them', () => {
    function Pending({valid}: Readonly<{valid: boolean}>) {
        const ref = useInspectorDraft<HTMLInputElement>(true, valid, () => undefined);
        return <input ref={ref} aria-label="Pending property" />;
    }
    const save = vi.fn(), review = vi.fn(), blocked = vi.fn();
    const view = render(<InspectorDraftProvider><Pending valid={false} /><EditorWorkflowActions onSave={save} onReview={review} onCommitBlocked={blocked} /></InspectorDraftProvider>);
    fireEvent.click(screen.getByRole('button', {name:'Save draft'}));
    expect(blocked).toHaveBeenCalledOnce(); expect(save).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox', {name:'Pending property'})).toHaveFocus();
    fireEvent.click(screen.getByRole('button', {name:'Review'}));
    expect(blocked).toHaveBeenCalledTimes(2); expect(review).not.toHaveBeenCalled();
    view.rerender(<InspectorDraftProvider><EditorWorkflowActions onSave={save} onReview={review} onCommitBlocked={blocked} /></InspectorDraftProvider>);
    fireEvent.click(screen.getByRole('button', {name:'Save draft'}));
    fireEvent.click(screen.getByRole('button', {name:'Review'}));
    expect(blocked).toHaveBeenCalledTimes(2); expect(save).toHaveBeenCalledOnce(); expect(review).toHaveBeenCalledOnce();
});
