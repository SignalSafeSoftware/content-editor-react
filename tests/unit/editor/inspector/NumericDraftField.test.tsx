import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { AuthoringNumberField, AuthoringNumbers, atPath, projectNumericDraft, replacePath } from "../../../../src/editor/inspector/NumericDraftField";
it('retains invalid raw values through identity-based reordering and drops deleted paths', () => {
    const value = { rows: [{ id: 'one', count: 'unfinished' }, { id: 'two', count: 2 }] };
    const draft = projectNumericDraft(value, (_node, path, key) => path[0] === 'rows' && key === 'count' ? { min: 1, max: 10, fallback: 1, integer: true } : undefined);
    expect(atPath(draft.projected, ['rows', 0, 'count'])).toBe(1);
    expect(draft.preserve({ rows: [{ id: 'two', count: 2 }, { id: 'one', count: 3 }] })).toEqual({ rows: [{ id: 'two', count: 2 }, { id: 'one', count: 'unfinished' }] });
    expect(draft.preserve({ rows: [] })).toEqual({ rows: [] });
    expect(replacePath(value, [], false)).toBe(false);
    expect(replacePath(2, ['missing'], 3)).toBe(2);
    expect(atPath(null, ['missing'])).toBeUndefined();
});
it('supports controlled numeric fields and contextual raw drafts with scaling and accessible errors', () => {
    const onChange = vi.fn();
    const { rerender } = render(<AuthoringNumberField path={['count']} label="Count" value={2} min={1} max={10} onChange={onChange} />);
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '3' } });
    expect(onChange).toHaveBeenCalledWith(3);
    const change = vi.fn();
    rerender(<AuthoringNumbers.Provider value={{ value: { count: '' }, change }}><AuthoringNumberField path={['count']} label="Count" value={2} min={1} max={10} scale={1000} onChange={onChange} /></AuthoringNumbers.Provider>);
    expect(screen.getByRole('spinbutton')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toBeVisible();
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '4' } });
    expect(change).toHaveBeenCalledWith(['count'], 4000);
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '0' } });
    expect(change).toHaveBeenCalledWith(['count'], '0');
});
