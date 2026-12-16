import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { version, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadSiteTheme } from "../../../showcase/src/appearance/siteTheme";
import { createContentDocument, createContentPage, parseContentDocument } from "../../../src/page-editor/contentDocument";
import { downloadText, exportDocument, readImportFile } from "../../../showcase/src/document/contentFiles";
import { DocumentTransfer } from "../../../showcase/src/document/DocumentTransfer";
import { PageEditorSource } from "../../../src/page-editor/PageEditorSource";
import { draftStorageKey, loadContentDraft, loadContentCheckpoint, saveContentCheckpoint, saveContentDraft, type DraftLoad } from "../../../showcase/src/drafts/contentDraft";
import { DraftStatus } from "../../../showcase/src/drafts/DraftStatus";
import { useContentDraft } from "../../../src/page-editor/usePageEditorDraft";
import type { Example } from "../../../showcase/src/editor/catalog";
import { addComponent, canInsert, canonicalBlocks, relocateComponent, selectionPath } from "../../../src/page-editor/composition";
import { PageEditorTree } from "../../../src/page-editor/PageEditorTree";
import { PageEditorCanvas } from "../../../src/page-editor/PageEditorCanvas";
import { usePageEditor, type PageEditorState, type PageEditorSessions } from "../../../src/page-editor/usePageEditor";
import { PageSwitcher, PageTemplateMenu, PageWorkflowActions } from "../../../showcase/src/pages/PageCommands";
import { createPageTemplate } from "../../../showcase/src/pages/pageTemplates";
import { CanvasThemeProvider } from "../../../src/appearance/CanvasTheme";
import { EDITOR_THEMES } from "../../../src/appearance/editorThemes";
import { createBootstrapBlock, type BootstrapBlock } from "../../../src/blocks/bootstrap/bootstrapRegistry";
import { contentBlockSchema } from "../../../src/document/validation/componentValidation";
import { InspectorDraftProvider, useInspectorDraft } from "../../../src/editor/inspector/InspectorDrafts";
import { BLOCK_DRAG_TYPE } from "../../../src/editor/outline/ReorderHandle";

vi.mock("../../../src/rich-text/MarkdownEditor", () => ({ MarkdownEditor: () => null }));
vi.mock("../../../src/editor/source/JsonTextEditor", () => ({
    default: ({ value, onChange, readOnly, disabled, ariaLabel }: {
        value: string; onChange: (text: string) => void; readOnly?: boolean; disabled?: boolean; ariaLabel: string;
    }) => <textarea aria-label={ariaLabel} value={value} readOnly={readOnly} disabled={disabled} onChange={event => onChange(event.currentTarget.value)} />,
}));
vi.mock("../../../showcase/src/document/contentFiles", () => ({
    readImportFile: vi.fn<(file: File) => Promise<string>>(),
    exportDocument: vi.fn(),
    downloadText: vi.fn(),
}));

const selection = { activePageId: 'page-1', selectedId: '' };
function example(blocks: BootstrapBlock[] = [createBootstrapBlock('Text', 'text')], id = 'coverage-boundaries'): Example {
    return { id, title: 'Boundary example', category: 'Typography', description: 'Host boundary verification', create: () => blocks };
}
function editorHook(blocks?: BootstrapBlock[], id?: string) {
    const fixture = example(blocks, id);
    const sessions: PageEditorSessions = new Map();
    return renderHook(() => usePageEditor(fixture, sessions, undefined, browserPersistence(fixture.id)));
}
function themed({ children }: Readonly<{ children: ReactNode }>) {
    return <CanvasThemeProvider editor="content">{children}</CanvasThemeProvider>;
}
function currentEditor(overrides: Partial<PageEditorState> = {}) {
    const hook = editorHook();
    return { hook, editor: { ...hook.result.current, ...overrides } };
}
function chooseImport(file?: File) {
    fireEvent.change(screen.getByLabelText('Import JSON file'), { target: { files: file ? [file] : [] } });
}
function openData() { fireEvent.click(screen.getByRole('button', { name: 'Data' })); }
function element(container: HTMLElement, selector: string): HTMLElement {
    const found = container.querySelector<HTMLElement>(selector);
    if (!found) throw new Error(`Missing rendered element: ${selector}`);
    return found;
}
function dragPayload(types = [BLOCK_DRAG_TYPE]) {
    return { types, getData: vi.fn((format: string) => format === BLOCK_DRAG_TYPE ? 'moving' : ''), setData: vi.fn(), effectAllowed: '', dropEffect: '' };
}

beforeEach(() => {
    localStorage.clear();
    vi.mocked(readImportFile).mockReset();
    vi.mocked(exportDocument).mockReset();
    vi.mocked(downloadText).mockReset();
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.useRealTimers(); localStorage.clear(); });

