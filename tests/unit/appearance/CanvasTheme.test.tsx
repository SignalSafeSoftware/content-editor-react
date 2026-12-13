import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { CanvasThemeProvider, CanvasThemeSelect, useCanvasThemeAttributes } from "../../../src/appearance/CanvasTheme";
function Surface() { return <div data-testid="canvas" {...useCanvasThemeAttributes()} />; }
it('isolates canvas choices from the host and other editor instances', () => {
    document.documentElement.dataset.editorColorScheme = 'light';
    render(<><CanvasThemeProvider><CanvasThemeSelect /><Surface /></CanvasThemeProvider><CanvasThemeProvider><CanvasThemeSelect /><Surface /></CanvasThemeProvider></>);
    fireEvent.change(screen.getAllByLabelText('Canvas theme')[0], { target: { value: 'Darkly' } });
    expect(screen.getAllByTestId('canvas')[0]).toHaveAttribute('data-canvas-theme', 'Darkly');
    expect(screen.getAllByTestId('canvas')[1]).toHaveAttribute('data-canvas-theme', 'Sandstone');
    expect(document.documentElement.dataset.editorColorScheme).toBe('light');
});
