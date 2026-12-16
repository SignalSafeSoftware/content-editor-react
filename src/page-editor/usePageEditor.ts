import { useCanvasTheme } from '../appearance/CanvasTheme';
import { isBootstrapInlineTextBlock } from '../rich-text/BootstrapInlineCanvasEditor';
import { useCanvasSelectionScroll } from '../editor/canvas/useCanvasSelectionScroll';
import { findOutlineElement } from '../editor/outline/collectionNavigation';
import { useContentDraft } from './usePageEditorDraft';
import { contentDocumentSchema, createContentDocument, type ContentDocument, type ContentPage } from './contentDocument';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useContentHistory, type ContentHistoryState } from '../editor/history/useContentHistory';
import { contentEditingCommand, contentHistoryCommand, isContentEditingTarget } from '../document/commands/contentEditingCommands';
import { blockFamily, duplicateBlockFamily, removeBlockFamily, reorderBlocks } from '../document/commands/authoringActions';
import { orderedSlideBlocks, layoutAncestorIds } from '../document/tree/layout';
import type { ContentBlock } from '../document/contentModel';
import type { BootstrapBlock } from '../blocks/bootstrap/bootstrapRegistry';
import { addComponent, canonicalBlocks, MAX_COMPONENTS, relocateComponent, selectionPath } from './composition';
import { patchBlocks } from './pageEditorBlocks';
import type { PageEditorSeed, PageEditorPersistence } from './pageEditorPersistence';