describe('showcase import and recovery boundaries', () => {
    it('opens the native file chooser from the import menu', async () => {
        const { editor } = currentEditor();
        render(<DocumentTransfer editor={editor} exampleId="chooser" />);
        const chooser = screen.getByLabelText('Import JSON file');
        const click = vi.spyOn(chooser, 'click');
        openData();
        fireEvent.click(await screen.findByRole('menuitem', { name: 'Import JSON' }));
        expect(click).toHaveBeenCalledOnce();
        expect(readImportFile).not.toHaveBeenCalled();
    });
    it('ignores queued chooser changes during a read and ignores a late rejection after unmount', async () => {
        let reject: ((reason: unknown) => void) | undefined;
        vi.mocked(readImportFile).mockImplementation(() => new Promise((_resolve, fail) => { reject = fail; }));
        const changeDocument = vi.fn();
        const { editor } = currentEditor({ changeDocument });
        const view = render(<DocumentTransfer editor={editor} exampleId="queued-import" />);
        chooseImport(new File(['{}'], 'first.json'));
        chooseImport(new File(['{}'], 'queued.json'));
        expect(readImportFile).toHaveBeenCalledOnce();
        view.unmount();
        await act(async () => { reject?.(new Error('Late read failure')); });
        expect(changeDocument).not.toHaveBeenCalled();
        expect(screen.queryByRole('alert')).toBeNull();
    });
    it.each([
        [new SyntaxError('broken'), 'Enter valid JSON. Your current pages were kept.'],
        [new Error('Reader unavailable'), 'Reader unavailable'],
        ['unknown failure', 'Could not import the JSON file. Your current pages were kept.'],
    ])('keeps the document when import fails with %s', async (failure, message) => {
        const changeDocument = vi.fn();
        const { editor } = currentEditor({ changeDocument });
        vi.mocked(readImportFile).mockRejectedValue(failure);
        render(<DocumentTransfer editor={editor} exampleId="import-error" />);
        chooseImport(new File(['invalid'], 'content.json'));
        expect(await screen.findByRole('alert')).toHaveTextContent(message);
        expect(changeDocument).not.toHaveBeenCalled();
    });

    it('ignores an empty chooser and prevents an in-flight read from overwriting a newer document', async () => {
        let finish: ((value: string) => void) | undefined;
        vi.mocked(readImportFile).mockImplementation(() => new Promise(resolve => { finish = resolve; }));
        const changeDocument = vi.fn();
        const { editor } = currentEditor({ changeDocument });
        const view = render(<DocumentTransfer editor={editor} exampleId="import-stale" />);
        chooseImport();
        expect(readImportFile).not.toHaveBeenCalled();
        chooseImport(new File(['{}'], 'content.json'));
        const changed = createContentDocument();
        changed.pages[0].title = 'Newer document';
        view.rerender(<DocumentTransfer editor={{ ...editor, document: changed }} exampleId="import-stale" />);
        await act(async () => { finish?.(JSON.stringify(editor.document)); });
        expect(screen.getByRole('alert')).toHaveTextContent('document changed while the file was being read');
        expect(changeDocument).not.toHaveBeenCalled();
    });

    it('leaves preview untouched when a pending read finishes and ignores reads after unmount', async () => {
        let finish: ((value: string) => void) | undefined;
        vi.mocked(readImportFile).mockImplementation(() => new Promise(resolve => { finish = resolve; }));
        const changeDocument = vi.fn();
        const { editor } = currentEditor({ changeDocument });
        const view = render(<DocumentTransfer editor={editor} exampleId="import-preview" />);
        chooseImport(new File(['{}'], 'content.json'));
        view.rerender(<DocumentTransfer editor={{ ...editor, preview: true }} exampleId="import-preview" />);
        await act(async () => { finish?.(JSON.stringify(editor.document)); });
        expect(screen.getByRole('alert')).toHaveTextContent('document changed');
        expect(changeDocument).not.toHaveBeenCalled();
        view.rerender(<DocumentTransfer editor={editor} exampleId="import-preview" />);
        chooseImport(new File(['{}'], 'again.json'));
        expect(readImportFile).toHaveBeenCalledTimes(2);
        view.unmount();
        await act(async () => { finish?.(JSON.stringify(editor.document)); });
        expect(changeDocument).not.toHaveBeenCalled();
    });

    it.each([
        [new RangeError('Export limit reached'), 'Export limit reached'],
        [new Error('download failed'), 'Could not export this document. Copy its JSON from Source.'],
    ])('reports export failure without mutating authored content', async (failure, message) => {
        const { editor } = currentEditor();
        vi.mocked(exportDocument).mockImplementation(() => { throw failure; });
        render(<DocumentTransfer editor={editor} exampleId="export-error" />);
        openData();
        fireEvent.click(await screen.findByRole('menuitem', { name: 'Export JSON' }));
        expect(await screen.findByRole('alert')).toHaveTextContent(message);
        expect(exportDocument).toHaveBeenCalledWith(editor.document, 'export-error');
    });

    it('exports the original malformed saved bytes and supports replacing or retrying recovery', () => {
        const replaceSavedDraft = vi.fn();
        const retry = vi.fn();
        const { editor } = currentEditor({ draft: { status: { kind: 'invalid', raw: '{retained' }, replaceSavedDraft, retry, allowReplacement: vi.fn() } });
        const view = render(<DraftStatus editor={editor} exampleId="recover" />);
        fireEvent.click(screen.getByRole('button', { name: 'Export saved data' }));
        expect(downloadText).toHaveBeenCalledWith('{retained', 'content-recover-recovery.txt', 'text/plain');
        fireEvent.click(screen.getByRole('button', { name: 'Replace saved draft' }));
        expect(replaceSavedDraft).toHaveBeenCalledOnce();
        view.rerender(<DraftStatus editor={{ ...editor, draft: { ...editor.draft, status: { kind: 'unavailable' } } }} exampleId="recover" />);
        fireEvent.click(screen.getByRole('button', { name: 'Retry saving' }));
        expect(retry).toHaveBeenCalledOnce();
    });
});

