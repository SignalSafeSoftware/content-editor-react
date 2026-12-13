import { createBootstrapBlock } from '@signalsafe/content-editor-react/bootstrapRegistry';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { BootstrapProperties } from "../../../../src/editor/inspector/BootstrapProperties";
afterEach(cleanup);
it('commits complete link actions with explicit new-window behavior and clears stale target properties', () => {
    const block = createBootstrapBlock('Button', 'button'),
        change = vi.fn();
    render(<BootstrapProperties actions={['none','link','toggle','show','hide','select-tab','next-slide','previous-slide']} block={block} onChange={change} />);
    fireEvent.change(screen.getByRole('combobox', { name: 'Action' }), {
        target: { value: 'link' },
    });
    expect(screen.getByRole('button', { name: 'Apply action' })).toBeDisabled();
    fireEvent.change(screen.getByRole('textbox', { name: 'Link URL' }), {
        target: { value: 'https://example.test/path' },
    });
    fireEvent.click(screen.getByRole('checkbox', { name: 'Open in a new window' }));
    fireEvent.click(screen.getByRole('button', { name: 'Apply action' }));
    expect(change).toHaveBeenLastCalledWith({
        action: 'link',
        href: 'https://example.test/path',
        targetId: null,
        targetKey: null,
        newWindow: true,
    });
    fireEvent.change(screen.getByRole('combobox', { name: 'Action' }), {
        target: { value: 'none' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Apply action' }));
    expect(change).toHaveBeenLastCalledWith({
        action: 'none',
        href: null,
        targetId: null,
        targetKey: null,
        newWindow: false,
    });
});
it('offers only enabled direct tabs, requires a valid target and commits the selected key', () => {
    const block = createBootstrapBlock('Button', 'button'),
        tabs = createBootstrapBlock('Tabs', 'tabs'),
        other = createBootstrapBlock('Tabs', 'other'),
        valid = createBootstrapBlock('Tab', 'valid', 'tabs'),
        disabled = createBootstrapBlock('Tab', 'disabled', 'tabs'),
        foreign = createBootstrapBlock('Tab', 'foreign', 'other'),
        change = vi.fn();
    valid.props.title = 'Valid tab';
    valid.props.eventKey = 'valid-key';
    disabled.props.title = 'Disabled tab';
    disabled.props.disabled = true;
    foreign.props.title = 'Foreign tab';
    render(
        <BootstrapProperties actions={['none','link','toggle','show','hide','select-tab','next-slide','previous-slide']}
            block={block}
            blocks={[block, tabs, other, valid, disabled, foreign]}
            onChange={change}
        />,
    );
    fireEvent.change(screen.getByRole('combobox', { name: 'Action' }), {
        target: { value: 'select-tab' },
    });
    expect(screen.getByRole('button', { name: 'Apply action' })).toBeDisabled();
    fireEvent.change(screen.getByRole('combobox', { name: 'Target component' }), {
        target: { value: 'tabs' },
    });
    const select = screen.getByRole('combobox', { name: 'Target tab' });
    expect(
        within(select)
            .getAllByRole('option')
            .map((option) => option.textContent),
    ).toEqual(['Choose a tab', 'Valid tab']);
    fireEvent.change(select, { target: { value: 'valid-key' } });
    fireEvent.click(screen.getByRole('button', { name: 'Apply action' }));
    expect(change).toHaveBeenLastCalledWith({
        action: 'select-tab',
        targetId: 'tabs',
        targetKey: 'valid-key',
        href: null,
        newWindow: false,
    });
});
it('edits ordinary boolean, enum and number properties without coercing a cleared numeric field to zero', () => {
    const block = createBootstrapBlock('Carousel', 'carousel'),
        change = vi.fn();
    render(<BootstrapProperties actions={['none','link','toggle','show','hide','select-tab','next-slide','previous-slide']} block={block} onChange={change} />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Controls' }));
    expect(change).toHaveBeenLastCalledWith({ controls: !block.props.controls });
    fireEvent.change(screen.getByRole('combobox', { name: 'Background' }), {
        target: { value: 'primary' },
    });
    expect(change).toHaveBeenLastCalledWith({ background: 'primary' });
    fireEvent.change(screen.getByRole('combobox', { name: 'Background' }), {
        target: { value: '' },
    });
    expect(change).toHaveBeenLastCalledWith({ background: null });
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Interval' }), {
        target: { value: '2500' },
    });
    expect(change).toHaveBeenLastCalledWith({ interval: 2500 });
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Interval' }), {
        target: { value: '' },
    });
    expect(change).toHaveBeenLastCalledWith({ interval: null });
});
it('marks only the edited choice disabled while preserving the selected value and sibling identity', () => {
    const block = createBootstrapBlock('PracticeSelect', 'practice');
    block.props.options = [
        { value: 'one', label: 'One' },
        { value: 'two', label: 'Two' },
    ];
    block.props.defaultValue = 'one';
    const change = vi.fn();
    render(<BootstrapProperties actions={['none','link','toggle','show','hide','select-tab','next-slide','previous-slide']} block={block} onChange={change} />);
    const disabled = screen.getAllByRole('checkbox', { name: 'Disabled' })[1];
    if (!disabled) throw new Error('Missing second choice toggle');
    fireEvent.click(disabled);
    expect(change).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Apply choices' }));
    expect(change).toHaveBeenLastCalledWith({
        options: [
            { value: 'one', label: 'One' },
            { value: 'two', label: 'Two', disabled: true },
        ],
        defaultValue: 'one',
    });
});

