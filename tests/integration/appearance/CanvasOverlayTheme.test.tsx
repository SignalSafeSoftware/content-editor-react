import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { CanvasThemeProvider, CanvasThemeSelect } from "../../../src/appearance/CanvasTheme";
import { InteractiveBootstrapBlock } from "../../../src/blocks/bootstrap/InteractiveBootstrapBlocks";
import { ContentInteractionProvider } from "../../../src/runtime/ContentInteractionProvider";

afterEach(cleanup);

it('keeps a body-portaled popover on the canvas palette when the site and canvas differ', async () => {
    const view = render(<CanvasThemeProvider><CanvasThemeSelect />
        <InteractiveBootstrapBlock block={{ type: 'Popover', props: { id: 'hint', title: 'Details', text: 'Canvas explanation', triggerText: 'Show details' } }} shared={{}} />
    </CanvasThemeProvider>);
    fireEvent.change(screen.getByLabelText('Canvas theme'), { target: { value: 'Darkly' } });
    fireEvent.change(screen.getByLabelText('Canvas color mode'), { target: { value: 'dark' } });
    fireEvent.click(screen.getByRole('button', { name: 'Show details' }));
    const overlay = await screen.findByRole('tooltip');
    expect(view.container).not.toContainElement(overlay);
    expect(overlay.closest('.content-canvas-portal')).toHaveAttribute('data-bs-theme', 'dark');
    expect(overlay.closest('.content-canvas-portal')).toHaveAttribute('data-canvas-theme', 'Darkly');
    expect(overlay).toHaveAttribute('data-canvas-theme', 'Darkly');
    fireEvent.change(screen.getByLabelText('Canvas theme'), { target: { value: 'Minty' } });
    await waitFor(() => expect(overlay).toHaveAttribute('data-canvas-theme', 'Minty'));
});

it.each(['Modal', 'Offcanvas'] as const)('keeps preview %s dialogs on the independent canvas palette', async type => {
    render(<CanvasThemeProvider><CanvasThemeSelect /><ContentInteractionProvider>
        <InteractiveBootstrapBlock block={{ type, props: { id: 'dialog', title: 'Canvas dialog', defaultOpen: true, closeButton: true } }} shared={{}}>Saved content</InteractiveBootstrapBlock>
    </ContentInteractionProvider></CanvasThemeProvider>);
    fireEvent.change(screen.getByLabelText('Canvas theme'), { target: { value: 'Darkly' } });
    const dialog = await screen.findByRole('dialog');
    expect(dialog.closest('.content-canvas-portal')).toHaveClass('canvas-palette-Darkly');
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
});