describe('showcase editing commands', () => {
    it('groups page property edits consistently regardless of patch key order', () => {
        const hook = editorHook();
        act(() => { hook.result.current.updatePage({ title: 'First title', padding: 1 }); });
        act(() => { hook.result.current.updatePage({ padding: 2, title: 'Second title' }); });
        expect(hook.result.current.page).toMatchObject({ title: 'Second title', padding: 2 });
        act(() => { hook.result.current.travel('undo'); });
        expect(hook.result.current.page).toMatchObject({ title: 'Page 1', padding: 3 });
    });
    it('does not record no-op commits, unavailable history travel, edge moves or cancellation without a checkpoint', () => {
        const hook = editorHook();
        const confirm = vi.spyOn(window, 'confirm');
        const before = hook.result.current.document;
        act(() => {
            expect(hook.result.current.commit(hook.result.current.blocks, 'text', 'Unchanged')).toBe(false);
            hook.result.current.travel('undo'); hook.result.current.travel('redo');
            hook.result.current.moveBy('text', 1);
            hook.result.current.cancelChanges(true);
        });
        expect(hook.result.current.document).toBe(before);
        expect(hook.result.current.history.canUndo).toBe(false);
        expect(confirm).not.toHaveBeenCalled();
    });

    it('recovers a stale in-memory page selection and diagnoses an invalid in-memory history', () => {
        const fixture = example();
        const document = createContentDocument(fixture.create());
        const sessions: PageEditorSessions = new Map([[fixture.id, {
            selection: { activePageId: 'removed-page', selectedId: 'removed-item' },
            history: { past: [], future: [], present: { label: '', group: '', value: {
                document, activePageId: 'removed-page', selectedId: 'removed-item',
            } } },
        }]]);
        const hook = renderHook(() => usePageEditor(fixture, sessions, undefined, browserPersistence(fixture.id)));
        expect(hook.result.current.activePageId).toBe('page-1');
        expect(hook.result.current.selectedId).toBe('');
        hook.unmount();
        const saved = sessions.get(fixture.id);
        if (!saved) throw new Error('Expected the session to be retained');
        saved.history.present.value.document.pages.length = 0;
        const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
        expect(() => renderHook(() => usePageEditor(fixture, sessions, undefined, browserPersistence(fixture.id)))).toThrow('The selected content page must exist.');
        // React 18 replays an uncaught render error to the console; React 19 rethrows it through act directly.
        if (version.startsWith('18.')) expect(errors).toHaveBeenCalled();
        else expect(errors).not.toHaveBeenCalled();
    });
    it('rejects invalid documents, no-op edits, missing selections and preview mutations', () => {
        const { result } = editorHook();
        act(() => { expect(result.current.changeDocument({ version: 1, pages: [] }, 'Invalid')).toBe(false); });
        expect(result.current.error).toContain('at least one page');
        act(() => { expect(result.current.commit([createBootstrapBlock('Column', 'orphan', 'missing')], '', 'Invalid')).toBe(false); });
        expect(result.current.error).toContain('valid component relationships');
        act(() => { expect(result.current.changeDocument(result.current.document, 'No change')).toBe(false); result.current.moveBy('missing', 1); result.current.duplicate('missing'); result.current.selectPage('missing'); });
        expect(result.current.activePageId).toBe('page-1');
        act(() => { result.current.setMode(true); });
        act(() => {
            expect(result.current.commit([], '', 'Preview')).toBe(false);
            expect(result.current.changeDocument(createContentDocument(), 'Preview')).toBe(false);
            result.current.openText('text'); result.current.openAdd('page-1'); result.current.travel('undo');
        });
        expect(result.current.blocks).toHaveLength(1);
        expect(result.current.inlineId).toBe('');
        expect(result.current.addOpen).toBe(false);
    });

    it('normalizes a removed selection and reports rejected property/insertion/move operations', () => {
        const { result } = editorHook();
        act(() => { result.current.select('text'); });
        act(() => { expect(result.current.commit([createBootstrapBlock('Button', 'replacement')], 'removed', 'Replace')).toBe(true); });
        expect(result.current.selectedId).toBe('');
        act(() => { result.current.changeProperties('replacement', { text: 7 }); });
        expect(result.current.error).toContain('not valid');
        act(() => { result.current.add('TableCell'); });
        expect(result.current.error).toContain('compatible owner');
        act(() => { result.current.relocate('missing', 'replacement'); });
        expect(result.current.error).toContain('invalid component relationship');
    });

    it('retains old checkpoints on save failure and reports a restore that cannot be persisted', () => {
        const fixture = example();
        saveContentCheckpoint(fixture.id, createContentDocument(fixture.create()), selection);
        const { result } = editorHook();
        act(() => { result.current.updatePage({ title: 'Changed' }); });
        const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
        act(() => { result.current.saveDraft(); });
        expect(result.current.error).toContain('previous checkpoint was kept');
        vi.spyOn(window, 'confirm').mockReturnValue(false);
        act(() => { result.current.cancelChanges(); });
        expect(result.current.page.title).toBe('Changed');
        vi.mocked(window.confirm).mockReturnValue(true);
        act(() => { result.current.cancelChanges(); });
        expect(result.current.page.title).toBe('Page 1');
        expect(result.current.error).toContain('restored, but could not be saved');
        write.mockRestore();
    });

    it('blocks saving and restoring malformed recovery data until an explicit replacement', () => {
        localStorage.setItem(draftStorageKey('coverage-boundaries'), '{invalid');
        const { result } = editorHook();
        act(() => { result.current.saveDraft(); result.current.cancelChanges(true); });
        expect(result.current.error).toContain('invalid saved draft');
        expect(localStorage.getItem(draftStorageKey('coverage-boundaries'))).toBe('{invalid');
        act(() => { result.current.draft.allowReplacement(); result.current.draft.replaceSavedDraft(); });
        expect(loadContentDraft('coverage-boundaries').kind).toBe('saved');
    });

    it('supports local and shared viewport preferences without coupling selection to a removed page', () => {
        const hook = editorHook();
        act(() => { hook.result.current.setViewport('430'); });
        expect(hook.result.current.viewport).toBe('430');
        hook.unmount();
        const fixture = example();
        const sessions: PageEditorSessions = new Map();
        const shared = renderHook(() => usePageEditor(fixture, sessions, undefined, browserPersistence(fixture.id)), { wrapper: themed });
        act(() => { shared.result.current.setViewport('320'); });
        expect(shared.result.current.viewport).toBe('320');
        act(() => { shared.result.current.setViewport('fluid'); });
        expect(shared.result.current.viewport).toBe('fluid');
        const next = createContentDocument(); next.pages.push(createContentPage('second', 'Second'));
        act(() => { shared.result.current.changeDocument(next, 'Pages', 'missing'); });
        expect(shared.result.current.activePageId).toBe('page-1');
        act(() => { shared.result.current.openAdd('second'); });
        expect(shared.result.current.activePageId).toBe('second');
        expect(shared.result.current.addOpen).toBe(true);
    });

    it('flushes only hidden/pagehide events and preserves a blocked draft until replacement', () => {
        const document = createContentDocument();
        const loaded: DraftLoad = { kind: 'empty' };
        const hook = renderHook(() => useContentDraft(document, selection, loaded, browserPersistence('visibility')));
        const visible = vi.spyOn(window.document, 'visibilityState', 'get').mockReturnValue('visible');
        act(() => { window.document.dispatchEvent(new Event('visibilitychange')); });
        expect(loadContentDraft('visibility').kind).toBe('empty');
        visible.mockReturnValue('hidden');
        act(() => { window.document.dispatchEvent(new Event('visibilitychange')); });
        expect(loadContentDraft('visibility').kind).toBe('saved');
        hook.unmount();
        const blocked = renderHook(() => useContentDraft(document, selection, { kind: 'invalid', raw: 'retained' }, browserPersistence('blocked')));
        act(() => { blocked.result.current.retry(); });
        expect(loadContentDraft('blocked').kind).toBe('empty');
        act(() => { blocked.result.current.allowReplacement(); blocked.result.current.replaceSavedDraft(); });
        expect(loadContentDraft('blocked').kind).toBe('saved');
    });

    it('maps outline keyboard commands into host selection, expansion, editing and mutation', () => {
        const group = createBootstrapBlock('Group', 'group');
        const first = createBootstrapBlock('Text', 'first', 'group');
        const second = createBootstrapBlock('Text', 'second', 'group');
        const button = createBootstrapBlock('Button', 'button');
        const hook = editorHook([group, first, second, button]);
        const view = render(<div role="treeitem" aria-selected={true} tabIndex={0} onKeyDown={event => hook.result.current.selectionKey(event, hook.result.current.selectedId || 'group')}>
            <input aria-label="Native editing field" />
        </div>);
        const row = view.getByRole('treeitem');
        act(() => { hook.result.current.select('group'); });
        fireEvent.keyDown(row, { key: 'ArrowLeft' });
        expect(hook.result.current.collapsed.has('group')).toBe(true);
        fireEvent.keyDown(row, { key: 'ArrowRight' });
        expect(hook.result.current.collapsed.has('group')).toBe(false);
        fireEvent.keyDown(row, { key: 'ArrowRight' });
        expect(hook.result.current.selectedId).toBe('first');
        fireEvent.keyDown(row, { key: 'F2' });
        expect(hook.result.current.inlineId).toBe('first');
        fireEvent.keyDown(row, { key: 'd', ctrlKey: true });
        expect(hook.result.current.blocks).toHaveLength(5);
        const duplicateId = hook.result.current.selectedId;
        fireEvent.keyDown(row, { key: 'ArrowDown', altKey: true });
        expect(hook.result.current.announcement).toBe('Component moved');
        fireEvent.keyDown(row, { key: 'Delete' });
        expect(hook.result.current.blocks.some(block => block.props.id === duplicateId)).toBe(false);
        act(() => { hook.result.current.select('button'); });
        fireEvent.keyDown(row, { key: 'F2' });
        expect(hook.result.current.inlineId).toBe('');
        fireEvent.keyDown(view.getByRole('textbox'), { key: 'Delete' });
        expect(hook.result.current.blocks.some(block => block.props.id === 'button')).toBe(true);
        fireEvent.keyDown(row, { key: 'Unidentified' });
        expect(hook.result.current.selectedId).toBe('button');
        act(() => { hook.result.current.setMode(true); });
        fireEvent.keyDown(row, { key: 'Delete' });
        expect(hook.result.current.blocks.some(block => block.props.id === 'button')).toBe(true);
    });

    it('restores page and inspector focus with an outline fallback for hidden page controls', () => {
        const hook = editorHook();
        const editor = hook.result.current;
        const refs = (hidden: boolean) => <>
            <nav ref={editor.outlineRef}><button className="editor-collection-add">Add element fallback</button></nav>
            <section ref={editor.inspectorRef}><input aria-label="Inspector property" /></section>
            <div hidden={hidden}><input aria-label="Page title control" ref={editor.pageRef} /></div>
        </>;
        const view = render(refs(false));
        act(() => { hook.result.current.select('text', 'page'); });
        expect(screen.getByRole('textbox', { name: 'Page title control' })).toHaveFocus();
        act(() => { hook.result.current.select('text', 'inspector'); });
        expect(screen.getByRole('textbox', { name: 'Inspector property' })).toHaveFocus();
        view.rerender(refs(true));
        act(() => { hook.result.current.select('text', 'page'); });
        expect(screen.getByRole('button', { name: 'Add element fallback' })).toHaveFocus();
    });

    it('preserves a newer canvas focus request raised synchronously while restoring outline focus', () => {
        const hook = editorHook([createBootstrapBlock('Text', 'text'), createBootstrapBlock('Button', 'button')]);
        const editor = hook.result.current;
        render(<>
            <nav ref={editor.outlineRef}><button data-outline-block="text">Outline text</button></nav>
            <div ref={editor.canvasRef}><button data-block-id="button">Canvas button</button></div>
        </>);
        screen.getByRole('button', { name: 'Outline text' }).addEventListener('focus', () => {
            hook.result.current.select('button', 'canvas');
        }, { once: true });
        act(() => { hook.result.current.select('text', 'outline'); });
        expect(hook.result.current.selectedId).toBe('button');
        expect(screen.getByRole('button', { name: 'Canvas button' })).toHaveFocus();
    });
});

