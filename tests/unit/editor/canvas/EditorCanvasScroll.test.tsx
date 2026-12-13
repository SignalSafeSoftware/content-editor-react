import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { EditorCanvasScroll } from "../../../../src/editor/canvas/EditorCanvasScroll";
import { useCanvasSelectionScroll } from "../../../../src/editor/canvas/useCanvasSelectionScroll";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });
it('resets horizontal scrolling on width changes without losing vertical position', () => {
    const view = render(<EditorCanvasScroll viewport="1400" aria-label="Canvas"><div /></EditorCanvasScroll>);
    const scroll = screen.getByLabelText('Canvas');
    scroll.scrollLeft = 320; scroll.scrollTop = 180;
    view.rerender(<EditorCanvasScroll viewport="768" aria-label="Canvas"><div /></EditorCanvasScroll>);
    expect(scroll.scrollLeft).toBe(0);
    expect(scroll.scrollTop).toBe(180);
});

it('keeps oversized selected content left-aligned while revealing narrower offscreen content', async () => {
    const measure = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
        if (this.dataset.blockId === 'wide') return new DOMRect(16, 0, 1000, 100);
        if (this.dataset.blockId === 'right') return new DOMRect(700, 0, 100, 100);
        return new DOMRect(0, 0, 600, 300);
    });
    function Host({ selected }: { selected: string }) {
        const canvas = useRef<HTMLDivElement>(null);
        useCanvasSelectionScroll(canvas, selected);
        return <EditorCanvasScroll viewport="1000" aria-label="Canvas"><div ref={canvas}><div data-block-id="wide" /><div data-block-id="right" /></div></EditorCanvasScroll>;
    }
    const view = render(<Host selected="wide" />);
    const scroll = screen.getByLabelText('Canvas');
    await waitFor(() => expect(measure).toHaveBeenCalled());
    expect(scroll.scrollLeft).toBe(0);
    view.rerender(<Host selected="right" />);
    await waitFor(() => expect(scroll.scrollLeft).toBe(200));
});

it('offers a persistent keyboard scrollbar when native scrollbars overlay the canvas', () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(600);
    vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(1400);
    render(<EditorCanvasScroll viewport="1400" aria-label="Canvas"><div /></EditorCanvasScroll>);
    const scroll = screen.getByLabelText('Canvas');
    const bar = screen.getByRole('scrollbar', { name: 'Canvas horizontal scroll' });
    expect(bar).toHaveAttribute('aria-controls', scroll.id);
    expect(bar).toHaveAttribute('aria-valuemax', '800');
    scroll.scrollLeft=125; fireEvent.scroll(scroll); expect(bar).toHaveAttribute('aria-valuenow','125');
    fireEvent.keyDown(bar, { key: 'End' });
    expect(scroll.scrollLeft).toBe(800);
    fireEvent.keyDown(bar, { key: 'Home' });
    expect(scroll.scrollLeft).toBe(0);
    fireEvent.keyDown(bar, { key: 'ArrowRight' });
    expect(scroll.scrollLeft).toBe(40);
    fireEvent.keyDown(bar, { key: 'PageDown' });
    expect(scroll.scrollLeft).toBe(640);
    fireEvent.keyDown(bar, {key:'ArrowLeft'}); expect(scroll.scrollLeft).toBe(600);
    fireEvent.keyDown(bar, {key:'PageUp'}); expect(scroll.scrollLeft).toBe(0);
    fireEvent.keyDown(bar, {key:'Escape'}); expect(scroll.scrollLeft).toBe(0);
});

it('keeps the visible native scrollbar instead of duplicating it', () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(600);
    vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(1400);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(400);
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(386);
    render(<EditorCanvasScroll viewport="1400" aria-label="Canvas"><div /></EditorCanvasScroll>);
    expect(screen.getByLabelText('Canvas')).toHaveAttribute('data-horizontal-overflow', 'true');
    expect(screen.queryByRole('scrollbar')).not.toBeInTheDocument();
});

