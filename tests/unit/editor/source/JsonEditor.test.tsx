import { cleanup, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import JsonEditor, { type JsonEditorHandle } from "../../../../src/editor/source/JsonViewer";

describe('JsonEditor', () => {
    const originalJSONEditor = (globalThis as { JSONEditor?: unknown }).JSONEditor;

    beforeEach(() => {
        vi.restoreAllMocks();
    });

    afterEach(() => {
        (globalThis as { JSONEditor?: unknown }).JSONEditor = originalJSONEditor;
        cleanup();
    });

    it('uses a read-only fallback that stays in sync when JSONEditor is unavailable', () => {
        (globalThis as { JSONEditor?: unknown }).JSONEditor = undefined;
        const { rerender } = render(<JsonEditor value={{ a: 1 }} />);
        const textarea = screen.getAllByRole('textbox')[0] as HTMLTextAreaElement;
        expect(textarea.value).toContain('"a": 1');
        expect(textarea).toHaveAccessibleName('JSON editor');
        expect(textarea).toBeDisabled();
        expect(textarea.style.height).toBe('100%');
        rerender(<JsonEditor value={{ a: 2 }} />);
        expect(textarea.value).toContain('"a": 2');
    });

    it('initializes CDN editor, updates values, and exposes ref actions', () => {
        const set = vi.fn();
        const update = vi.fn();
        const destroy = vi.fn();
        const expandAll = vi.fn();
        const collapseAll = vi.fn();
        const resize = vi.fn();

        const originalRequestAnimationFrame = globalThis.requestAnimationFrame;
        globalThis.requestAnimationFrame = ((cb: FrameRequestCallback) => {
            cb(0);
            return 1;
        }) as typeof requestAnimationFrame;

        class MockEditor {
            constructor(
                _container: HTMLElement,
                options?: {
                    onError?: (err: unknown) => void;
                }
            ) {
                options?.onError?.('editor error');
            }
            set = set;
            update = update;
            get = vi.fn();
            destroy = destroy;
            expandAll = expandAll;
            collapseAll = collapseAll;
            resize = resize;
        }
        (globalThis as { JSONEditor?: unknown }).JSONEditor = MockEditor;

        const ref = createRef<JsonEditorHandle>();
        const { rerender, unmount } = render(<JsonEditor ref={ref} value={{ a: 1 }} />);
        expect(screen.getByRole('application', { name: 'JSON editor' })).toBeDefined();
        expect(screen.getByRole('alert')).toHaveTextContent(
            'The JSON display could not render this value.'
        );

        rerender(<JsonEditor ref={ref} value={{ b: 2 }} />);
        expect(update).toHaveBeenCalledWith({ b: 2 });
        ref.current?.expandAll();
        ref.current?.collapseAll();
        expect(expandAll).toHaveBeenCalledTimes(1);
        expect(collapseAll).toHaveBeenCalledTimes(1);
        unmount();
        expect(destroy).toHaveBeenCalled();
        globalThis.requestAnimationFrame = originalRequestAnimationFrame;
    });

    it('falls back when constructor throws', () => {
        class ThrowingEditor {
            constructor() {
                throw new Error('boom');
            }
        }
        (globalThis as { JSONEditor?: unknown }).JSONEditor = ThrowingEditor;
        render(<JsonEditor value={{ a: 1 }} />);
        expect(screen.getAllByRole('textbox')[0]).toBeDefined();
    });

    it('uses set when update is unavailable and when update throws', () => {
        const setWithoutUpdate = vi.fn();
        const destroyWithoutUpdate = vi.fn();
        class NoUpdateEditor {
            set = setWithoutUpdate;
            get = vi.fn();
            destroy = destroyWithoutUpdate;
        }
        (globalThis as { JSONEditor?: unknown }).JSONEditor = NoUpdateEditor;
        const { rerender, unmount } = render(<JsonEditor value={{ a: 1 }} />);
        rerender(<JsonEditor value={{ a: 2 }} />);
        expect(setWithoutUpdate).toHaveBeenCalledWith({ a: 2 });
        unmount();
        expect(destroyWithoutUpdate).toHaveBeenCalled();

        const setAfterUpdateFailure = vi.fn();
        class ThrowingUpdateEditor {
            set = setAfterUpdateFailure;
            update = vi.fn(() => {
                throw new Error('update failed');
            });
            get = vi.fn();
            destroy = vi.fn();
        }
        (globalThis as { JSONEditor?: unknown }).JSONEditor = ThrowingUpdateEditor;
        const { rerender: rerenderThrowing } = render(<JsonEditor value={{ b: 1 }} />);
        rerenderThrowing(<JsonEditor value={{ b: 2 }} />);
        expect(setAfterUpdateFailure).toHaveBeenCalledWith({ b: 2 });
    });

    it('attaches ResizeObserver in fillHeight mode and tolerates destroy errors', () => {
        const originalResizeObserver = globalThis.ResizeObserver;
        const originalRequestAnimationFrame = globalThis.requestAnimationFrame;
        globalThis.requestAnimationFrame = ((cb: FrameRequestCallback) => {
            cb(0);
            return 1;
        }) as typeof requestAnimationFrame;
        const observe = vi.fn();
        const disconnect = vi.fn();
        class MockResizeObserver {
            constructor(callback: () => void) {
                callback();
            }
            observe = observe;
            disconnect = disconnect;
        }
        globalThis.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;

        const resize = vi.fn();
        class ThrowingDestroyEditor {
            set = vi.fn();
            get = vi.fn();
            resize = resize;
            destroy = vi.fn(() => {
                throw new Error('destroy failed');
            });
        }
        (globalThis as { JSONEditor?: unknown }).JSONEditor = ThrowingDestroyEditor;

        const { unmount } = render(<JsonEditor value={{ a: 1 }} />);
        expect(observe).toHaveBeenCalledTimes(1);
        expect(resize).toHaveBeenCalled();
        unmount();
        expect(disconnect).toHaveBeenCalledTimes(1);

        globalThis.ResizeObserver = originalResizeObserver;
        globalThis.requestAnimationFrame = originalRequestAnimationFrame;
    });

    it('uses view-mode options and disables editing in the CDN display', () => {
        const ctorSpy = vi.fn();
        class ReadOnlyEditor {
            set = vi.fn();
            get = vi.fn();
            destroy = vi.fn();
            constructor(
                _container: HTMLElement,
                options?: { mode?: string; onEditable?: () => boolean }
            ) {
                ctorSpy(options);
                expect(options?.onEditable?.()).toBe(false);
            }
        }
        (globalThis as { JSONEditor?: unknown }).JSONEditor = ReadOnlyEditor;
        render(<JsonEditor value={{ c: 2 }} />);
        expect(ctorSpy).toHaveBeenCalledWith(
            expect.objectContaining({ mode: 'view', mainMenuBar: false, history: false })
        );
        expect(screen.getByRole('application', { name: 'JSON editor' })).toBeDefined();
    });
});

it('keeps the read-only viewer usable without resize observation or optional tree actions', () => {
    const observer = globalThis.ResizeObserver;
    const runtime = (globalThis as { JSONEditor?: unknown }).JSONEditor;
    Object.defineProperty(globalThis, 'ResizeObserver', { configurable: true, writable: true, value: undefined });
    try {
        class Editor { set = vi.fn(); destroy = vi.fn(); }
        Object.defineProperty(globalThis, 'JSONEditor', { configurable: true, writable: true, value: Editor });
        const ref = createRef<JsonEditorHandle>();
        const view = render(<JsonEditor ref={ref} value={{ a: 1 }} className="graph-json" />);
        expect(screen.getByRole('application')).toHaveClass('graph-json');
        expect(() => { ref.current?.expandAll(); ref.current?.collapseAll(); }).not.toThrow();
        view.unmount();
    } finally {
        Object.defineProperty(globalThis, 'ResizeObserver', { configurable: true, writable: true, value: observer });
        Object.defineProperty(globalThis, 'JSONEditor', { configurable: true, writable: true, value: runtime });
    }
});
