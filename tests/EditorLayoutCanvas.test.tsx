import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import { act, fireEvent, render, screen, within, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { CanvasThemeProvider, useCanvasTheme } from '../src/CanvasTheme';
import { EditorLayoutMenu } from '../src/EditorLayoutMenu';

afterEach(cleanup);
function CanvasValue() {
    const state = useCanvasTheme();
    return <><button type="button" onClick={() => state?.setWidth(900)}>Custom width</button><output aria-label="Current canvas theme">{state?.theme}</output></>;
}

it('groups independent site and canvas preferences inside Layout', async () => {
    const onThemeChange = vi.fn();
    render(<CanvasThemeProvider><EditorLayoutMenu site={{ themes: ['Sandstone', 'Flatly'], theme: 'Sandstone', mode: 'light', onThemeChange, onModeChange: vi.fn() }} canvas /><CanvasValue /></CanvasThemeProvider>);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Layout' })); });
    expect(within(screen.getByRole('menu', { name: 'Layout' })).getByText('Site', { exact: true })).toBeVisible();
    const trigger = screen.getByRole('menuitem', { name: 'Canvas theme' });
    await act(async () => { fireEvent.keyDown(trigger, { key: 'ArrowRight' }); });
    const choices = screen.getByRole('menu', { name: 'Canvas theme' });
    await waitFor(() => expect(within(choices).getByRole('menuitemradio', { name: 'Sandstone' })).toHaveFocus());
    await act(async () => { fireEvent.keyDown(within(choices).getByRole('menuitemradio', { name: 'Sandstone' }), { key: 'Escape' }); });
    expect(trigger).toHaveFocus();
    await act(async () => { fireEvent.click(trigger); });
    await act(async () => { fireEvent.click(within(screen.getByRole('menu', { name: 'Canvas theme' })).getByRole('menuitemradio', { name: 'Flatly' })); });
    expect(screen.getByLabelText('Current canvas theme')).toHaveTextContent('Flatly');
    expect(onThemeChange).not.toHaveBeenCalled();
});

it('applies canvas variant and width menu choices and keeps native controls isolated', async () => {
    render(<CanvasThemeProvider><EditorLayoutMenu canvas /><CanvasValue /></CanvasThemeProvider>);
    const open = async (name: string) => {
        const root = screen.getByRole('button', { name: 'Layout' });
        if (root.getAttribute('aria-expanded') !== 'true') await act(async () => { fireEvent.click(root); });
        const trigger = screen.getByRole('menuitem', { name, exact: true });
        if (trigger.getAttribute('aria-expanded') !== 'true') await act(async () => { fireEvent.click(trigger); });
        return screen.getByRole('menu', { name, exact: true });
    };
    let menu = await open('Canvas variant');
    await act(async () => { fireEvent.click(within(menu).getByRole('menuitemradio', { name: 'Dark' })); });
    menu = await open('Canvas variant');
    await act(async () => { fireEvent.click(within(menu).getByRole('menuitemradio', { name: 'Light' })); });
    menu = await open('Canvas width');
    await act(async () => { fireEvent.click(within(menu).getByRole('menuitemradio', { name: 'md (768px)' })); });
    menu = await open('Canvas width');
    await act(async () => { fireEvent.click(within(menu).getByRole('menuitemradio', { name: 'Available' })); });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Custom width' })); });
    menu = await open('Canvas width');
    await act(async () => { fireEvent.click(within(menu).getByRole('menuitemradio', { name: 'Custom (900px)' })); });
    const input = document.createElement('input');
    screen.getByRole('menu', { name: 'Layout' }).append(input);
    fireEvent.keyDown(input, { key: 'ArrowRight' });
    expect(screen.getByRole('menu', { name: 'Layout' })).toBeVisible();
});
