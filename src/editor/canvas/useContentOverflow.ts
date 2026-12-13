import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';

/** Measure authored leaf content, not the intentionally scrollable viewport or device shell. */
export function useContentOverflow(
    canvas: RefObject<HTMLElement | null>,
    blocks: readonly { type: string; props: { id: string } }[],
    enabled: boolean,
    width: string,
    onChange?: (ids: string[]) => void
) {
    const callback = useRef(onChange);
    useLayoutEffect(() => { callback.current = onChange; }, [onChange]);
    useEffect(() => {
        const element = canvas.current;
        if (!enabled || !element) {
            callback.current?.([]);
            return;
        }
        let frame = 0;
        const measure = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const ids = blocks
                    .filter((block) => !['Row', 'Column'].includes(block.type))
                    .flatMap((block) => blockOverflows(element, block.props.id) ? [block.props.id] : []);
                callback.current?.(ids);
            });
        };
        const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
        resize?.observe(element);
        const observer = new MutationObserver(measure);
        observer.observe(element, {
            subtree: true,
            childList: true,
            characterData: true,
            attributes: true,
            attributeFilter: ['style', 'class', 'hidden'],
        });
        element.addEventListener('load', measure, true);
        measure();
        return () => {
            cancelAnimationFrame(frame);
            resize?.disconnect();
            observer.disconnect();
            element.removeEventListener('load', measure, true);
        };
    }, [canvas, blocks, enabled, width]);
}

function blockOverflows(element: HTMLElement, id: string): boolean {
    const node = Array.from(element.querySelectorAll<HTMLElement>('[data-block-id]'))
        .find((item) => item.dataset.blockId === id);
    if (!node || node.querySelector('.content-inline-editor')) return false;
    const children = Array.from(node.children)
        .filter((item) => !item.hasAttribute('data-slide-canvas-tools'));
    return children.some((item) =>
        item.clientWidth > 0 &&
        item.scrollWidth > Math.min(item.clientWidth, node.clientWidth) + 2
    );
}
