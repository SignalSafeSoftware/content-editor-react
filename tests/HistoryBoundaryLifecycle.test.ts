import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useContentHistory } from '@signalsafe/content-editor-react/useContentHistory';
afterEach(() => vi.useRealTimers());
it('keeps empty undo/redo stable and groups only adjacent text edits within the typing window', () => {
    vi.useFakeTimers();
    vi.setSystemTime(1000);
    const view = renderHook(() => useContentHistory('Initial'));
    act(() => {
        view.result.current.undo();
        view.result.current.redo();
    });
    expect(view.result.current.value).toBe('Initial');
    act(() => view.result.current.change('One'));
    vi.advanceTimersByTime(200);
    act(() => view.result.current.change('Two'));
    act(() => view.result.current.change('Two'));
    act(() => view.result.current.undo());
    expect(view.result.current.value).toBe('Initial');
    act(() => view.result.current.redo());
    expect(view.result.current.value).toBe('Two');
    act(() => view.result.current.redo());
    expect(view.result.current.value).toBe('Two');
    vi.advanceTimersByTime(601);
    act(() => view.result.current.change('Three'));
    act(() => view.result.current.change('Moved', 'Component moved'));
    act(() => view.result.current.undo());
    expect(view.result.current.value).toBe('Three');
    act(() => view.result.current.undo());
    expect(view.result.current.value).toBe('Two');
    act(() => view.result.current.change('[incomplete'));
    expect(view.result.current.canRedo).toBe(false);
    expect(view.result.current.value).toBe('[incomplete');
});
it('retains the latest hundred distinct operations and stops undo safely at the retained boundary', () => {
    const view = renderHook(() => useContentHistory('Initial'));
    for (let index = 0; index < 105; index++)
        act(() => view.result.current.change(String(index), 'Component moved'));
    for (let index = 0; index < 100; index++) act(() => view.result.current.undo());
    expect(view.result.current.value).toBe('4');
    expect(view.result.current.canUndo).toBe(false);
    act(() => view.result.current.undo());
    expect(view.result.current.value).toBe('4');
});
