import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useContentHistory } from "../../../../src/editor/history/useContentHistory";
import { startReorder } from "../../../../src/editor/outline/ReorderHandle";
import { ContentKeyboardHelp } from "../../../../src/editor/workspace/ContentKeyboardHelp";

afterEach(() => { cleanup(); vi.useRealTimers(); });
it('groups typing by component and field and restores selection-only replacements without recording them', () => {
    vi.useFakeTimers(); vi.setSystemTime(1000);
    const view = renderHook(() => useContentHistory({ text: '', selected: 'one' }, (a, b) => a.text === b.text && a.selected === b.selected));
    act(() => view.result.current.change({ text: 'a', selected: 'one' }, 'Properties edited', 'one:text'));
    act(() => view.result.current.change({ text: 'ab', selected: 'one' }, 'Properties edited', 'one:text'));
    act(() => view.result.current.change({ text: 'other', selected: 'two' }, 'Properties edited', 'two:text'));
    act(() => view.result.current.undo()); expect(view.result.current.value.text).toBe('ab');
    act(() => view.result.current.undo()); expect(view.result.current.value.text).toBe('');
    act(() => view.result.current.replace({ text: '', selected: 'two' })); expect(view.result.current.canUndo).toBe(false);
    act(() => view.result.current.change({ text: 'new', selected: 'two' }, 'Properties edited', 'two:text'));
    act(() => view.result.current.undo()); expect(view.result.current.value.selected).toBe('two');
    act(() => view.result.current.reset({ text: 'reset', selected: '' })); expect(view.result.current.canUndo).toBe(false); expect(view.result.current.canRedo).toBe(false);
});
it('provides common shortcut help and supports the footer and header close actions', async () => {
    render(<ContentKeyboardHelp><p>Host-specific shortcuts</p></ContentKeyboardHelp>);
    expect(screen.getByRole('button', { name: 'Keyboard shortcuts' })).toHaveTextContent('');
    expect(screen.getByRole('button', { name: 'Keyboard shortcuts' }).querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Keyboard shortcuts' }));
    expect(screen.getByRole('dialog')).toHaveTextContent('Host-specific shortcuts');
    fireEvent.click(within(screen.getByRole('dialog')).getAllByRole('button', { name: 'Close' }).at(-1) ?? screen.getByRole('dialog'));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    fireEvent.click(screen.getByRole('button', { name: 'Keyboard shortcuts' }));
    fireEvent.click(within(screen.getByRole('dialog')).getAllByRole('button', { name: 'Close' })[0]);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
});
it('uses the common default drag scope when callers omit a container', () => {
    const setData = vi.fn();
    // Exercise the shared native handler with an actual React drag event.
    render(<div draggable onDragStart={event => startReorder(event, 'application/test', 'one')}>Drag source</div>);
    fireEvent.dragStart(screen.getByText('Drag source'), { dataTransfer: { setData, effectAllowed: '' } });
    expect(setData).toHaveBeenCalledWith('application/test-scope-root', 'one');
});

it('restores a captured history session without recording a reset or merging unrelated typing', () => {
    const first = renderHook(() => useContentHistory('initial'));
    act(() => first.result.current.change('saved', 'Component changed'));
    const saved = first.result.current.state;
    first.unmount();
    const next = renderHook(() => useContentHistory('catalog', Object.is, saved));
    expect(next.result.current.value).toBe('saved');
    act(() => next.result.current.undo()); expect(next.result.current.value).toBe('initial');
});
