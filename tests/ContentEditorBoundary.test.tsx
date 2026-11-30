import type { ReactNode } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { Config, Data } from '@puckeditor/core';
import { ContentEditor } from '../src/ContentEditor';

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

it('rejects invalid initial data before mounting the engine', () => {
    expect(() => render(<ContentEditor config={config} data={invalid} selectedId="" onChange={vi.fn()} onSelect={vi.fn()} />))
        .toThrow('expected a literal, nonnumeric object key');
    expect(engine).not.toHaveBeenCalled();
});

it('rejects controlled updates before the engine sees them and accepts corrected input', () => {
    const view = render(<ContentEditor config={config} data={valid} selectedId="" onChange={vi.fn()} onSelect={vi.fn()} />);
    expect(screen.getByLabelText('Engine mounted')).toHaveTextContent('Ready');
    engine.mockClear();
    expect(() => view.rerender(<ContentEditor config={config} data={invalid} selectedId="" onChange={vi.fn()} onSelect={vi.fn()} />))
        .toThrow('expected a literal, nonnumeric object key');
    expect(engine).not.toHaveBeenCalled();
    render(<ContentEditor config={config} data={valid} selectedId="" onChange={vi.fn()} onSelect={vi.fn()} />);
    expect(engine).toHaveBeenCalledWith(valid);
});
