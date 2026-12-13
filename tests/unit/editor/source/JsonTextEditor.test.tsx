import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import JsonTextEditor from "../../../../src/editor/source/JsonTextEditor";
const original: unknown = Reflect.get(globalThis, 'JSONEditor');
afterEach(() => {
    cleanup();
    Reflect.set(globalThis, 'JSONEditor', original);
});
it('preserves array roots and incomplete raw text when the library is unavailable', () => {
    Reflect.set(globalThis, 'JSONEditor', undefined);
    const changed = vi.fn();
    render(<JsonTextEditor value="[]" onChange={changed} />);
    fireEvent.change(screen.getByLabelText('JSON editor'), { target: { value: '[unfinished' } });
    expect(changed).toHaveBeenCalledWith('[unfinished');
});
it('uses code mode, follows the latest callback and cleans up its editor', () => {
    let text = '';
    let change = () => {};
    const setText = vi.fn((next: string) => {
        text = next;
    });
    const destroy = vi.fn();
    const modes: string[] = [];
    class Editor {
        constructor(_host: HTMLElement, options: { mode: string; onChange: () => void }) {
            change = options.onChange;
            modes.push(options.mode);
        }
        getText = () => text;
        setText = setText;
        destroy = destroy;
    }
    Reflect.set(globalThis, 'JSONEditor', Editor);
    const first = vi.fn(),
        second = vi.fn();
    const view = render(<JsonTextEditor value="[]" onChange={first} />);
    expect(modes).toEqual(['code']);
    text = '[';
    change();
    expect(first).toHaveBeenCalledWith('[');
    view.rerender(<JsonTextEditor value="[" onChange={second} />);
    text = '[1]';
    change();
    expect(second).toHaveBeenCalledWith('[1]');
    view.rerender(<JsonTextEditor value={'{"next":true}'} onChange={second} />);
    expect(setText).toHaveBeenLastCalledWith('{"next":true}');
    view.unmount();
    expect(destroy).toHaveBeenCalledOnce();
});
it('disables editing in the fallback', () => {
    Reflect.set(globalThis, 'JSONEditor', undefined);
    render(<JsonTextEditor value="{}" onChange={() => {}} disabled />);
    expect(screen.getByLabelText('JSON editor')).toBeDisabled();
});

it('labels the new textarea after switching editor modes', () => {
    let switchMode = () => {};
    class Editor {
        constructor(host: HTMLElement, options: { onModeChange: () => void }) {
            host.append(document.createElement('textarea'));
            switchMode = () => {
                host.replaceChildren(document.createElement('textarea'));
                options.onModeChange();
            };
        }
        getText = () => '{}';
        setText = () => {};
        destroy = () => {};
    }
    Reflect.set(globalThis, 'JSONEditor', Editor);
    render(<JsonTextEditor value="{}" onChange={() => {}} ariaLabel="Lesson content JSON" />);
    expect(screen.getByRole('textbox', { name: 'Lesson content JSON' })).toBeInTheDocument();
    switchMode();
    expect(screen.getByRole('textbox', { name: 'Lesson content JSON' })).toBeInTheDocument();
});

it('keeps the full code editor read-only and ignores change callbacks', () => {
    const setReadOnly = vi.fn();
    const changed = vi.fn();
    let notify = () => {};
    class Editor {
        aceEditor = { setReadOnly };
        constructor(_host: HTMLElement, options: { mode: string; modes?: readonly string[]; onChange: () => void }) {
            expect(options.mode).toBe('code');
            expect(options.modes).toBeUndefined();
            notify = options.onChange;
        }
        getText = () => '{}';
        setText = vi.fn();
        destroy = vi.fn();
    }
    Reflect.set(globalThis, 'JSONEditor', Editor);
    render(<JsonTextEditor value="{}" onChange={changed} readOnly />);
    expect(setReadOnly).toHaveBeenCalledWith(true);
    notify();
    expect(changed).not.toHaveBeenCalled();
});