it('updates the visible scrollbar when authored children overflow a fixed canvas box', async () => {
    let contentWidth = 600;
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(600);
    vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(() => contentWidth);
    const view = render(<EditorCanvasScroll viewport="fluid" aria-label="Canvas"><div className="normal-table" /></EditorCanvasScroll>);
    expect(screen.queryByRole('scrollbar')).not.toBeInTheDocument();
    contentWidth = 1400;
    view.rerender(<EditorCanvasScroll viewport="fluid" aria-label="Canvas"><div className="wide-table" /></EditorCanvasScroll>);
    await waitFor(() => expect(screen.getByRole('scrollbar')).toHaveAttribute('aria-valuemax', '800'));
});

it('places a composed canvas status in the page footer outside all editing columns', async () => {
    const { EditorSidebarLayout } = await import("../../../../src/editor/chrome/EditorSidebarLayout");
    render(<section className="content-editor-shell"><EditorSidebarLayout className="content-editor-columns">
        <aside aria-label="Elements" />
        <EditorCanvasScroll viewport="1400" aria-label="Canvas" status={<nav aria-label="Selection"><button type="button">Selected element</button></nav>}><div>Canvas content</div></EditorCanvasScroll>
        <aside aria-label="Properties" />
    </EditorSidebarLayout></section>);
    const selection = screen.getByRole('navigation', {name: 'Selection'});
    expect(selection.closest('footer')).toHaveClass('editor-page-statusbar');
    expect(selection.closest('.content-editor-columns')).toBeNull();
    expect(selection.closest('.editor-canvas-viewport')).toBeNull();
    const button = screen.getByRole('button', {name:'Selected element'});
    button.focus(); expect(button).toHaveFocus();
});

it('supports track paging and captured thumb dragging without moving the vertical viewport', () => {
    vi.spyOn(HTMLElement.prototype,'clientWidth','get').mockReturnValue(600);
    vi.spyOn(HTMLElement.prototype,'scrollWidth','get').mockReturnValue(1400);
    render(<EditorCanvasScroll viewport="1400" aria-label="Canvas"><div /></EditorCanvasScroll>);
    const scroll=screen.getByLabelText('Canvas'),bar=screen.getByRole('scrollbar');
    const thumb=bar.firstElementChild;
    if(!thumb) throw new Error('Missing scroll thumb');
    vi.spyOn(bar,'getBoundingClientRect').mockReturnValue(new DOMRect(0,0,600,14));
    vi.spyOn(thumb,'getBoundingClientRect').mockReturnValue(new DOMRect(0,0,250,14));
    Object.defineProperty(bar,'setPointerCapture',{value:vi.fn()});
    const pointer=(node:Element,type:string,x:number)=>{
        const event=new MouseEvent(type,{bubbles:true,cancelable:true,clientX:x});
        Object.defineProperty(event,'pointerId',{value:1});fireEvent(node,event);
    };
    scroll.scrollTop=180;
    pointer(bar,'pointerdown',500);expect(scroll.scrollLeft).toBe(600);
    pointer(bar,'pointerdown',-1);expect(scroll.scrollLeft).toBe(0);
    pointer(thumb,'pointerdown',0);pointer(bar,'pointermove',175);expect(scroll.scrollLeft).toBe(400);
    pointer(bar,'pointerup',175);pointer(bar,'pointermove',350);expect(scroll.scrollLeft).toBe(400);
    pointer(thumb,'pointerdown',0);pointer(bar,'pointercancel',0);expect(scroll.scrollTop).toBe(180);
});

it('bounds the status bar to its host columns and resizes the available workspace', async () => {
    const { EditorSidebarLayout } = await import("../../../../src/editor/chrome/EditorSidebarLayout");
    let left = 280;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function(this: HTMLElement) {
        return this.tagName === 'FOOTER' ? new DOMRect(left, 868, 700, 32) : new DOMRect(left, 200, 700, 300);
    });
    render(<section className="content-editor-shell"><EditorSidebarLayout className="content-editor-columns"><p>Editor</p></EditorSidebarLayout></section>);
    const columns = document.querySelector<HTMLElement>('.content-editor-columns');
    const footer = document.querySelector<HTMLElement>('.editor-page-statusbar');
    expect(footer?.style.insetInlineStart).toBe('calc(280px - var(--editor-status-inset, 0px))');
    expect(columns?.style.getPropertyValue('--editor-available-height')).toBe(`${window.innerHeight - 232}px`);
    left = 70;
    act(() => { window.dispatchEvent(new Event('resize')); });
    expect(footer?.style.insetInlineStart).toBe('calc(70px - var(--editor-status-inset, 0px))');
});

