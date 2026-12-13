import { createContext, useContext, type ReactNode } from 'react';
import type { ContentBlock } from '../document/contentModel';

export type ContentAction = Pick<Extract<ContentBlock, { type: 'Button' }>['props'], 'action' | 'targetId' | 'targetKey'>;
export type ContentRuntime = Readonly<{
    authoring: boolean;
    playbackActive: boolean;
    scopeId: string;
    revision?: string | number;
    blockOrder: readonly string[];
    state: Readonly<Record<string, Readonly<{ open?: boolean; selected?: string }>>>;
    update: (id: string, patch: Readonly<{ open?: boolean; selected?: string }>) => void;
    execute: (action: ContentAction) => void;
    canExecute?: (action: ContentAction) => boolean;
}>;
const Runtime = createContext<ContentRuntime>({
    authoring: false, playbackActive: false, scopeId: 'content', blockOrder: [], state: {},
    update: () => undefined, execute: () => undefined,
});

/** Hosts implement navigation and session state; Bootstrap rendering stays portable. */
export function ContentRuntimeProvider({value, children}: Readonly<{value: ContentRuntime; children: ReactNode}>) {
    return <Runtime.Provider value={value}>{children}</Runtime.Provider>;
}
export function useContentRuntime(): ContentRuntime {
    return useContext(Runtime);
}
