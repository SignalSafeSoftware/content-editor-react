import { act, fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { ContentBlock } from "../../../../src/document/contentModel";
import { ColumnResizeHandle, resizeColumns } from "../../../../src/editor/canvas/ColumnResizeHandle";
const content = [
    { type: 'Column', props: { id: 'left', parentId: 'row', width: 6, mobileWidth: 12 } },
    { type: 'Column', props: { id: 'right', parentId: 'row', width: 6, mobileWidth: 12 } },
] satisfies ContentBlock[];
it('resizes adjacent columns without mutating the source and clamps grid units', () => {
    const data = { content };
    expect(resizeColumns(data, 'missing', 'right', 2)).toBe(data);
    const next = resizeColumns(data, 'left', 'right', 99);
    expect(next.content[0].props.width).toBe(11);
    expect(next.content[1].props.width).toBe(1);
    expect(content[0].props.width).toBe(6);
});
it('exposes keyboard resizing through the controlled callback and omits unavailable handles', () => {
    const onResize = vi.fn();
    const { rerender } = render(<ColumnResizeHandle id="left" content={content} onResize={onResize} />);
    const slider = screen.getByRole('slider');
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(onResize).toHaveBeenCalledWith('left', 'right', 7);
    fireEvent.keyDown(slider, { key: 'Home' });
    expect(onResize).toHaveBeenCalledWith('left', 'right', 1);
    rerender(<ColumnResizeHandle id="right" content={content} onResize={onResize} />);
    expect(screen.queryByRole('slider')).toBeNull();
});

it('measures the row, resizes with pointer capture, and cleans up observation', () => {
    const onResize = vi.fn();
    const disconnect = vi.fn();
    let measure: (() => void) | undefined;
    vi.stubGlobal('ResizeObserver', class {
        constructor(callback: () => void) { measure = callback; }
        observe() {} disconnect = disconnect;
    });
    vi.stubGlobal('PointerEvent', MouseEvent);
    const bounds = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ x: 0, y: 0, top: 0, left: 0, right: 120, bottom: 60, width: 120, height: 60, toJSON: () => ({}) });
    const { unmount } = render(<div data-block-id="row"><div data-block-id="left"><ColumnResizeHandle id="left" content={content} onResize={onResize} /></div><div data-block-id="right" /></div>);
    const slider = screen.getByRole('slider');
    slider.setPointerCapture = vi.fn(); slider.releasePointerCapture = vi.fn();
    act(() => measure?.());
    fireEvent.click(slider);
    fireEvent.pointerMove(slider, { clientX: 20 });
    expect(onResize).not.toHaveBeenCalled();
    fireEvent.pointerDown(slider, { clientX: 0 });
    fireEvent.pointerMove(slider, { clientX: 20 });
    expect(onResize).toHaveBeenCalledWith('left', 'right', 8);
    fireEvent.pointerUp(slider);
    expect(slider.releasePointerCapture).toHaveBeenCalled();
    fireEvent.pointerDown(slider, { clientX: 0 });
    fireEvent.pointerCancel(slider);
    fireEvent.keyDown(slider, { key: 'ArrowLeft' });
    expect(onResize).toHaveBeenCalledWith('left', 'right', 5);
    fireEvent.keyDown(slider, { key: 'End' });
    expect(onResize).toHaveBeenCalledWith('left', 'right', 11);
    fireEvent.keyDown(slider, { key: 'Escape' });
    unmount(); expect(disconnect).toHaveBeenCalled();
    bounds.mockRestore(); vi.unstubAllGlobals();
});
