import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import JsonTextEditor from "../../../../src/editor/source/JsonTextEditor";
type Options = {
    mode: string;
    modes?: readonly string[];
    history: boolean;
    onEditable?: () => boolean;
    onChange: () => void;
    onModeChange: () => void;
};
afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});
it('falls back to exact draft text when initialization throws, removing partially created controls', () => {
    class Broken {
        constructor(host: HTMLElement) {
            host.append(document.createElement('input'));
            throw new Error('Initialization failed');
        }
    }
    vi.stubGlobal('JSONEditor', Broken);
    render(
        <JsonTextEditor
            value="[unfinished"
            onChange={vi.fn()}
            ariaLabel="Raw draft"
            invalid
            describedBy="error"
        />,
    );
    expect(screen.getByRole('textbox', { name: 'Raw draft' })).toHaveValue('[unfinished');
    expect(screen.getByRole('textbox', { name: 'Raw draft' })).toHaveAttribute(
        'aria-invalid',
        'true',
    );
    expect(screen.getByRole('textbox', { name: 'Raw draft' })).toHaveAttribute(
        'aria-describedby',
        'error',
    );
    expect(document.querySelector('input')).not.toBeInTheDocument();
});
it('destroys an allocated runtime exactly once if setting the initial text fails', () => {
    const destroy = vi.fn();
    class BrokenText {
        constructor(host: HTMLElement) {
            host.append(document.createElement('textarea'));
        }
        getText = () => '';
        setText = () => {
            throw new Error('Mode unavailable');
        };
        destroy = destroy;
    }
    vi.stubGlobal('JSONEditor', BrokenText);
    const view = render(<JsonTextEditor value="{}" onChange={vi.fn()} />);
    expect(screen.getByRole('textbox', { name: 'JSON editor' })).toHaveValue('{}');
    expect(destroy).toHaveBeenCalledOnce();
    view.unmount();
    expect(destroy).toHaveBeenCalledOnce();
});
it('honors read-only runtime options, ignores construction/unmounted changes and disconnects resize callbacks', () => {
    const change = vi.fn(),
        destroy = vi.fn(),
        resize = vi.fn(),
        disconnect = vi.fn();
    let observeResize = () => {},
        text = '',
        options: Options | undefined;
    class Observer {
        constructor(callback: () => void) {
            observeResize = callback;
        }
        observe() {}
        disconnect = disconnect;
    }
    class Editor {
        constructor(host: HTMLElement, next: Options) {
            options = next;
            host.append(document.createElement('textarea'));
            next.onChange();
        }
        getText = () => text;
        setText = (value: string) => {
            text = value;
        };
        resize = resize;
        destroy = destroy;
    }
    vi.stubGlobal('ResizeObserver', Observer);
    vi.stubGlobal('JSONEditor', Editor);
    const view = render(
        <JsonTextEditor value="{}" onChange={change} disabled ariaLabel="Read-only JSON" />,
    );
    if (!options) throw new Error('Missing runtime options');
    expect(options.mode).toBe('view');
    expect(options.modes).toBeUndefined();
    expect(options.history).toBe(false);
    expect(options.onEditable?.()).toBe(false);
    options.onChange();
    expect(change).not.toHaveBeenCalled();
    act(observeResize);
    expect(resize).toHaveBeenCalledOnce();
    view.unmount();
    act(observeResize);
    options.onChange();
    expect(resize).toHaveBeenCalledOnce();
    expect(disconnect).toHaveBeenCalledOnce();
    expect(destroy).toHaveBeenCalledOnce();
    vi.stubGlobal('ResizeObserver', undefined);
    const editable = render(<JsonTextEditor value="[]" onChange={change} />);
    if (!options) throw new Error('Missing editable options');
    expect(options.mode).toBe('code');
    expect(options.modes).toEqual(['code', 'tree', 'text']);
    expect(options.onEditable).toBeUndefined();
    text = '[changed';
    options.onChange();
    expect(change).toHaveBeenLastCalledWith('[changed');
    editable.unmount();
    options.onChange();
    expect(change).toHaveBeenCalledTimes(1);
});
