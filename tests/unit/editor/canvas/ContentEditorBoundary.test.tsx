import type { Config, Data } from '@puckeditor/core';
import { cleanup, render, screen } from '@testing-library/react';
import { version, type ReactNode } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { ContentEditor } from "../../../../src/editor/canvas/ContentEditor";

const { engine } = vi.hoisted(() => ({ engine: vi.fn() }));
vi.mock('@puckeditor/core', () => ({
    createUsePuck: () => vi.fn(),
    Puck: Object.assign(({ data }: { data: Data; children: ReactNode }) => {
        engine(data);
        return <output aria-label="Engine mounted">Ready</output>;
    }, { Preview: () => null }),
}));
afterEach(() => { cleanup(); engine.mockClear(); });
type BoundaryRoot = { title?: string; metadata?: Record<string, string> };
type BoundaryComponents = Record<string, never>;
const config: Config<BoundaryComponents, BoundaryRoot> = { components: {} };
const valid: Data<BoundaryComponents, BoundaryRoot> = { root: { props: { title: 'Valid' } }, content: [] };
const invalid: Data<BoundaryComponents, BoundaryRoot> = { root: { props: { metadata: { '2e1': 'Stored metadata' } } }, content: [] };

function expectBoundaryError(action: () => void) {
    const reported = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onError = (event: ErrorEvent) => {
        expect(event.error).toBeInstanceOf(TypeError);
        expect(event.error.message).toContain('expected a literal, nonnumeric object key');
        event.preventDefault();
    };
    window.addEventListener('error', onError);
    try {
        expect(action).toThrow(expect.objectContaining({
            name: 'TypeError',
            message: expect.stringContaining('expected a literal, nonnumeric object key'),
        }));
        if (version.startsWith('18.')) expect(reported).toHaveBeenCalled();
        for (const [message] of reported.mock.calls) {
            if (message instanceof TypeError) {
                expect(message.message).toContain('expected a literal, nonnumeric object key');
            } else {
                expect(message).toEqual(expect.stringContaining('The above error occurred in the <ContentEditor> component:'));
            }
        }
    } finally {
        window.removeEventListener('error', onError);
        reported.mockRestore();
    }
}

it('rejects invalid initial data before mounting the engine', () => {
    expectBoundaryError(() => render(<ContentEditor config={config} data={invalid} selectedId="" onChange={vi.fn()} onSelect={vi.fn()} />));
    expect(engine).not.toHaveBeenCalled();
});

it('rejects controlled updates before the engine sees them and accepts corrected input', () => {
    const view = render(<ContentEditor config={config} data={valid} selectedId="" onChange={vi.fn()} onSelect={vi.fn()} />);
    expect(screen.getByLabelText('Engine mounted')).toHaveTextContent('Ready');
    engine.mockClear();
    expectBoundaryError(() => view.rerender(<ContentEditor config={config} data={invalid} selectedId="" onChange={vi.fn()} onSelect={vi.fn()} />));
    expect(engine).not.toHaveBeenCalled();
    render(<ContentEditor config={config} data={valid} selectedId="" onChange={vi.fn()} onSelect={vi.fn()} />);
    expect(engine).toHaveBeenCalledWith(valid);
});
