import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, it } from 'vitest';
import { CanvasThemeProvider } from "../../../../src/appearance/CanvasTheme";
import { EditorCanvasMenu } from "../../../../src/editor/chrome/EditorCanvasMenu";

it('focuses the Canvas form and returns to its trigger on Escape', async () => {
    render(<CanvasThemeProvider><EditorCanvasMenu /></CanvasThemeProvider>);
    const toggle = screen.getByRole('button', {name: 'Canvas settings'});
    toggle.focus();
    fireEvent.keyDown(toggle, {key: 'ArrowDown'});
    const theme = await screen.findByLabelText('Canvas theme');
    await waitFor(() => expect(theme).toHaveFocus());
    fireEvent.keyDown(theme, {key: 'ArrowDown'});
    expect(theme).toHaveFocus();
    fireEvent.keyDown(theme, {key: 'Escape'});
    await waitFor(() => expect(toggle).toHaveAttribute('aria-expanded', 'false'));
    expect(toggle).toHaveFocus();
});
