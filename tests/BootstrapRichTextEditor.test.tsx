import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { BootstrapInlineCanvasEditor } from '@signalsafe/content-editor-react/BootstrapInlineCanvasEditor';
afterEach(cleanup);
it('opens formatted text in the canvas MDXEditor and exits without changing content', async () => {
    const change = vi.fn();
    const close = vi.fn();
    render(<BootstrapInlineCanvasEditor text="<strong>Canvas</strong>" format="html" onChange={change} onClose={close} />);
    const editor = await screen.findByRole('textbox', { name: 'Edit text on canvas' });
    await waitFor(() => expect(editor.textContent).toBe('Canvas'));
    expect(editor.querySelector('strong, b')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Done editing' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Apply format' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Done editing' }));
    expect(close).toHaveBeenCalledOnce();
    expect(change).not.toHaveBeenCalled();
});
it('preserves literal markup in plain text', async () => {
    render(<BootstrapInlineCanvasEditor text="<b>Literal</b>" format="plain" onChange={vi.fn()} onClose={vi.fn()} />);
    const editor = await screen.findByRole('textbox', { name: 'Edit text on canvas' });
    await waitFor(() => expect(editor.textContent).toBe('<b>Literal</b>'));
    expect(editor.querySelector('b')).toBeNull();
});
