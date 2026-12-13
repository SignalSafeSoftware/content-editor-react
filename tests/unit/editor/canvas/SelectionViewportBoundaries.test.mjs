import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useCanvasSelectionScroll } from "../../../../src/editor/canvas/useCanvasSelectionScroll";

const hosts = [];
const initialResizeObserver = globalThis.ResizeObserver;
beforeEach(() => vi.stubGlobal('ResizeObserver', initialResizeObserver));
afterEach(() => { cleanup(); for (const host of hosts.splice(0)) host.remove(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
function animationFrames() {
    const frames = new Map();
    let id = 0;
    const cancel = vi.fn(frame => frames.delete(frame));
    vi.stubGlobal('requestAnimationFrame', callback => { frames.set(++id, callback); return id; });
    vi.stubGlobal('cancelAnimationFrame', cancel);
    return { cancel, flush: () => act(() => { const current = [...frames.values()]; frames.clear(); current.forEach(callback => callback(0)); }) };
}

it('coalesces pending reveals and tolerates missing and unmounted canvas refs', () => {
    const frames = animationFrames();
    const hook = renderHook(() => useCanvasSelectionScroll({ current: null }, 'missing'));
    act(() => { hook.result.current('one'); hook.result.current('two'); });
    expect(frames.cancel).toHaveBeenCalled();
    frames.flush();
    act(() => hook.result.current('pending'));
    hook.unmount();
    expect(frames.cancel).toHaveBeenCalledTimes(3);
});

it.each([
    { name: 'above', rect: [10, -20, 20, 10], top: -20, left: 0 },
    { name: 'below', rect: [10, 110, 20, 20], top: 30, left: 0 },
    { name: 'left', rect: [-20, 10, 10, 20], top: 0, left: -20 },
    { name: 'right', rect: [120, 10, 10, 20], top: 0, left: 30 },
    { name: 'oversized', rect: [-10, -10, 130, 130], top: 0, left: 0 },
    { name: 'visible leading edge', rect: [10, 10, 150, 20], top: 0, left: 0 },
])('reveals $name selections independently in canvas and outline scrollports', ({ rect, top, left }) => {
    const frames = animationFrames();
    const shell = globalThis.document.createElement('section'); shell.className = 'content-editor-shell';
    const canvasScroll = globalThis.document.createElement('div'); canvasScroll.className = 'editor-canvas-scroll';
    const canvas = globalThis.document.createElement('div');
    const target = globalThis.document.createElement('div'); target.dataset.blockId = 'target'; canvas.append(target); canvasScroll.append(canvas);
    const outline = globalThis.document.createElement('div'); outline.className = 'editor-panel-content';
    const row = globalThis.document.createElement('div'); row.dataset.outlineBlock = 'target'; outline.append(row);
    shell.append(canvasScroll, outline); globalThis.document.body.append(shell); hosts.push(shell);
    for (const scroller of [canvasScroll, outline]) {
        scroller.scrollTop = 50; scroller.scrollLeft = 50;
        vi.spyOn(scroller, 'getBoundingClientRect').mockReturnValue(new globalThis.DOMRect(0, 0, 100, 100));
    }
    for (const element of [target, row]) vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(new globalThis.DOMRect(...rect));
    const hook = renderHook(() => useCanvasSelectionScroll({ current: canvas }, 'target'));
    frames.flush();
    for (const scroller of [canvasScroll, outline]) {
        expect(scroller.scrollTop).toBe(50 + top);
        expect(scroller.scrollLeft).toBe(50 + left);
    }
    hook.unmount();
});
