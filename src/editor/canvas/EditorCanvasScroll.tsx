import { useId, useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { EditorStatusBar } from '../chrome/EditorStatusBar';

type Axis = 'horizontal' | 'vertical';
type Geometry = Readonly<{ viewport: number; maximum: number; nativeScrollbar: boolean }>;
const SCROLL_STEP = 40;

/** Keep canvas origins stable and expose a persistent bar on overlay-scrollbar systems. */
export function EditorCanvasScroll({ viewport, status, children, className = '', onScroll, id, ...props }: HTMLAttributes<HTMLDivElement> & { viewport: string; status?: ReactNode }) {
    const generatedId = useId();
    const controls = id ?? generatedId;
    const scroll = useRef<HTMLDivElement>(null);
    const [geometry, setGeometry] = useState<Geometry>({ viewport: 0, maximum: 0, nativeScrollbar: false });
    const [verticalGeometry, setVerticalGeometry] = useState<Geometry>({ viewport: 0, maximum: 0, nativeScrollbar: false });
    const [position, setPosition] = useState(0);
    const [verticalPosition, setVerticalPosition] = useState(0);
    const [previousViewport, setPreviousViewport] = useState(viewport);
    if (previousViewport !== viewport) { setPreviousViewport(viewport); setPosition(0); }
    const customScrollbar = geometry.maximum > 0 && !geometry.nativeScrollbar;
    const customVerticalScrollbar = verticalGeometry.maximum > 0 && !verticalGeometry.nativeScrollbar;
    // React attaches the unconditional scroll div before either layout setup runs.
    useLayoutEffect(() => {
        const node = scroll.current as HTMLDivElement;
        node.scrollLeft = 0;
    }, [viewport]);
    useLayoutEffect(() => {
        const node = scroll.current as HTMLDivElement;
        let width = node.clientWidth;
        const measure = () => {
            if (node.clientWidth !== width) {
                width = node.clientWidth;
                node.scrollLeft = 0;
                setPosition(0);
            }
            const next = { viewport: node.clientWidth, maximum: Math.max(0, node.scrollWidth - node.clientWidth), nativeScrollbar: node.offsetHeight - node.clientHeight > 1 };
            const vertical = { viewport: node.clientHeight, maximum: Math.max(0, node.scrollHeight - node.clientHeight), nativeScrollbar: node.offsetWidth - node.clientWidth > 1 };
            setVerticalGeometry(previous => previous.viewport === vertical.viewport && previous.maximum === vertical.maximum && previous.nativeScrollbar === vertical.nativeScrollbar ? previous : vertical);
            setGeometry(previous => previous.viewport === next.viewport && previous.maximum === next.maximum && previous.nativeScrollbar === next.nativeScrollbar ? previous : next);
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(node);
        if (node.firstElementChild) observer.observe(node.firstElementChild);
        // Authored tables, code and disclosures can change overflow without resizing the canvas box.
        const mutations = new MutationObserver(measure);
        mutations.observe(node, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'style'] });
        return () => { observer.disconnect(); mutations.disconnect(); };
    }, []);
    const changePosition = (next: number) => {
        const node = scroll.current;
        if (!node) return;
        node.scrollLeft = Math.max(0, Math.min(geometry.maximum, next));
        setPosition(node.scrollLeft);
    };
    const changeVerticalPosition = (next: number) => {
        const node = scroll.current;
        if (!node) return;
        node.scrollTop = Math.max(0, Math.min(verticalGeometry.maximum, next));
        setVerticalPosition(node.scrollTop);
    };
    return <div className="editor-canvas-viewport">
        <div {...props} id={controls} ref={scroll} tabIndex={props.tabIndex ?? 0}
            onScroll={event => { setPosition(event.currentTarget.scrollLeft); setVerticalPosition(event.currentTarget.scrollTop); onScroll?.(event); }}
            className={`editor-canvas-scroll ${className}`} data-horizontal-overflow={geometry.maximum > 0} data-custom-scrollbar={customScrollbar} data-custom-vertical-scrollbar={customVerticalScrollbar}>{children}</div>
        {customScrollbar && <CanvasScrollbar axis="horizontal" controls={controls} geometry={geometry} position={position} onChange={changePosition} />}
        {customVerticalScrollbar && <CanvasScrollbar axis="vertical" controls={controls} geometry={verticalGeometry} position={verticalPosition} onChange={changeVerticalPosition} />}
        <EditorStatusBar>{status}</EditorStatusBar>
    </div>;
}

function CanvasScrollbar({ axis, controls, geometry, position, onChange }: Readonly<{
    axis: Axis; controls: string; geometry: Geometry; position: number; onChange: (position: number) => void;
}>) {
    const thumb = useRef<HTMLDivElement>(null);
    const drag = useRef<{ start: number; position: number; travel: number } | null>(null);
    const horizontal = axis === 'horizontal';
    const fraction = Math.max(0.05, geometry.viewport / (geometry.maximum + geometry.viewport));
    return <div role="scrollbar" aria-label={`Canvas ${axis} scroll`} aria-controls={controls} aria-orientation={axis}
        aria-valuemin={0} aria-valuemax={Math.round(geometry.maximum)} aria-valuenow={Math.round(position)} tabIndex={0}
        className={`editor-canvas-${axis}-scrollbar`}
        onKeyDown={event => {
            const next = scrollbarKeyPosition(event.key, horizontal, geometry, position);
            if (next !== undefined) { event.preventDefault(); onChange(next); }
        }}
        onPointerDown={event => {
            event.preventDefault();
            event.currentTarget.focus({ preventScroll: true });
            const track = event.currentTarget.getBoundingClientRect();
            const handle = thumb.current?.getBoundingClientRect();
            if (!handle) return;
            if (event.target !== thumb.current) {
                const pointer = horizontal ? event.clientX : event.clientY;
                const origin = horizontal ? handle.left : handle.top;
                onChange(position + (pointer < origin ? -geometry.viewport : geometry.viewport));
                return;
            }
            drag.current = { start: horizontal ? event.clientX : event.clientY, position, travel: horizontal ? track.width - handle.width : track.height - handle.height };
            event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={event => {
            const initial = drag.current;
            if (initial && initial.travel > 0) onChange(initial.position + ((horizontal ? event.clientX : event.clientY) - initial.start) * geometry.maximum / initial.travel);
        }}
        onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
        <div ref={thumb} className={`editor-canvas-${axis}-thumb`} style={{ [horizontal ? 'width' : 'height']: `${fraction * 100}%`, [horizontal ? 'left' : 'top']: `${position / geometry.maximum * (1 - fraction) * 100}%` }} />
    </div>;
}

function scrollbarKeyPosition(key: string, horizontal: boolean, geometry: Geometry, position: number): number | undefined {
    switch (key) {
        case 'Home': return 0;
        case 'End': return geometry.maximum;
        case horizontal ? 'ArrowLeft' : 'ArrowUp': return position - SCROLL_STEP;
        case horizontal ? 'ArrowRight' : 'ArrowDown': return position + SCROLL_STEP;
        case 'PageUp': return position - geometry.viewport;
        case 'PageDown': return position + geometry.viewport;
        default: return undefined;
    }
}
