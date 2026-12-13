import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ReorderHandle, SLIDE_DRAG_TYPE, reorderScope } from "../../../../src/editor/outline/ReorderHandle";
import { ReorderTarget } from "../../../../src/editor/outline/ReorderTarget";
afterEach(cleanup);
function drag(
    target: Element,
    type: string,
    dataTransfer: ReturnType<typeof transfer>,
    clientY = 0,
    relatedTarget: EventTarget | null = null,
) {
    const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientY, relatedTarget });
    Object.defineProperty(event, 'dataTransfer', { value: dataTransfer });
    fireEvent(target, event);
}
function transfer(types: string[], source = 'source') {
    const values = new Map([[SLIDE_DRAG_TYPE, source]]);
    return {
        types,
        getData: (key: string) => values.get(key) ?? '',
        setData: (key: string, value: string) => values.set(key, value),
        effectAllowed: 'none',
        dropEffect: 'none',
    };
}
it('shows the same insertion edge used for valid drops, rejects foreign scopes and clears drag feedback', () => {
    const move = vi.fn();
    const view = render(
        <ReorderTarget
            type={SLIDE_DRAG_TYPE}
            scope="row"
            label="Target"
            className="target"
            onMove={move}
        >
            <span>Child</span>
        </ReorderTarget>,
    );
    const target = view.container.querySelector<HTMLElement>('.target');
    if (!target) throw new Error('Missing drop target');
    vi.spyOn(target, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 100));
    const wrong = transfer(['unrelated']);
    drag(target, 'dragover', wrong, 90);
    drag(target, 'drop', wrong, 90);
    expect(move).not.toHaveBeenCalled();
    const foreign = transfer([SLIDE_DRAG_TYPE, reorderScope(SLIDE_DRAG_TYPE, 'other')]);
    drag(target, 'dragover', foreign, 90);
    expect(foreign.dropEffect).toBe('none');
    drag(target, 'drop', foreign, 90);
    expect(move).not.toHaveBeenCalled();
    const valid = transfer([SLIDE_DRAG_TYPE, reorderScope(SLIDE_DRAG_TYPE, 'ROW')]);
    drag(target, 'dragover', valid, 90);
    expect(target).toHaveAttribute('data-drop-position', 'after');
    expect(target).toHaveAttribute('data-drop-label', 'Move after Target');
    drag(target, 'dragleave', valid, 0, screen.getByText('Child'));
    expect(target).toHaveAttribute('data-drop-position', 'after');
    drag(target, 'dragleave', valid, 0, document.body);
    expect(target).not.toHaveAttribute('data-drop-position');
    drag(target, 'dragover', valid, 10);
    expect(target).toHaveAttribute('data-drop-position', 'before');
    fireEvent.dragEnd(document);
    expect(target).not.toHaveAttribute('data-drop-position');
    drag(target, 'dragover', valid, 10);
    drag(target, 'dragleave', valid);
    expect(target).not.toHaveAttribute('data-drop-position');
    drag(target, 'drop', valid, 90);
    expect(move).toHaveBeenLastCalledWith('source', true);
    drag(target, 'drop', transfer([SLIDE_DRAG_TYPE]), 10);
    expect(move).toHaveBeenLastCalledWith('source', false);
});
it('writes exact drag identities and provides keyboard equivalents without treating ordinary arrows as reorders', () => {
    const move = vi.fn();
    render(
        <ReorderHandle
            id="saved-id"
            label="component"
            type={SLIDE_DRAG_TYPE}
            scope="Row"
            onMove={move}
        />,
    );
    const handle = screen.getByRole('button', { name: 'Reorder component' }),
        payload = transfer([]);
    fireEvent.dragStart(handle, { dataTransfer: payload });
    expect(payload.getData(SLIDE_DRAG_TYPE)).toBe('saved-id');
    expect(payload.getData(reorderScope(SLIDE_DRAG_TYPE, 'Row'))).toBe('saved-id');
    expect(payload.effectAllowed).toBe('move');
    fireEvent.click(handle);
    fireEvent.keyDown(handle, { key: 'ArrowDown' });
    expect(move).not.toHaveBeenCalled();
    fireEvent.keyDown(handle, { key: 'ArrowDown', altKey: true });
    fireEvent.keyDown(handle, { key: 'ArrowUp', altKey: true });
    expect(move.mock.calls).toEqual([[1], [-1]]);
    fireEvent.keyDown(handle, { key: 'x', altKey: true });
    expect(move).toHaveBeenCalledTimes(2);
});
