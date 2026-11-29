/** Publish imperative resource availability through React's external-store protocol. */
export function createExternalSnapshot<Value>(initial: Value) {
    let snapshot = initial;
    const listeners = new Set<() => void>();
    return {
        getSnapshot: () => snapshot,
        subscribe(listener: () => void) {
            listeners.add(listener);
            return () => { listeners.delete(listener); };
        },
        set(next: Value) {
            if (Object.is(snapshot, next)) return;
            snapshot = next;
            for (const listener of listeners) listener();
        },
    };
}
