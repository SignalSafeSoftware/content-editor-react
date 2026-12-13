import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from "../../../showcase/src/app/App";
import { createContentDocument } from "../../../showcase/src/document/contentDocument";
import { loadContentCheckpoint, saveContentDraft } from "../../../showcase/src/drafts/contentDraft";
import { SANDSTONE_EXAMPLE } from "../../../showcase/src/examples/sandstoneExample";
import { createBootstrapBlock, type BootstrapBlock } from "../../../src/blocks/bootstrap/bootstrapRegistry";

beforeEach(() => vi.spyOn(SANDSTONE_EXAMPLE, 'create').mockReturnValue([]));
afterEach(() => { cleanup(); localStorage.clear(); vi.restoreAllMocks(); });

function open(block: BootstrapBlock) {
    saveContentDraft(SANDSTONE_EXAMPLE.id, createContentDocument([block]), { activePageId: 'page-1', selectedId: block.props.id });
    render(<App />);
}
function save() { fireEvent.click(screen.getByRole('button', { name: 'Save draft' })); }
function checkpoint() {
    const saved = loadContentCheckpoint(SANDSTONE_EXAMPLE.id);
    if (saved.kind !== 'saved') throw new Error('Missing checkpoint');
    return saved.draft.document.pages[0].blocks[0];
}
it('checkpoints unapplied choices and restores the accepted choice after reopening', () => {
    const block = createBootstrapBlock('PracticeSelect', 'choice');
    block.props.options = [{ value: 'blue', label: 'Blue' }];
    open(block);
    fireEvent.change(screen.getByRole('textbox', { name: /min width/i }), { target: { value: '10px' } });
    fireEvent.change(screen.getByLabelText('Choice 1 label'), { target: { value: 'Sky blue' } });
    save();
    expect(checkpoint().props).toMatchObject({ minWidth: '10px', options: [{ value: 'blue', label: 'Sky blue' }] });
    cleanup(); render(<App />);
    expect(screen.getByLabelText('Choice 1 label')).toHaveValue('Sky blue');
});
it('keeps the checkpoint and focuses unresolved choices, then accepts the correction', () => {
    const block = createBootstrapBlock('PracticeSelect', 'choice');
    block.props.options = [{ value: 'one', label: 'One' }, { value: 'two', label: 'Two' }];
    open(block); save();
    fireEvent.change(screen.getByLabelText('Choice 2 value'), { target: { value: 'one' } });
    save();
    expect(screen.getByRole('group', { name: 'Choices' })).toHaveFocus();
    expect(checkpoint().props).toMatchObject({ options: block.props.options });
    fireEvent.change(screen.getByLabelText('Choice 2 value'), { target: { value: 'three' } });
    save();
    expect(checkpoint().props).toMatchObject({ options: [block.props.options[0], { value: 'three', label: 'Two' }] });
});
it('holds review on an incomplete link and saves its complete action without a second Apply', () => {
    open(createBootstrapBlock('Button', 'button'));
    fireEvent.change(screen.getByLabelText('Action', { exact: true }), { target: { value: 'link' } });
    fireEvent.click(screen.getByRole('button', { name: 'Review' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('group', { name: 'Button action' })).toHaveFocus();
    fireEvent.change(screen.getByLabelText('Link URL'), { target: { value: 'https://example.test/' } });
    save();
    expect(checkpoint().props).toMatchObject({ action: 'link', href: 'https://example.test/' });
});