type Selection = Readonly<{ activePageId: string; selectedId: string }>;
type Snapshot = Selection & Readonly<{ document: ContentDocument }>;
export type PageEditorSessions = Map<string, Readonly<{ history: ContentHistoryState<Snapshot>; selection: Selection }>>;
type FocusTarget = Readonly<{ id: string | undefined; target: 'outline' | 'canvas' | 'inspector' | 'page' }>;
const sameSnapshot = (left: Snapshot, right: Snapshot) => JSON.stringify(left) === JSON.stringify(right);
export function usePageEditor(example: PageEditorSeed, sessions: PageEditorSessions, onCanvasRequest?: () => void, persistence?: PageEditorPersistence, readOnly = false, validateDocument?: (document: ContentDocument) => boolean) {
    const initial = useMemo(() => ({ document: example.document ?? createContentDocument(example.create?.() ?? []), activePageId: 'page-1', selectedId: '' }), [example]);
    const [loadedDraft] = useState(() => persistence?.load() ?? { kind: 'empty' as const });
    const [checkpoint, setCheckpoint] = useState(() => persistence?.loadCheckpoint() ?? { kind: 'empty' as const });
    const starting = useMemo(() => loadedDraft.kind === 'saved' ? { document: loadedDraft.draft.document, ...loadedDraft.draft.selection } : initial, [initial, loadedDraft]);
    const history = useContentHistory(starting, sameSnapshot, sessions.get(example.id)?.history);
    const [selection, setSelection] = useState<Selection>(() => sessions.get(example.id)?.selection ?? { activePageId: starting.activePageId, selectedId: starting.selectedId });
    useEffect(() => { sessions.set(example.id, { history: history.state, selection }); }, [example.id, history.state, selection, sessions]);
    const document = history.value.document;
    const draft = useContentDraft(document, selection, loadedDraft, persistence);
    const page = document.pages.find(item => item.id === selection.activePageId) ?? document.pages[0];
    if (!page) {throw new Error('The selected content page must exist.');}
    const activePageId = page.id;
    const blocks = page.blocks;
    const selectedId = blocks.some(block => block.props.id === selection.selectedId) ? selection.selectedId : '';
    const [addOpen, setAddOpen] = useState(false);
    const [cancelRevision, setCancelRevision] = useState(0);
    const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
    const [announcement, setAnnouncement] = useState('');
    const [revision, setRevision] = useState(0);
    const preferences = useCanvasTheme();
    const [localViewport, setLocalViewport] = useState('fluid');
    const preferredWidth = preferences?.width === null ? 'fluid' : String(preferences?.width);
    const viewport = preferences ? preferredWidth : localViewport;
    const setViewport = (value: string) => { if (preferences) {preferences.setWidth(value === 'fluid' ? null : Number(value));} else {setLocalViewport(value);} };
    const [previewing, setPreviewing] = useState(false);
    const preview = previewing || readOnly;
    const [error, setError] = useState('');
    const [inlineId, setInlineId] = useState('');
    const pendingFocus = useRef<FocusTarget | null>(null);
    const [focusRevision, setFocusRevision] = useState(0);
    const requestFocus = (target: FocusTarget) => { pendingFocus.current = target; setFocusRevision(value => value + 1); };
    const outlineRef = useRef<HTMLElement | null>(null);
    const canvasRef = useRef<HTMLDivElement | null>(null);
    const revealCanvasSelection = useCanvasSelectionScroll(canvasRef, selectedId);
    const inspectorRef = useRef<HTMLElement | null>(null);
    const pageRef = useRef<HTMLInputElement | null>(null);
    useLayoutEffect(() => {
        const pending = pendingFocus.current;
        if (!pending || addOpen) {return;}
        const wantedId = pending.id ?? selectedId;
        let node: HTMLElement | undefined | null;
        if (pending.target === 'page') {node = pageRef.current?.closest('[hidden]') ? null : pageRef.current;}
        else if (pending.target === 'inspector') {node = inspectorRef.current?.querySelector<HTMLElement>('input, textarea, select, button');}
        else {
            const attribute = pending.target === 'outline' ? 'data-outline-block' : 'data-block-id';
            const root = pending.target === 'outline' ? outlineRef.current : canvasRef.current;
            node = findOutlineElement(root, attribute, wantedId);
        }
        node ??= outlineRef.current?.querySelector<HTMLButtonElement>('.editor-collection-add');
        // Focus listeners may synchronously queue a newer request; consume this one first.
        pendingFocus.current = null;
        node?.focus();
    }, [focusRevision, blocks, selectedId, inlineId, addOpen]);
    const reveal = (id: string, content: readonly BootstrapBlock[] = blocks) => {
        const block = content.find(item => item.props.id === id);
        if (block) {setCollapsed(current => new Set([...current].filter(parent => !layoutAncestorIds(block, content).includes(parent))));}
    };
    const select = (id: string, target?: FocusTarget['target']) => {
        onCanvasRequest?.();
        revealCanvasSelection(id);
        setSelection({ activePageId, selectedId: id }); reveal(id); setInlineId(''); setError('');
        if (target) {requestFocus({ id, target });}
    };
    const rememberSelection = (id = selectedId) => {
        if (history.value.activePageId !== activePageId || history.value.selectedId !== id)
            {history.replace({ ...history.value, activePageId, selectedId: id });}
    };
    const commit = (content: readonly ContentBlock[], id: string, label: string, options: Readonly<{ keepInline?: boolean; group?: string; beforeId?: string; focus?: FocusTarget['target'] }> = {}): boolean => {
        if (preview) {return false;}
        const next = canonicalBlocks(content);
        if (!next) { setError(`Use valid component relationships, at most ${MAX_COMPONENTS} components and twelve levels.`); return false; }
        if (JSON.stringify(next) === JSON.stringify(blocks)) {return false;}
        if (!next.some(block => block.props.id === id)) {id = '';}
        rememberSelection(options.beforeId ?? selectedId);
        const nextDocument = { ...document, pages: document.pages.map(item => item.id === page.id ? { ...page, blocks: next } : item) };
        if (validateDocument && !validateDocument(nextDocument)) { setError('This content exceeds the host document limits.'); return false; }
        history.change({ ...history.value, document: nextDocument, activePageId, selectedId: id }, label, options.group);
        setSelection({ activePageId, selectedId: id });
        reveal(id, next); if (!options.keepInline) {setInlineId('');} setError(''); setAnnouncement(label);
        if (options.focus) {requestFocus({ id, target: options.focus });}
        return true;
    };
    const travel = (direction: 'undo' | 'redo') => {
        if (preview) {return;}
        const restored = direction === 'undo' ? history.state.past.at(-1)?.value : history.state.future[0]?.value;
        if (!restored) {return;}
        if (direction === 'undo') {history.undo();} else {history.redo();}
        setSelection({ activePageId: restored.activePageId, selectedId: restored.selectedId });
        setInlineId(''); setError(''); setCollapsed(new Set()); setRevision(value => value + 1);
        setAnnouncement(direction === 'undo' ? 'Change undone.' : 'Change redone.');
        // The resulting selection belongs to the restored snapshot, not the outgoing document.
        requestFocus({ id: undefined, target: restored.selectedId ? 'outline' : 'page' });
    };
    const selected = blocks.find(block => block.props.id === selectedId);
    const ordered = orderedSlideBlocks(blocks);
    const path = selectionPath(blocks, selectedId);
    const siblings = selected ? ordered.filter(block => block.props.parentId === selected.props.parentId) : [];
    const siblingIndex = selected ? siblings.indexOf(selected) : -1;
    const visible = ordered.filter(block => !layoutAncestorIds(block, blocks).some(id => collapsed.has(id)));
    const toggleBranch = (id: string) => setCollapsed(current => { const next = new Set(current); if (next.has(id)) {next.delete(id);} else {next.add(id);} return next; });
    const move = (source: string, target: string, after = false) => {
        commit(reorderBlocks(ordered, source, target, after), source, 'Component moved', { focus: 'outline', beforeId: source });
    };
    const moveBy = (id: string, offset: -1 | 1) => {
        const block = blocks.find(item => item.props.id === id); if (!block) {return;}
        const sameParent = ordered.filter(item => item.props.parentId === block.props.parentId);
        const target = sameParent[sameParent.indexOf(block) + offset]; if (target) {move(id, target.props.id, offset === 1);}
    };
    const remove = (id: string) => {
        const removed = new Set(blockFamily(blocks, id).map(item => item.props.id));
        const remaining = ordered.filter(item => !removed.has(item.props.id));
        const next = remaining[Math.min(ordered.findIndex(item => item.props.id === id), remaining.length - 1)];
        commit(removeBlockFamily(blocks, id), next?.props.id ?? '', 'Component deleted', { focus: 'outline', beforeId: id });
    };
    const duplicate = (id: string) => {
        const duplicated = duplicateBlockFamily(blocks, id);
        if (duplicated) {commit(duplicated.content, duplicated.selectedId, 'Component duplicated', { focus: 'outline', beforeId: id });}
    };
    const changeProperties = (id: string, patch: Parameters<typeof patchBlocks>[2]) => {
        const next = patchBlocks(blocks, id, patch);
        if (next) {commit(next, id, 'Properties edited', { keepInline: inlineId === id, group: `${id}:${Object.keys(patch).sort((left, right) => left.localeCompare(right)).join(',')}` });}
        else {setError('This change is not valid for the selected component.');}
    };
    const openText = (id: string) => { if (!preview) { onCanvasRequest?.(); revealCanvasSelection(id); setSelection({ activePageId, selectedId: id }); reveal(id); setInlineId(id); setError(''); } };
    const closeText = () => { setInlineId(''); requestFocus({ id: inlineId, target: 'outline' }); };
    const edit = (id: string) => { const block = blocks.find(item => item.props.id === id); if (block && isBootstrapInlineTextBlock(block)) {openText(id);} else {select(id, 'inspector');} };
    const selectionKey = (event: KeyboardEvent<HTMLElement>, id: string) => {
        if (preview || isContentEditingTarget(event.target)) {return;}
        const command = contentEditingCommand(blocks, visible, collapsed, id, event); if (!command) {return;}
        event.preventDefault(); event.stopPropagation();
        switch (command.kind) {
            case 'select': select(command.id, 'outline'); break;
            case 'expand': case 'collapse': toggleBranch(command.id); break;
            case 'edit': edit(command.id); break;
            case 'delete': remove(command.id); break;
            case 'duplicate': duplicate(command.id); break;
            case 'move': moveBy(command.id, command.offset); break;
        }
    };
    const add = (type: Parameters<typeof addComponent>[2]) => {
        const next = addComponent(blocks, selectedId, type);
        if (next && commit(next.blocks, next.selectedId, 'Component added', { focus: 'outline' })) {setAddOpen(false);}
        else {setError(`This component needs a compatible owner and must fit within ${MAX_COMPONENTS} components.`);}
    };
    const relocate = (owner: string, id = selectedId) => { const next = relocateComponent(blocks, id, owner); if (next) {commit(next, id, 'Component moved', { focus: 'outline' });} else {setError('That destination would create an invalid component relationship.');} };
    const setMode = (value: boolean) => { onCanvasRequest?.(); setPreviewing(value); setInlineId(''); setAddOpen(false); setError(''); setRevision(current => current + 1); };
    const shortcut = (event: KeyboardEvent<HTMLElement>) => {
        if (preview || addOpen) {return;}
        const command = contentHistoryCommand(event, event.target); if (!command) {return;}
        event.preventDefault(); event.stopPropagation(); travel(command);
    };
    const selectPage = (id: string) => {
        if (!document.pages.some(item => item.id === id)) {return;}
        setSelection({ activePageId: id, selectedId: '' });
        setInlineId(''); setError(''); setAddOpen(false); if (id !== activePageId) {setRevision(value => value + 1);}
    };
    const changeDocument = (next: ContentDocument, label: string, id = activePageId, group?: string) => {
        if (preview) {return false;}
        const result = contentDocumentSchema.safeParse(next);
        if (!result.success || (validateDocument && !validateDocument(result.data))) { setError('Use at least one page with unique IDs and valid page content and layout.'); return false; }
        if (JSON.stringify(result.data) === JSON.stringify(document)) {return false;}
        const active = result.data.pages.find(item => item.id === id) ?? result.data.pages[0];
        rememberSelection();
        history.change({ document: result.data, activePageId: active.id, selectedId: '' }, label, group);
        setSelection({ activePageId: active.id, selectedId: '' });
        setInlineId(''); setError(''); setRevision(value => value + 1); setAnnouncement(label);
        return true;
    };
    const updatePage = (patch: Partial<Pick<ContentPage, 'title' | 'width' | 'padding' | 'background'>>) => {
        changeDocument({ ...document, pages: document.pages.map(item => item.id === activePageId ? { ...item, ...patch } : item) }, 'Page properties edited', activePageId, `${activePageId}:${Object.keys(patch).sort((left, right) => left.localeCompare(right)).join(',')}`);
    };
    const openAdd = (id: string) => { if (preview) {return;} onCanvasRequest?.(); if (id !== activePageId) {selectPage(id);} setError(''); setAddOpen(true); };
    const canCancel = useMemo(() => draft.status.kind !== 'invalid' && checkpoint.kind === 'saved' && JSON.stringify(checkpoint.draft.document) !== JSON.stringify(document), [checkpoint, document, draft.status.kind]);
    const saveDraft = () => {
        if (!persistence) return;
        if (draft.status.kind === 'invalid') { setError('Replace or recover the invalid saved draft before saving a checkpoint.'); return; }
        const result = persistence.checkpoint(document, {activePageId, selectedId});
        if (result.kind !== 'saved') { setError('Could not save the draft checkpoint. Your previous checkpoint was kept.'); return; }
        setCheckpoint(persistence.loadCheckpoint()); draft.retry(); setError(''); setAnnouncement('Draft saved.');
    };
    const cancelChanges = (pendingSource = false) => {
        if (!persistence) return;
        if (draft.status.kind === 'invalid' || (!canCancel && !pendingSource) || checkpoint.kind !== 'saved' || !window.confirm('Restore the last saved draft? Changes since Save draft will be discarded.')) {return;}
        const restored = {document: checkpoint.draft.document, ...checkpoint.draft.selection};
        setCancelRevision(value => value + 1);
        rememberSelection(); history.change(restored, 'Draft restored');
        setSelection(checkpoint.draft.selection); setPreviewing(false); setInlineId(''); setAddOpen(false); setCollapsed(new Set()); setRevision(value => value + 1);
        const result = persistence.save(restored.document, checkpoint.draft.selection);
        setError(result.kind === 'saved' ? '' : 'The draft was restored, but could not be saved in this browser.');
        setAnnouncement('Returned to the last saved draft.'); onCanvasRequest?.();
    };
    const restoreOutlineFocus = () => requestFocus({ id: undefined, target: 'outline' });
    return { draft, saveDraft, cancelChanges, canCancel, hasCheckpoint: checkpoint.kind === 'saved', cancelRevision, restoreOutlineFocus, document, page, activePageId, selectPage, updatePage, changeDocument, openAdd,
        blocks, selectedId, selected, history, addOpen, setAddOpen, collapsed, announcement, revision, viewport, setViewport, preview, setMode, error, setError, inlineId,
        outlineRef, canvasRef, inspectorRef, pageRef, commit, select, travel, ordered, path, visible, toggleBranch, siblingIndex, siblingCount: siblings.length, move, moveBy, remove, duplicate, changeProperties, openText, closeText, edit, selectionKey, add, relocate, shortcut };
}
export type PageEditorState = ReturnType<typeof usePageEditor>;