it('commits next and previous navigation actions and ignores a cleared native action option', () => {
    const change = vi.fn();
    render(
        <BootstrapProperties actions={['none','link','toggle','show','hide','select-tab','next-slide','previous-slide']}
            block={createBootstrapBlock('Button', 'navigate')}
            onChange={change}
        />,
    );
    const action = screen.getByRole('combobox', { name: 'Action' });
    for (const value of ['next-slide', 'previous-slide']) {
        fireEvent.change(action, { target: { value } });
        fireEvent.click(screen.getByRole('button', { name: 'Apply action' }));
        expect(change).toHaveBeenLastCalledWith({
            action: value,
            href: null,
            targetId: null,
            targetKey: null,
            newWindow: false,
        });
    }
    fireEvent.change(action, { target: { value: '' } });
    expect(action).toHaveValue('previous-slide');
});

it('preserves an unchanged appearance draft and the explicit full-width container setting', () => {
    const change = vi.fn(),
        container = createBootstrapBlock('Container', 'full');
    container.props.fluid = true;
    render(<BootstrapProperties actions={['none','link','toggle','show','hide','select-tab','next-slide','previous-slide']} block={container} onChange={change} />);
    expect(screen.getByRole('combobox', { name: 'Container width' })).toHaveValue('fluid');
    fireEvent.blur(screen.getByRole('textbox', { name: /min width/i }));
    expect(change).not.toHaveBeenCalled();
});

it('sanitizes invalid native numeric values to the established empty value and preserves finite numbers', () => {
    const block = createBootstrapBlock('Progress', 'progress');
    const change = vi.fn();
    render(<BootstrapProperties actions={['none','link','toggle','show','hide','select-tab','next-slide','previous-slide']} block={block} onChange={change} />);
    const input = screen.getByRole('spinbutton', { name: 'Value' });
    for (const value of ['Infinity', 'NaN', '1e999', 'invalid', '']) {
        fireEvent.change(input, { target: { value } });
        expect(input).toHaveValue(0);
        expect(change.mock.calls.every(([patch]) => patch.value === null)).toBe(true);
    }
    fireEvent.change(input, { target: { value: '42.5' } });
    expect(change).toHaveBeenLastCalledWith({ value: 42.5 });
});
