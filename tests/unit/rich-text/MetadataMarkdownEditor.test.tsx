import * as matchers from '@testing-library/jest-dom/matchers';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import MetadataMarkdownEditor from "../../../src/rich-text/MetadataMarkdownEditor";

expect.extend(matchers);
afterEach(cleanup);

it('renders Markdown, loads replacement values, and preserves unchanged text', async () => {
    const onChange = vi.fn();
    const onBlur = vi.fn();
    const { rerender } = render(
        <MetadataMarkdownEditor
            label="Description"
            markdown="**Verify first**"
            onChange={onChange}
            onBlur={onBlur}
        />,
    );
    await waitFor(() =>
        expect(screen.getByRole('textbox', { name: 'Description' })).toHaveTextContent(
            'Verify first',
        ),
    );
    expect(onChange).not.toHaveBeenCalled();
    rerender(
        <MetadataMarkdownEditor
            label="Description"
            markdown="Loaded description"
            onChange={onChange}
            onBlur={onBlur}
            disabled
        />,
    );
    await waitFor(() => expect(screen.getByText('Loaded description')).toBeInTheDocument());
    expect(screen.getByText('Loaded description').closest('[contenteditable]')).toHaveAttribute(
        'contenteditable',
        'false',
    );
});

it('preserves the focused toolbar control when controlled editor props rerender', async () => {
    const onChange = vi.fn();
    const { container, rerender } = render(
        <MetadataMarkdownEditor label="Description" markdown="Text" onChange={onChange} />,
    );
    await waitFor(() =>
        expect(screen.getByRole('textbox', { name: 'Description' })).toBeInTheDocument(),
    );
    const button = container.querySelector('.content-metadata-toolbar button:not(:disabled)');
    if (!(button instanceof HTMLButtonElement)) throw new Error('Enabled toolbar control missing');
    await act(async () => { button.focus(); });
    rerender(
        <MetadataMarkdownEditor
            label="Description"
            markdown="Text"
            onChange={onChange}
            placeholder="Write description"
        />,
    );
    await waitFor(() =>
        expect(screen.getByRole('textbox', { name: 'Description' })).toBeInTheDocument(),
    );
    expect(container.contains(button)).toBe(true);
    expect(document.activeElement).toBe(button);
    expect(onChange).not.toHaveBeenCalled();
});
