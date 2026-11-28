import { expect, it } from 'vitest';
import { bootstrapSpacing, columnLayoutStyle, stackLayoutStyle } from '@signalsafe/content-editor-react/responsiveLayout';

it('uses zero spacing for unsupported numeric levels instead of leaking undefined CSS', () => {
    for (const value of [-1, 6, 0.5, Number.NaN, Number.POSITIVE_INFINITY])
        expect(bootstrapSpacing(value)).toBe('0rem');
});

it('renders empty stack and column props with their documented inherited defaults', () => {
    const stack = stackLayoutStyle({});
    expect(stack['--lesson-stack-direction-xs']).toBe('column');
    expect(stack['--lesson-stack-direction-xxl']).toBe('column');
    expect(stack['--lesson-stack-gap-xs']).toBe('0rem');
    const column = columnLayoutStyle({});
    expect(column['--lesson-column-width-xs']).toBe('100%');
    expect(column['--lesson-column-width-xxl']).toBe('100%');
    expect(column['--lesson-column-offset-md']).toBe('0%');
    expect(column['--lesson-column-order-md']).toBe(0);
});
