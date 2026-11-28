import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LayoutPropertyFields } from '@signalsafe/content-editor-react/LayoutPropertyFields';

describe('layout property fields', () => {
    it('reads each column value independently and applies its own bounds', () => {
        const change = vi.fn();
        render(<LayoutPropertyFields block={{ type: 'Column', props: { id: 'column', parentId: 'row', width: 6, mobileWidth: 12, smallWidth: 4, offset: 0, order: 2 } }} onChange={change} />);
        expect(screen.getByLabelText('Small width (out of 12)')).toHaveValue(4);
        expect(screen.getByLabelText('Mobile width (out of 12)')).toHaveValue(12);
        expect(screen.getByLabelText('Column offset')).toHaveAttribute('min', '0');
        expect(screen.getByLabelText('Column order')).toHaveAttribute('max', '12');
        fireEvent.change(screen.getByLabelText('Small width (out of 12)'), { target: { value: '5' } });
        expect(change).toHaveBeenLastCalledWith('smallWidth', 5);
        fireEvent.change(screen.getByLabelText('Small width (out of 12)'), { target: { value: '' } });
        expect(change).toHaveBeenLastCalledWith('smallWidth', null);
    });
    it('exposes responsive sizing options rather than coercing them to numbers', () => {
        const change = vi.fn();
        render(<LayoutPropertyFields block={{ type: 'Column', props: { id: 'column', parentId: 'row', width: 6, mobileWidth: 12 } }} onChange={change} />);
        fireEvent.change(screen.getByLabelText('Column sizing (md)'), { target: { value: 'equal' } });
        expect(change).toHaveBeenCalledWith('mediumWidthMode', 'equal');
    });
    it('handles row wrap separately from numeric gutters and preserves zero', () => {
        const change = vi.fn();
        render(<LayoutPropertyFields block={{ type: 'Row', props: { id: 'row', gap: 3, alignment: 'stretch', horizontalGap: 0, verticalGap: 5 } }} onChange={change} />);
        expect(screen.getByLabelText('Horizontal gap')).toHaveValue(0);
        expect(screen.getByLabelText('Vertical gap')).toHaveValue(5);
        fireEvent.click(screen.getByLabelText('Wrap columns'));
        expect(change).toHaveBeenCalledWith('wrap', true);
    });
});
