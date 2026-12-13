import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { PropertyField } from "../../../../src/editor/inspector/PropertyField";
it('renders labelled text and textarea fields and dispatches edited values', () => {
    const onChange = vi.fn();
    const { rerender } = render(<PropertyField<string> field={{ type: 'text', label: 'Title', placeholder: 'Type title' }} value="Old" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'New' } });
    expect(onChange).toHaveBeenCalledWith('New');
    rerender(<PropertyField<string> field={{ type: 'textarea', label: 'Body', placeholder: 'Type body' }} value="Old" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Body'), { target: { value: 'Longer' } });
    expect(onChange).toHaveBeenCalledWith('Longer');
});
it('converts valid numbers without dispatching empty numeric input', () => {
    const onChange = vi.fn();
    render(<PropertyField<number> field={{ type: 'number', label: 'Count', min: 1, max: 10, step: 1 }} value={2} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Count'), { target: { value: '' } });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText('Count'), { target: { value: '3' } });
    expect(onChange).toHaveBeenCalledWith(3);
});
it('handles select/radio declarations with duplicate labels and numeric values', () => {
    const onChange = vi.fn();
    const options = [{ label: 'One', value: 1 }, { label: 'One', value: 1 }, { label: 'Two', value: 2 }, { label: 'Unsupported', value: null }];
    const { rerender } = render(<PropertyField<number> field={{ type: 'select', label: 'Choice', options }} value={1} onChange={onChange} />);
    expect(screen.getAllByRole('option')).toHaveLength(3);
    fireEvent.change(screen.getByLabelText('Choice'), { target: { value: '2' } });
    expect(onChange).toHaveBeenCalledWith(2);
    onChange.mockClear();
    fireEvent.change(screen.getByLabelText('Choice'), { target: { value: 'missing' } });
    expect(onChange).not.toHaveBeenCalled();
    rerender(<PropertyField<string> field={{ type: 'radio', label: 'Radio', options: [{ label: 'First', value: 'first' }] }} value="first" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Radio'), { target: { value: 'first' } });
    expect(onChange).toHaveBeenCalledWith('first');
});
it('delegates custom fields with correct identity and typed callbacks', () => {
    const text = vi.fn(); const number = vi.fn();
    const { rerender } = render(<PropertyField<string> field={{ type: 'custom', render: ({ id, value, onChange }) => <input aria-label="Custom text" id={id} value={value} onChange={event => onChange(event.target.value)} /> }} value="old" onChange={text} />);
    fireEvent.change(screen.getByLabelText('Custom text'), { target: { value: 'new' } });
    expect(text).toHaveBeenCalledWith('new');
    rerender(<PropertyField<number> field={{ type: 'custom', render: ({ id, value, onChange }) => <button id={id} onClick={() => onChange(value + 1)}>Increment</button> }} value={2} onChange={number} />);
    fireEvent.click(screen.getByRole('button', { name: 'Increment' }));
    expect(number).toHaveBeenCalledWith(3);
});
