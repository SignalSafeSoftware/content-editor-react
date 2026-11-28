import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { PracticeInputBlock } from '../src/PracticeInputBlock';
import { createBootstrapBlock } from '../src/bootstrapRegistry';

afterEach(cleanup);
it.each(['group', 'floating', 'control-only'] as const)('exposes help, feedback and invalid state in %s inputs', layout => {
    const block = createBootstrapBlock('PracticeInput', 'practice');
    Object.assign(block.props, { label: 'Access code', helpText: 'Use six digits.', feedback: 'Too short.', validation: 'invalid',
        floating: layout === 'floating', controlOnly: layout === 'control-only' });
    const view = render(<PracticeInputBlock block={block} controlId="code" shared={{}} />);
    const input = screen.getByRole('textbox', { name: 'Access code' });
    expect(input).toHaveAccessibleDescription('Use six digits. Too short.');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(new Set(input.getAttribute('aria-describedby')?.split(' ')).size).toBe(2);
    block.props.helpText = ''; block.props.validation = 'valid';
    view.rerender(<PracticeInputBlock block={block} controlId="code" shared={{}} />);
    expect(input).toHaveAccessibleDescription('Too short.');
    expect(input).not.toHaveAttribute('aria-invalid');
    block.props.feedback = '';
    view.rerender(<PracticeInputBlock block={block} controlId="code" shared={{}} />);
    expect(input).not.toHaveAttribute('aria-describedby');
});
