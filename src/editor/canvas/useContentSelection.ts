import { useState } from 'react';

/** Selection and branch expansion belong to content composition; hosts choose when to reset. */
export function useContentSelection(resetKey: string | number) {
    const [selectedId, setSelectedId] = useState('');
    const [inlineId, setInlineId] = useState('');
    const [collapsedBlocks, setCollapsedBlocks] = useState<ReadonlySet<string>>(new Set());
    const [previousKey, setPreviousKey] = useState(resetKey);
    if (!Object.is(previousKey, resetKey)) {
        setPreviousKey(resetKey);
        setSelectedId('');
        setInlineId('');
    }
    const toggleBranch = (id: string) => {
        setCollapsedBlocks((previous) => {
            const next = new Set(previous);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };
    const revealAncestors = (ids: readonly string[]) => setCollapsedBlocks(previous => new Set([...previous].filter(id => !ids.includes(id))));
    return { revealAncestors, selectedId, setSelectedId, inlineId, setInlineId, collapsedBlocks, toggleBranch };
}
