import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ContentPageEditor } from '../../../src/page-editor/ContentPageEditor';
import { createContentDocument } from '../../../src/page-editor/contentDocument';
import { usePageEditor, type PageEditorSessions } from '../../../src/page-editor/usePageEditor';
import { createBootstrapBlock } from '../../../src/blocks/bootstrap/bootstrapRegistry';

vi.mock('../../../src/rich-text/MarkdownEditor', () => ({ MarkdownEditor: () => null }));
afterEach(cleanup);

it('uses a host-supplied document and emits edits and undo without browser persistence', () => {
    const seed = { id: 'hosted', document: createContentDocument([createBootstrapBlock('Text', 'existing')]) };
    const change = vi.fn();
    const storage = vi.spyOn(Storage.prototype, 'setItem');
    render(<ContentPageEditor seed={seed} onChange={change} />);
    expect(screen.getByRole('navigation', { name: 'Elements tree' })).toBeVisible();
    expect(change).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('tab', { name: 'Settings' }));
    const title = screen.getByLabelText('Page name');
    fireEvent.change(title, { target: { value: 'Hosted Page' } });
    expect(change).toHaveBeenLastCalledWith(expect.objectContaining({ pages: [expect.objectContaining({ title: 'Hosted Page' })] }));
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(change).toHaveBeenLastCalledWith(seed.document);
    window.dispatchEvent(new Event('pagehide'));
    expect(storage).not.toHaveBeenCalled();
    storage.mockRestore();
});

it('starts an empty host document and rejects changes outside the host limits', () => {
    const seed = { id: 'limited-host' };
    const sessions: PageEditorSessions = new Map();
    const hook = renderHook(() => usePageEditor(seed, sessions, undefined, undefined, false, document => document.pages[0].blocks.length === 0));
    expect(hook.result.current.blocks).toEqual([]);
    act(() => hook.result.current.add('Text'));
    expect(hook.result.current.blocks).toEqual([]);
    expect(hook.result.current.error).toBe('This component needs a compatible owner and must fit within 1500 components.');
    act(() => { expect(hook.result.current.changeDocument(createContentDocument([createBootstrapBlock('Text', 'outside-limit')]), 'Imported')).toBe(false); });
    expect(hook.result.current.blocks).toEqual([]);
    const document = hook.result.current.document;
    act(() => { hook.result.current.saveDraft(); hook.result.current.cancelChanges(); });
    expect(hook.result.current.document).toBe(document);
});