describe('showcase panels and selection boundaries', () => {
    it('reports invalid page structure when a JavaScript host supplies a structurally typed empty page list', async () => {
        const { editor } = currentEditor({ document: { version: 1, pages: [] } });
        render(<PageWorkflowActions editor={editor} onCanvas={vi.fn()} pendingSource={false} />);
        fireEvent.click(screen.getByRole('button', { name: 'Review' }));
        expect(await screen.findByRole('dialog')).toHaveTextContent('Resolve the document issues before exporting.');
    });

    it('retains neutral labels for a valid nonpalette shared outline read model', () => {
        const heading = contentBlockSchema.parse({ type: 'Heading', props: { id: 'heading', text: 'Read model heading' } });
        if(heading.type !== 'Heading') throw new Error('Missing heading fixture');
        const { editor } = currentEditor();
        render(<PageEditorTree editor={{...editor,ordered:[heading],visible:[heading]}} />);
        expect(screen.getByRole('button', { name: '1. Heading' })).toBeInTheDocument();
    });
    it('keeps a source draft when the host rejects it and clears it when it matches accepted content', () => {
        const changeDocument = vi.fn().mockReturnValue(false);
        const { editor } = currentEditor({ changeDocument });
        const pending = vi.fn();
        const view = render(<PageEditorSource editor={editor} active onDraftChange={pending} />);
        const changed = createContentDocument(); changed.pages[0].title = 'Rejected edit';
        fireEvent.change(screen.getByLabelText('Component JSON'), { target: { value: JSON.stringify(changed) } });
        fireEvent.click(screen.getByRole('button', { name: 'Apply JSON' }));
        expect(screen.getByRole('toolbar', { name: 'Source actions' })).toBeVisible();
        expect(changeDocument).toHaveBeenCalledWith(changed, 'JSON changed');
        fireEvent.change(screen.getByLabelText('Component JSON'), { target: { value: JSON.stringify(editor.document, null, 2) } });
        expect(screen.queryByRole('toolbar', { name: 'Source actions' })).toBeNull();
        expect(pending).toHaveBeenLastCalledWith(false);
        view.rerender(<PageEditorSource editor={editor} active={false} />);
        expect(screen.queryByLabelText('Component JSON')).toBeNull();
    });

    it('does not switch pages when an inspector rejects pending edits', () => {
        function InvalidInspector() {
            const ref = useInspectorDraft<HTMLInputElement>(true, false, vi.fn());
            return <input aria-label="Unaccepted inspector value" ref={ref} />;
        }
        const { editor } = currentEditor();
        const document = createContentDocument(); document.pages.push(createContentPage('second', ''));
        const selectPage = vi.fn();
        render(<InspectorDraftProvider><InvalidInspector /><PageSwitcher editor={{ ...editor, document, selectPage }} /></InspectorDraftProvider>);
        expect(screen.getByRole('option', { name: 'Page 2' })).toBeInTheDocument();
        fireEvent.change(screen.getByRole('combobox'), { target: { value: 'second' } });
        expect(selectPage).not.toHaveBeenCalled();
        expect(screen.getByRole('textbox', { name: 'Unaccepted inspector value' })).toHaveFocus();
    });

    it('keeps the current view when a page template is rejected', async () => {
        const { editor } = currentEditor({ changeDocument: vi.fn().mockReturnValue(false) });
        const onCanvas = vi.fn();
        render(<PageTemplateMenu editor={editor} onCanvas={onCanvas} />);
        fireEvent.click(screen.getByRole('button', { name: 'Templates' }));
        fireEvent.click(await screen.findByRole('menuitem', { name: 'Blank page' }));
        expect(editor.changeDocument).toHaveBeenCalledOnce();
        expect(onCanvas).not.toHaveBeenCalled();
    });

    it('reviews an empty unnamed page and closes its modal through the shared header', async () => {
        const document = createContentDocument(); document.pages[0].title = '';
        const { editor } = currentEditor({ document, setMode: vi.fn(), selectPage: vi.fn() });
        const onCanvas = vi.fn();
        render(<PageWorkflowActions editor={editor} onCanvas={onCanvas} pendingSource={false} />);
        fireEvent.click(screen.getByRole('button', { name: 'Review' }));
        expect(await screen.findByRole('dialog')).toHaveTextContent('Page 1 · 0 elements · Empty page');
        fireEvent.click(screen.getByRole('button', { name: 'Preview page 1' }));
        expect(editor.selectPage).toHaveBeenCalledWith('page-1');
        expect(editor.setMode).toHaveBeenCalledWith(true);
        expect(onCanvas).toHaveBeenCalledOnce();
        await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
        fireEvent.click(screen.getByRole('button', { name: 'Review' }));
        const close = await screen.findAllByRole('button', { name: 'Close' });
        fireEvent.click(close[0]);
        await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
        fireEvent.click(screen.getByRole('button', { name: 'Review' }));
        const footer = await screen.findAllByRole('button', { name: 'Close' });
        fireEvent.click(footer[1]);
        await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    });

    it('shows the outline and omits issue controls in preview', () => {
        const { editor } = currentEditor();
        const view = render(<PageEditorTree editor={editor} />);
        expect(screen.getByRole('navigation', { name: 'Elements tree' })).toBeVisible();
        view.rerender(<PageEditorTree editor={{ ...editor, preview: true }} />);
        expect(screen.queryByText('Issues')).toBeNull();
    });
});

