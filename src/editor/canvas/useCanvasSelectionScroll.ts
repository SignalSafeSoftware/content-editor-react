import { useCallback, useEffect, useRef, type RefObject } from 'react';

const CANVAS_SCROLLPORT_SELECTOR = '.editor-canvas-scroll, .preview-scroll, .lesson-canvas-scroll';

/** Reveal selection inside the canvas scroller without moving focus or the document. */
export function useCanvasSelectionScroll(canvas: RefObject<HTMLElement | null>, selectedId: string) {
    const frame = useRef<number | undefined>(undefined);
    const reveal = useCallback((id: string) => {
        if (frame.current !== undefined) cancelAnimationFrame(frame.current);
        frame.current = requestAnimationFrame(() => {
            frame.current = undefined;
            const root = canvas.current;
            const target = Array.from(root?.querySelectorAll<HTMLElement>('[data-block-id]') ?? [])
                .find(element => element.dataset.blockId === id);
            const scroller = root?.closest<HTMLElement>(CANVAS_SCROLLPORT_SELECTOR);
            if (target && scroller) revealInViewport(target, scroller);
            const row = Array.from(root?.closest('.content-editor-shell')?.querySelectorAll<HTMLElement>('[data-outline-block]') ?? [])
                .find(element => element.dataset.outlineBlock === id);
            const panel = row?.closest<HTMLElement>('.editor-panel-content');
            if (row && panel) revealInViewport(row, panel);
        });
    }, [canvas]);
    useEffect(() => {
        reveal(selectedId);
        const stopObserving = observeCanvasResize(canvas, () => reveal(selectedId));
        return () => {
            stopObserving();
            if (frame.current !== undefined) cancelAnimationFrame(frame.current);
        };
    }, [canvas, selectedId, reveal]);
    return reveal;
}

function observeCanvasResize(canvas: RefObject<HTMLElement | null>, reveal: () => void): () => void {
    const scroller = canvas.current?.closest<HTMLElement>(CANVAS_SCROLLPORT_SELECTOR);
    const observer = new ResizeObserver(reveal);
    if (scroller) observer.observe(scroller);
    return () => observer.disconnect();
}

function revealInViewport(target: HTMLElement, scroller: HTMLElement) {
    const bounds = target.getBoundingClientRect(), viewport = scroller.getBoundingClientRect();
    const top = viewport.top + scroller.clientTop;
    const left = viewport.left + scroller.clientLeft;
    const bottom = top + (scroller.clientHeight || viewport.height);
    const right = left + (scroller.clientWidth || viewport.width);
    if (!(bounds.top < top && bounds.bottom > bottom)) {
        if (bounds.top < top) scroller.scrollTop += bounds.top - top;
        else if (bounds.bottom > bottom) scroller.scrollTop += bounds.bottom - bottom;
    }
    // A wide selected container must not move its already-visible leading edge offscreen.
    const leadingEdgeVisible = bounds.left >= left && bounds.left < right;
    const spansViewport = bounds.left < left && bounds.right > right;
    if (spansViewport || (bounds.width >= right - left && leadingEdgeVisible)) return;
    if (bounds.left < left) scroller.scrollLeft += bounds.left - left;
    else if (bounds.right > right) scroller.scrollLeft += bounds.right - right;
}