it('keeps vertical scrolling visible and keyboard accessible on overlay-scrollbar systems', () => {
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(300);
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(1200);
    render(<EditorCanvasScroll viewport="fluid" aria-label="Canvas"><div /></EditorCanvasScroll>);
    const scroll = screen.getByLabelText('Canvas');
    const bar = screen.getByRole('scrollbar', {name: 'Canvas vertical scroll'});
    expect(bar).toHaveAttribute('aria-controls', scroll.id);
    expect(bar).toHaveAttribute('aria-orientation', 'vertical');
    scroll.scrollLeft = 125;
    fireEvent.keyDown(bar, {key: 'ArrowDown'});
    expect(scroll.scrollTop).toBe(40);
    fireEvent.keyDown(bar, {key: 'PageDown'});
    expect(scroll.scrollTop).toBe(340);
    fireEvent.keyDown(bar, {key: 'End'});
    expect(scroll.scrollTop).toBe(900);
    expect(scroll.scrollLeft).toBe(125);
    scroll.scrollTop = 200;
    fireEvent.scroll(scroll);
    expect(bar).toHaveAttribute('aria-valuenow', '200');
    fireEvent.keyDown(bar, {key: 'Home'});
    expect(scroll.scrollTop).toBe(0);
});

it('retains a visible native vertical scrollbar without adding a duplicate', () => {
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(300);
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(1200);
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(614);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(600);
    render(<EditorCanvasScroll viewport="fluid" aria-label="Canvas"><div /></EditorCanvasScroll>);
    expect(screen.queryByRole('scrollbar', {name: 'Canvas vertical scroll'})).not.toBeInTheDocument();
});

it('reveals an offscreen outline row inside the fixed-header panel body', async () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
        return this.dataset.outlineBlock === 'selected'
            ? new DOMRect(0, 700, 100, 100)
            : new DOMRect(0, 0, 600, 300);
    });
    function Host() {
        const canvas = useRef<HTMLDivElement>(null);
        useCanvasSelectionScroll(canvas, 'selected');
        return <section className="content-editor-shell">
            <aside><header>Nodes</header><div className="editor-panel-content" data-testid="panel-body">
                <div className="editor-tree-list" data-testid="outline-list"><button data-outline-block="selected">Selected row</button></div>
            </div></aside>
            <EditorCanvasScroll viewport="600"><div ref={canvas}><div data-block-id="selected" /></div></EditorCanvasScroll>
        </section>;
    }
    render(<Host />);
    await waitFor(() => expect(screen.getByTestId('panel-body').scrollTop).toBe(500));
    expect(screen.getByTestId('outline-list').scrollTop).toBe(0);
});

it('keeps the selected block visible when its toolbar reduces the canvas viewport after selection', async () => {
    const originalObserver = ResizeObserver;
    const callbacks: Array<() => void> = [];
    const disconnect = vi.fn();
    vi.stubGlobal('ResizeObserver', class {
        constructor(callback: () => void) { callbacks.push(callback); }
        observe = vi.fn();
        disconnect = disconnect;
    });
    let viewportHeight = 300;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function(this: HTMLElement) {
        if (this.dataset.blockId === 'selected')
            return new DOMRect(0, 280 - (this.parentElement?.parentElement?.scrollTop ?? 0), 100, 20);
        return new DOMRect(0, 0, 600, viewportHeight);
    });
    function Host() {
        const canvas = useRef<HTMLDivElement>(null);
        useCanvasSelectionScroll(canvas, 'selected');
        return <div className="editor-canvas-scroll" data-testid="resizing-canvas"><div ref={canvas}><div data-block-id="selected" /></div></div>;
    }
    try {
        const view = render(<Host />);
        const scroller = screen.getByTestId('resizing-canvas');
        await waitFor(() => expect(HTMLElement.prototype.getBoundingClientRect).toHaveBeenCalled());
        expect(scroller.scrollTop).toBe(0);
        viewportHeight = 289;
        const resize = callbacks[0];
        if (!resize) throw new Error('Missing canvas resize observer');
        act(resize);
        await waitFor(() => expect(scroller.scrollTop).toBe(11));
        view.unmount();
        expect(disconnect).toHaveBeenCalledOnce();
    } finally {
        vi.stubGlobal('ResizeObserver', originalObserver);
    }
});
