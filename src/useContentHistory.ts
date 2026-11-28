import { useCallback, useRef, useState } from 'react';

const HISTORY_LIMIT = 100;
const TEXT_GROUP_MS = 600;
type Entry<Value> = Readonly<{ value: Value; label: string; group: string }>;
export type ContentHistoryState<Value> = Readonly<{ past: readonly Entry<Value>[]; present: Entry<Value>; future: readonly Entry<Value>[] }>;

/** Host snapshots stay authoritative; adjacent typing groups never cross component/field boundaries. */
export function useContentHistory<Value>(initial: Value, equals: (left: Value, right: Value) => boolean = Object.is, saved?: ContentHistoryState<Value>) {
    const [history, setHistory] = useState<ContentHistoryState<Value>>(saved ?? {
        past: [], present: { value: initial, label: '', group: '' }, future: [],
    });
    const lastEdit = useRef(0);
    const change = useCallback((value: Value, label = 'Text edited', group = label) => {
        const now = Date.now();
        const merge = label.endsWith('edited') && now - lastEdit.current < TEXT_GROUP_MS;
        lastEdit.current = label.endsWith('edited') ? now : 0;
        setHistory(current => equals(value, current.present.value) ? current : {
            past: merge && current.present.label === label && current.present.group === group ? current.past : [...current.past, current.present].slice(-HISTORY_LIMIT),
            present: { value, label, group }, future: [],
        });
    }, [equals]);
    const replace = useCallback((value: Value) => {
        lastEdit.current = 0;
        setHistory(current => ({ ...current, present: { ...current.present, value } }));
    }, []);
    const reset = useCallback((value: Value) => {
        lastEdit.current = 0;
        setHistory({ past: [], present: { value, label: '', group: '' }, future: [] });
    }, []);
    const undo = useCallback(() => {
        lastEdit.current = 0;
        setHistory(current => {
            const previous = current.past.at(-1);
            return previous ? { past: current.past.slice(0, -1), present: previous, future: [current.present, ...current.future] } : current;
        });
    }, []);
    const redo = useCallback(() => {
        lastEdit.current = 0;
        setHistory(current => {
            const next = current.future[0];
            return next ? { past: [...current.past, current.present], present: next, future: current.future.slice(1) } : current;
        });
    }, []);
    return { state: history, value: history.present.value, label: history.present.label, change, replace, reset, undo, redo, canUndo: history.past.length > 0, canRedo: history.future.length > 0 };
}