describe('showcase tree and theme boundaries', () => {
    it('rejects unsupported JavaScript insertion types and oversized owner identities while preserving whole subtrees', () => {
        expect(Reflect.apply(canInsert, undefined, [[], '', 'Unknown'])).toBe(false);
        const unknown = Reflect.apply(createPageTemplate, undefined, ['Unknown']);
        expect(unknown).toMatchObject({ title: 'Page', blocks: [] });
        const source = createBootstrapBlock('Button', 'button');
        const oversized = createBootstrapBlock('Group', 'x'.repeat(101));
        expect(relocateComponent([source, oversized], source.props.id, oversized.props.id)).toBeUndefined();
        const group = createBootstrapBlock('Group', 'source');
        const child = createBootstrapBlock('Button', 'child', group.props.id);
        const owner = createBootstrapBlock('Group', 'destination');
        const moved = relocateComponent([group, child, owner], group.props.id, owner.props.id);
        expect(moved?.find(block => block.props.id === group.props.id)?.props.parentId).toBe(owner.props.id);
        expect(moved?.find(block => block.props.id === child.props.id)?.props.parentId).toBe(group.props.id);
        expect(group.props.parentId).toBeUndefined();
    });

    it('preserves styled document roots and rejects a grid migration that expands beyond the page limit', () => {
        const wrapper = createBootstrapBlock('Container', 'content-root');
        wrapper.props.cssClasses = '';
        delete wrapper.props.padding;
        const unwrapped = parseContentDocument([wrapper]);
        expect(unwrapped.success && unwrapped.data.pages[0].blocks).toEqual([]);
        expect(unwrapped.success && unwrapped.data.pages[0].padding).toBe(3);
        wrapper.props.cssClasses = 'authored-wrapper';
        const preserved = parseContentDocument([wrapper]);
        expect(preserved.success && preserved.data.pages[0].blocks[0].props.id).toBe(wrapper.props.id);
        const row = createBootstrapBlock('Group', 'grid'); row.props.cssClasses = 'row';
        const grid = [row, ...Array.from({ length: 1499 }, (_, index) => createBootstrapBlock('Text', `text-${index}`, row.props.id))];
        const result = parseContentDocument(grid);
        expect(result.success).toBe(false);
        if (result.success) throw new Error('Expected expanded grid validation to reject the overflow');
        expect(result.error.issues.some(issue => issue.message.includes('Too many components after upgrading'))).toBe(true);
    });

    it('leaves native dropdown clicks alone and clears a styled disclosure that has no matching owner', async () => {
        const dropdown = createBootstrapBlock('Dropdown', 'dropdown');
        const orphan = createBootstrapBlock('Button', 'orphan'); orphan.props.cssClasses = 'accordion-button';
        const select = vi.fn();
        const { editor } = currentEditor({ blocks: [dropdown, orphan], select });
        const view = render(<PageEditorCanvas editor={editor} />);
        const toggle = element(view.container, '.dropdown-toggle');
        await act(async () => { fireEvent.click(toggle); });
        expect(select).not.toHaveBeenCalled();
        fireEvent.click(element(view.container, '[data-block-id="orphan"]'));
        expect(select).toHaveBeenCalledWith('');
        await act(async () => { view.unmount(); });
    });
    it('rejects unsupported insertion relationships, cycles and duplicate singleton children', () => {
        const ratio = addComponent([], '', 'Ratio');
        expect(ratio?.blocks.map(block => block.type)).toEqual(['Ratio', 'Image']);
        expect(ratio?.blocks[1].props.parentId).toBe(ratio?.selectedId);
        const table = createBootstrapBlock('Table', 'table');
        const caption = createBootstrapBlock('TableCaption', 'caption', 'table');
        const other = createBootstrapBlock('Table', 'other');
        const otherCaption = createBootstrapBlock('TableCaption', 'other-caption', 'other');
        expect(addComponent([table, caption], 'table', 'TableCaption')).toBeUndefined();
        expect(relocateComponent([table, caption, other, otherCaption], 'caption', 'other')).toBeUndefined();
        expect(relocateComponent([table, caption], 'missing', '')).toBeUndefined();
        expect(relocateComponent([table, caption], 'caption', 'missing')).toBeUndefined();
        expect(relocateComponent([table, caption], 'table', 'caption')).toBeUndefined();
        expect(selectionPath([table, caption], 'missing')).toEqual([]);
        expect(canonicalBlocks([createBootstrapBlock('Column', 'orphan', 'absent')])).toBeUndefined();
    });

    it('supports a wrapper with default page properties while retaining independently nested owners', () => {
        const wrapper = createBootstrapBlock('Container', 'content-root');
        delete wrapper.props.padding;
        wrapper.props.fluid = true;
        delete wrapper.props.background;
        const row = createBootstrapBlock('Row', 'row', wrapper.props.id);
        const column = createBootstrapBlock('Column', 'column', row.props.id);
        const parsed = parseContentDocument([wrapper, row, column]);
        expect(parsed.success).toBe(true);
        if (!parsed.success) throw new Error('Expected a valid wrapper migration');
        expect(parsed.data.pages[0]).toMatchObject({ width: 'fluid', padding: 3 });
        expect(parsed.data.pages[0].blocks[1].props.parentId).toBe('row');
    });

    it('rejects nonportable blocks and unsafe migrated relationships without losing the original input', () => {
        const heading = { type: 'Heading', props: { id: 'heading', text: 'Domain-owned heading' } };
        const rejected = parseContentDocument([heading]);
        expect(rejected.success).toBe(false);
        if (rejected.success) throw new Error('Expected portable-only validation');
        expect(rejected.error.issues.some(issue => issue.message.includes('portable Bootstrap'))).toBe(true);
        const row = createBootstrapBlock('Group', 'legacy-row'); row.props.cssClasses = 'row';
        const child = createBootstrapBlock('Text', 'child', 'missing');
        const original = structuredClone([row, child]);
        const migrated = parseContentDocument([row, child]);
        expect(migrated.success).toBe(false);
        expect([row, child]).toEqual(original);
    });

    it('uses the root storage scope for malformed base URLs and escapes restored plain inline fragments', () => {
        const base = vi.spyOn(document, 'baseURI', 'get').mockReturnValue('invalid base URL');
        expect(draftStorageKey('scoped')).toContain(':%2F:draft:scoped');
        base.mockRestore();
        const accordion = createBootstrapBlock('Accordion', 'accordion');
        const item = createBootstrapBlock('AccordionItem', 'sandstone-878', 'accordion');
        const values = ["This is the first item's accordion body.", 'Authored <tag> & details', '.accordion-body', ', kept safely.'];
        const parts = values.map((text, index) => {
            const block = createBootstrapBlock('Text', `sandstone-${879 + index}`, item.props.id);
            block.props.element = 'span'; block.props.format = 'plain'; block.props.text = text;
            return block;
        });
        saveContentDraft('sandstone-reference-v3', createContentDocument([accordion, item, ...parts]), selection);
        const restored = loadContentDraft('sandstone-reference-v3');
        expect(restored.kind).toBe('saved');
        if (restored.kind !== 'saved') throw new Error('Expected restored draft');
        expect(restored.draft.document.pages[0].blocks[2]).toMatchObject({ props: {
            format: 'html', text: "<strong>This is the first item's accordion body.</strong> Authored &lt;tag&gt; &amp; details <code>.accordion-body</code>, kept safely.",
        } });
    });

    it('rejects unknown themes and resolves every supported theme through the bundler', async () => {
        await expect(loadSiteTheme('Unknown')).rejects.toThrow('Unknown site theme');
        for (const theme of EDITOR_THEMES) await expect(loadSiteTheme(theme)).resolves.toBeTypeOf('string');
    });

    it('opens insertion from an empty canvas without selecting a removed component', () => {
        const hook = editorHook([]);
        const view = render(<PageEditorCanvas editor={hook.result.current} />);
        fireEvent.click(screen.getByRole('button', { name: 'Add your first component' }));
        expect(hook.result.current.addOpen).toBe(true);
        act(() => { hook.result.current.setMode(true); });
        view.rerender(<PageEditorCanvas editor={hook.result.current} />);
        expect(screen.queryByRole('button', { name: 'Add your first component' })).toBeNull();
    });

    it('routes empty-container insertion and native drops to the owning container', () => {
        const group = createBootstrapBlock('Group', 'empty-group');
        const row = createBootstrapBlock('Row', 'row');
        const column = createBootstrapBlock('Column', 'column', 'row');
        const hook = editorHook([group, row, column]);
        const select = vi.fn(); const setAddOpen = vi.fn(); const relocate = vi.fn();
        const editor = { ...hook.result.current, select, setAddOpen, relocate };
        const view = render(<PageEditorCanvas editor={editor} />);
        const groupButton = screen.getByRole('button', { name: 'Add content to Group' });
        fireEvent.click(groupButton);
        expect(select).toHaveBeenLastCalledWith('empty-group');
        expect(setAddOpen).toHaveBeenLastCalledWith(true);
        const groupDrop = dragPayload();
        expect(fireEvent.dragOver(groupButton, { dataTransfer: groupDrop })).toBe(false);
        expect(fireEvent.dragOver(groupButton, { dataTransfer: dragPayload(['text/plain']) })).toBe(true);
        fireEvent.drop(groupButton, { dataTransfer: groupDrop });
        expect(groupDrop.getData).toHaveBeenCalledWith(BLOCK_DRAG_TYPE);
        expect(relocate).toHaveBeenLastCalledWith('empty-group', 'moving');
        const columnButton = screen.getByRole('button', { name: 'Add content to Column' });
        fireEvent.click(columnButton);
        expect(select).toHaveBeenLastCalledWith('column');
        const columnDrop = element(view.container, '.content-column-content');
        expect(fireEvent.dragOver(columnDrop, { dataTransfer: dragPayload() })).toBe(false);
        expect(fireEvent.dragOver(columnDrop, { dataTransfer: dragPayload(['text/plain']) })).toBe(true);
        fireEvent.drop(columnDrop, { dataTransfer: dragPayload() });
        expect(relocate).toHaveBeenLastCalledWith('column', 'moving');
    });

    it('keeps canvas commands out of native controls and routes root selection, reorder and drops', () => {
        const text = createBootstrapBlock('Text', 'text'); text.props.text = 'Editable heading';
        const button = createBootstrapBlock('Button', 'button');
        const input = createBootstrapBlock('PracticeInput', 'input');
        const hook = editorHook([text, button, input]);
        const select = vi.fn(); const openText = vi.fn(); const edit = vi.fn();
        const selectionKey = vi.fn(); const relocate = vi.fn(); const move = vi.fn();
        const editor = { ...hook.result.current, select, openText, edit, selectionKey, relocate, move };
        const view = render(<PageEditorCanvas editor={editor} />);
        const surface = element(view.container, '.preview-surface');
        const textNode = element(view.container, '[data-block-id="text"]');
        const buttonNode = element(view.container, '[data-block-id="button"]');
        const inputNode = screen.getByRole('textbox');
        fireEvent.click(textNode);
        expect(openText).toHaveBeenCalledWith('text');
        fireEvent.click(buttonNode);
        expect(select).toHaveBeenLastCalledWith('button', 'canvas');
        fireEvent.click(surface);
        expect(select).toHaveBeenLastCalledWith('', undefined);
        fireEvent.doubleClick(buttonNode);
        expect(edit).toHaveBeenCalledWith('button');
        fireEvent.doubleClick(surface);
        expect(edit).toHaveBeenCalledOnce();
        fireEvent.keyDown(buttonNode, { key: 'Delete' });
        expect(selectionKey).toHaveBeenCalledOnce();
        fireEvent.keyDown(surface, { key: 'Delete' });
        fireEvent.keyDown(inputNode, { key: 'Delete' });
        fireEvent.doubleClick(inputNode);
        expect(selectionKey).toHaveBeenCalledOnce();
        expect(edit).toHaveBeenCalledOnce();
        const payload = dragPayload();
        fireEvent.dragStart(buttonNode, { dataTransfer: payload });
        expect(payload.setData).toHaveBeenCalledWith(BLOCK_DRAG_TYPE, 'button');
        select.mockClear();
        fireEvent.dragStart(inputNode, { dataTransfer: dragPayload() });
        expect(select).not.toHaveBeenCalled();
        fireEvent.dragOver(buttonNode, { dataTransfer: payload, clientY: 1 });
        expect(buttonNode.className).toContain('showcase-drop');
        fireEvent.drop(buttonNode, { dataTransfer: payload, clientY: 1 });
        expect(payload.getData).toHaveBeenCalledWith(BLOCK_DRAG_TYPE);
        expect(move).toHaveBeenCalledWith('moving', 'button', false);
        expect(fireEvent.dragOver(surface, { dataTransfer: payload })).toBe(false);
        expect(fireEvent.dragOver(surface, { dataTransfer: dragPayload(['text/plain']) })).toBe(true);
        fireEvent.drop(surface, { dataTransfer: payload });
        expect(relocate).toHaveBeenCalledWith('', 'moving');
        view.rerender(<PageEditorCanvas editor={{ ...editor, preview: true }} />);
        const previewSurface = element(view.container, '.preview-surface');
        const previewButton = element(view.container, '[data-block-id="button"]');
        fireEvent.click(previewSurface); fireEvent.doubleClick(previewButton);
        fireEvent.dragOver(previewSurface, { dataTransfer: payload });
        fireEvent.drop(previewSurface, { dataTransfer: payload });
        expect(relocate).toHaveBeenCalledOnce();
        expect(edit).toHaveBeenCalledOnce();
    });

    it('allows authored tab and accordion interactions to select their shared owner', () => {
        const tabs = createBootstrapBlock('Tabs', 'tabs');
        const tab = createBootstrapBlock('Tab', 'tab', 'tabs'); tab.props.title = 'Overview';
        const accordion = createBootstrapBlock('Accordion', 'accordion');
        const item = createBootstrapBlock('AccordionItem', 'item', 'accordion'); item.props.title = 'Details';
        const hook = editorHook([tabs, tab, accordion, item]);
        const select = vi.fn(); const selectionKey = vi.fn();
        render(<PageEditorCanvas editor={{ ...hook.result.current, select, selectionKey }} />);
        fireEvent.click(screen.getByRole('tab', { name: 'Overview' }));
        expect(select).toHaveBeenLastCalledWith('tabs');
        fireEvent.keyDown(screen.getByRole('tab', { name: 'Overview' }), { key: 'ArrowRight' });
        expect(selectionKey).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole('button', { name: 'Details' }));
        expect(select).toHaveBeenLastCalledWith('accordion');
        fireEvent.keyDown(screen.getByRole('button', { name: 'Details' }), { key: 'ArrowDown' });
        expect(selectionKey).not.toHaveBeenCalled();
    });

});

const browserPersistenceCache = new Map<string, ReturnType<typeof createBrowserPersistence>>();
function createBrowserPersistence(id: string) { return { load: () => loadContentDraft(id), loadCheckpoint: () => loadContentCheckpoint(id), save: (document: Parameters<typeof saveContentDraft>[1], selection: Parameters<typeof saveContentDraft>[2]) => saveContentDraft(id, document, selection), checkpoint: (document: Parameters<typeof saveContentCheckpoint>[1], selection: Parameters<typeof saveContentCheckpoint>[2]) => saveContentCheckpoint(id, document, selection) }; }
function browserPersistence(id: string) { const existing = browserPersistenceCache.get(id); if (existing) return existing; const value = createBrowserPersistence(id); browserPersistenceCache.set(id, value); return value; }
