import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useContentOverflow } from "../../../../src/editor/canvas/useContentOverflow";
afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});
it('owns measurement resources even when its optional notification callback is omitted', () => {
    const element = document.createElement('div');
    element.innerHTML = '<div data-block-id="text"><p>Text</p></div>';
    const add = vi.spyOn(element, 'addEventListener'),
        remove = vi.spyOn(element, 'removeEventListener'),
        disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');
    const frames = new Map<number, FrameRequestCallback>();
    let identity = 0;
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
        const id = ++identity;
        frames.set(id, callback);
        return id;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
    vi.stubGlobal('ResizeObserver', undefined);
    const blocks = [{ type: 'Text', props: { id: 'text' } }],
        canvas = { current: element };
    const view = renderHook(() => useContentOverflow(canvas, blocks, true, 'full'));
    expect(add).toHaveBeenCalledWith('load', expect.any(Function), true);
    act(() => {
        for (const [id, callback] of frames) {
            frames.delete(id);
            callback(0);
        }
    });
    expect(frames.size).toBe(0);
    element.dispatchEvent(new Event('load'));
    expect(frames.size).toBe(1);
    view.unmount();
    expect(frames.size).toBe(0);
    expect(disconnect).toHaveBeenCalledOnce();
    expect(remove).toHaveBeenCalledWith('load', expect.any(Function), true);
});
it('ignores missing and inline-editing blocks, tools, hidden leaves and structural containers', () => {
    vi.stubGlobal('ResizeObserver', class { observe = vi.fn(); disconnect = vi.fn(); });
    const element = document.createElement('div');
    element.innerHTML = '<div data-block-id="text"><p id="overflow">Text</p><span data-slide-canvas-tools></span><span></span></div><div data-block-id="inline"><div class="content-inline-editor"></div></div>';
    const node = element.querySelector<HTMLElement>('[data-block-id="text"]');
    const leaf = element.querySelector<HTMLElement>('#overflow');
    if (!node || !leaf) throw new Error('Missing geometry fixture');
    vi.spyOn(node, 'clientWidth', 'get').mockReturnValue(100);
    vi.spyOn(leaf, 'clientWidth', 'get').mockReturnValue(100);
    vi.spyOn(leaf, 'scrollWidth', 'get').mockReturnValue(120);
    const change = vi.fn();
    let frame: FrameRequestCallback = () => {};
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { frame = callback; return 1; });
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    const canvas = { current: element as HTMLElement | null };
    const blocks = ['Row', 'Column', 'text', 'inline', 'missing'].map(type => ({ type, props: { id: type } }));
    let enabled = true;
    const view = renderHook(() => useContentOverflow(canvas, blocks, enabled, 'full', change));
    act(() => frame(0));expect(change).toHaveBeenLastCalledWith(['text']);
    enabled = false;view.rerender();expect(change).toHaveBeenLastCalledWith([]);
    canvas.current = null;enabled = true;view.rerender();expect(change).toHaveBeenLastCalledWith([]);
});
