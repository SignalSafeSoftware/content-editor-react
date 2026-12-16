import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ContentDocument } from './contentDocument';
import type { PageEditorDraftLoad as DraftLoad, PageEditorDraftSave as DraftSave, PageEditorSelection as DraftSelection, PageEditorPersistence } from './pageEditorPersistence';
const DRAFT_SAVE_DELAY_MS = 250;

type DraftStatus = DraftSave | { kind: 'saving' } | { kind: 'invalid'; raw: string };
export function useContentDraft(document: ContentDocument, selection: DraftSelection, loaded: DraftLoad, persistence?: PageEditorPersistence) {
    const current = useRef({ document, selection });
    const lastSaved = useRef(loaded.kind === 'saved' ? JSON.stringify(loaded.draft.document) : '');
    const blocked = useRef(loaded.kind === 'invalid');
    const mounted = useRef(true);
    const timer = useRef<ReturnType<typeof setTimeout>>();
    const [status, setStatus] = useState<DraftStatus>(initialDraftStatus(loaded));
    useLayoutEffect(() => { current.current = { document, selection }; }, [document, selection]);
    const flush = useCallback(() => {
        if (blocked.current || !persistence) return;
        const result = persistence.save(current.current.document, current.current.selection);
        if (result.kind === 'saved') lastSaved.current = JSON.stringify(current.current.document);
        if (mounted.current) setStatus(result);
    }, [persistence]);
    useEffect(() => {
        if (blocked.current || !persistence) return;
        if (JSON.stringify(document) !== lastSaved.current) setStatus({ kind: 'saving' });
        timer.current = setTimeout(flush, DRAFT_SAVE_DELAY_MS);
        return () => clearTimeout(timer.current);
    }, [document, selection, flush, persistence]);
    useEffect(() => {
        if (!persistence) return;
        mounted.current = true;
        const leave = () => { clearTimeout(timer.current); flush(); };
        window.addEventListener('pagehide', leave);
        const hide = () => { if (window.document.visibilityState === 'hidden') leave(); };
        window.document.addEventListener('visibilitychange', hide);
        return () => {
            mounted.current = false; leave();
            window.removeEventListener('pagehide', leave);
            window.document.removeEventListener('visibilitychange', hide);
        };
    }, [flush, persistence]);
    const allowReplacement = () => { blocked.current = false; setStatus({ kind: 'saving' }); };
    const replaceSavedDraft = () => { blocked.current = false; flush(); };
    return { status, retry: flush, allowReplacement, replaceSavedDraft };
}

function initialDraftStatus(loaded: DraftLoad): DraftStatus {
    if (loaded.kind === 'saved') return {kind: 'saved', savedAt: loaded.draft.savedAt};
    return loaded.kind === 'empty' ? {kind: 'saving'} : loaded;
}
