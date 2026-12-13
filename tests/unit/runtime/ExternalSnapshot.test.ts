import { expect, it, vi } from 'vitest';
import { createExternalSnapshot } from "../../../src/internal/externalSnapshot";

it('publishes an external resource before notifying its subscribers and supports cleanup', () => {
    const store = createExternalSnapshot<HTMLElement | null>(null);
    const first = vi.fn(() => expect(store.getSnapshot()).toBe(resource));
    const second = vi.fn();
    const resource = document.createElement('div');
    const stopFirst = store.subscribe(first);
    const stopSecond = store.subscribe(second);
    expect(store.getSnapshot()).toBeNull();
    store.set(resource);
    expect(first).toHaveBeenCalledOnce();
    expect(second).toHaveBeenCalledOnce();
    store.set(resource);
    expect(first).toHaveBeenCalledOnce();
    stopFirst();
    stopSecond();
    store.set(null);
    expect(store.getSnapshot()).toBeNull();
    expect(first).toHaveBeenCalledOnce();
    expect(second).toHaveBeenCalledOnce();
});
