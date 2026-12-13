import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { PracticeInputBlock } from "../../../../src/blocks/bootstrap/PracticeInputBlock";
import { createBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";

afterEach(cleanup);
it.each(['group', 'floating', 'control-only'] as const)('exposes help, feedback and invalid state in %s inputs', layout => {
    const block = createBootstrapBlock('PracticeInput', 'practice');
    Object.assign(block.props, { label: 'Access code', helpText: 'Use six digits.', feedback: 'Too short.', validation: 'invalid',
        floating: layout === 'floating', controlOnly: layout === 'control-only' });
    const view = render(<PracticeInputBlock block={block} controlId="code" shared={{}} />);
    const input = screen.getByRole('textbox', { name: 'Access code' });
    expect(input).toHaveAttribute('id', 'code');
    if (layout !== 'control-only') expect(screen.getByText('Access code', { selector: 'label' })).toHaveAttribute('for', 'code');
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

it.each(['text', 'textarea', 'file'] as const)('keeps unique label and description targets across %s controls', type => {
    const first = createBootstrapBlock('PracticeInput', 'first');
    const second = createBootstrapBlock('PracticeInput', 'second');
    Object.assign(first.props, { type, label: 'First input', helpText: 'First help', floating: type !== 'file' });
    Object.assign(second.props, { type, label: 'Second input', feedback: 'Second feedback' });
    const view = render(<><PracticeInputBlock block={first} controlId="first-control" shared={{}} /><PracticeInputBlock block={second} controlId="second-control" shared={{}} /></>);
    const firstControl = screen.getByLabelText('First input'), secondControl = screen.getByLabelText('Second input');
    expect(firstControl).toHaveAttribute('id', 'first-control');
    expect(secondControl).toHaveAttribute('id', 'second-control');
    expect(firstControl).toHaveAccessibleDescription('First help');
    expect(secondControl).toHaveAccessibleDescription('Second feedback');
    expect(view.container.querySelectorAll('#first-control')).toHaveLength(1);
    expect(view.container.querySelectorAll('#second-control')).toHaveLength(1);
    firstControl.focus(); expect(firstControl).toHaveFocus();
    secondControl.focus(); expect(secondControl).toHaveFocus();
});
