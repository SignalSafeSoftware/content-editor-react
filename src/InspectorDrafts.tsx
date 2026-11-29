import { createContext, useContext, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';

type PendingEdit = Readonly<{ valid: boolean; commit: () => void; field: HTMLElement }>;
const InspectorDrafts = createContext<Map<string, PendingEdit> | null>(null);

/** Scope staged properties to one editor, including inspectors rendered in portals. */
export function InspectorDraftProvider({ children }: Readonly<{ children: ReactNode }>) {
    const [drafts] = useState(() => new Map<string, PendingEdit>());
    return <InspectorDrafts.Provider value={drafts}>{children}</InspectorDrafts.Provider>;
}

export function useInspectorDraft<Field extends HTMLElement>(dirty: boolean, valid: boolean, commit: () => void) {
    const drafts = useContext(InspectorDrafts);
    const id = useId();
    const field = useRef<Field>(null);
    useLayoutEffect(() => {
        if (!drafts || !dirty || !field.current) return;
        drafts.set(id, { valid, commit, field: field.current });
        return () => { drafts.delete(id); };
    }, [drafts, id, dirty, valid, commit]);
    return field;
}

/** Save/review handlers must read the host's latest accepted document after this returns. */
export function useCommitInspectorDrafts() {
    const drafts = useContext(InspectorDrafts);
    return () => {
        if (!drafts?.size) return true;
        for (const edit of drafts.values()) {
            if (!edit.valid) { edit.field.focus(); return false; }
        }
        for (const id of [...drafts.keys()]) {
            const edit = drafts.get(id);
            if (!edit) continue;
            flushSync(edit.commit);
            // A host can reject a locally valid property or defer acceptance.
            if (drafts.has(id)) { edit.field.focus(); return false; }
        }
        return true;
    };
}
