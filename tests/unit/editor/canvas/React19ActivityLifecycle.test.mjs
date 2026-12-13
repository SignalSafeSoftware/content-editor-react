import * as React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import JsonViewer from "../../../../src/editor/source/JsonViewer";
import { EditorCanvasScroll } from "../../../../src/editor/canvas/EditorCanvasScroll";
import { flushSync } from 'react-dom';

const ResizeObserverFixture = globalThis.ResizeObserver;
beforeEach(() => {
    vi.stubGlobal('ResizeObserver', ResizeObserverFixture);
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
});

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

// Activity is available on the supported React 19 peer; React 18 has no Activity boundary.
it.skipIf(!React.Activity)('preserves the JSON fallback when Activity reconnects its effects', async () => {
    vi.stubGlobal('JSONEditor', undefined);
    const content = (mode, version) => React.createElement(
        React.Activity,
        { mode },
        React.createElement(JsonViewer, { value: { version } }),
    );
    const view = render(content('visible', 1));
    const fallback = await screen.findByRole('textbox', { name: 'JSON editor' });
    expect(fallback).toBeDisabled();
    expect(screen.queryByRole('application', { name: 'JSON editor' })).toBeNull();

    view.rerender(content('hidden', 1));
    await waitFor(() => expect(fallback).not.toBeVisible());
    const construct = vi.fn();
    class AvailableEditor {
        constructor() { construct(); }
        set() {}
        destroy() {}
    }
    vi.stubGlobal('JSONEditor', AvailableEditor);

    view.rerender(content('visible', 2));
    await waitFor(() => expect(fallback).toBeVisible());
    expect(screen.getByRole('textbox', { name: 'JSON editor' })).toBe(fallback);
    expect(fallback).toHaveValue(JSON.stringify({ version: 2 }, null, 2));
    expect(fallback).toBeDisabled();
    expect(construct).not.toHaveBeenCalled();
    expect(screen.queryByRole('application', { name: 'JSON editor' })).toBeNull();
});

function ActivityScrollHost({ hideOn }) {
    const [visible, setVisible] = React.useState(true);
    const hide = () => flushSync(() => setVisible(false));
    return React.createElement(
        'section',
        hideOn === 'key' ? { onKeyDownCapture: hide } : { onFocusCapture: hide },
        React.createElement(
            React.Activity,
            { mode: visible ? 'visible' : 'hidden' },
            React.createElement(EditorCanvasScroll, { viewport: 'fixed', 'aria-label': 'Canvas' }),
        ),
    );
}

function overflowingCanvas() {
    vi.spyOn(globalThis.HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(400);
    vi.spyOn(globalThis.HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(800);
    vi.spyOn(globalThis.HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(300);
    vi.spyOn(globalThis.HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(900);
}

it.skipIf(!React.Activity).each(['horizontal', 'vertical'])(
    'ignores the queued %s scroll command when a host capture hides its Activity',
    axis => {
        overflowingCanvas();
        render(React.createElement(ActivityScrollHost, { hideOn: 'key' }));
        const viewport = screen.getByLabelText('Canvas');
        const scrollbar = screen.getByRole('scrollbar', { name: `Canvas ${axis} scroll` });
        const event = new globalThis.KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true });
        fireEvent(scrollbar, event);
        expect(event.defaultPrevented).toBe(true);
        expect(viewport).not.toBeVisible();
        expect(viewport.scrollLeft).toBe(0);
        expect(viewport.scrollTop).toBe(0);
    },
);

it.skipIf(!React.Activity)('ignores pointer paging when host focus hides the thumb Activity', () => {
    overflowingCanvas();
    render(React.createElement(ActivityScrollHost, { hideOn: 'focus' }));
    const viewport = screen.getByLabelText('Canvas');
    const scrollbar = screen.getByRole('scrollbar', { name: 'Canvas horizontal scroll' });
    const event = new globalThis.MouseEvent('pointerdown', { bubbles: true, cancelable: true, clientX: 200 });
    fireEvent(scrollbar, event);
    expect(event.defaultPrevented).toBe(true);
    expect(viewport).not.toBeVisible();
    expect(viewport.scrollLeft).toBe(0);
});
