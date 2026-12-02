import { ReadableDropdownToggle } from '../src/ReadableDropdownToggle';
import { ReadableDropdownSurface } from '../src/ReadableDropdownSurface';
import { act, cleanup, fireEvent, render, screen, within, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { EditorLayoutMenu } from '../src/EditorLayoutMenu';
afterEach(cleanup);
it('keeps keyboard navigation in the active menu and closes sibling flyouts', async () => {
    render(<EditorLayoutMenu site={{themes: ['Sandstone', 'Flatly'], theme:"Sandstone", onThemeChange:vi.fn(), mode:"light", onModeChange:vi.fn()}} />);
    const site = screen.getByRole('button', {name: 'Layout', exact: true});
    await act(async () => { fireEvent.keyDown(site, {key: 'ArrowDown'}); });
    const root = await screen.findByRole('menu', {name: 'Layout', exact: true});
    const theme = within(root).getByRole('menuitem', {name: 'Theme', exact: true});
    await waitFor(() => expect(theme).toHaveFocus());
    expect(theme).not.toHaveClass('btn');
    expect(theme).toHaveAttribute('type', 'button');
    await act(async () => { fireEvent.keyDown(theme, {key: 'ArrowRight'}); });
    const choices = await within(root).findByRole('menu', {name: 'Theme', exact: true});
    await waitFor(() => expect(within(choices).getByRole('menuitemradio', {name: 'Sandstone'})).toHaveFocus());
    await act(async () => { fireEvent.keyDown(document.activeElement ?? document.body, {key: 'ArrowLeft'}); });
    expect(theme).toHaveFocus();
    await act(async () => { fireEvent.keyDown(theme, {key: 'ArrowDown'}); });
    const variant = within(root).getByRole('menuitem', {name: 'Variant', exact: true});
    expect(variant).toHaveFocus();
    await act(async () => { fireEvent.keyDown(variant, {key: 'ArrowRight'}); });
    expect(within(root).getByRole('menu', {name: 'Variant', exact: true})).toBeVisible();
    await act(async () => { fireEvent.click(theme); });
    expect(within(root).getByRole('menu', {name: 'Variant', exact: true})).not.toHaveClass('show');
    expect(within(root).getByRole('menu', {name: 'Theme', exact: true})).toBeVisible();
});


it('keeps Bootstrap menu metadata off the native menu surface', () => {
    render(<ReadableDropdownSurface role="menu" show close={vi.fn()} align="end">Menu choices</ReadableDropdownSurface>);
    const menu = screen.getByRole('menu');
    expect(menu).toHaveTextContent('Menu choices');
    for (const attribute of ['show', 'close', 'align']) expect(menu).not.toHaveAttribute(attribute);
});

it('preserves native button styling and toggle semantics', () => {
    const click = vi.fn();
    render(<ReadableDropdownToggle variant="outline-secondary" size="sm" aria-expanded={false} onClick={click}>Canvas</ReadableDropdownToggle>);
    const toggle = screen.getByRole('button', {name: 'Canvas'});
    expect(toggle).toHaveClass('btn', 'btn-outline-secondary', 'btn-sm');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    expect(click).toHaveBeenCalledOnce();
});

it('appends host layout actions after a divider and invokes them', async () => {
    const run=vi.fn();
    render(<EditorLayoutMenu><button type="button" role="menuitem" onClick={run}>Reset view</button></EditorLayoutMenu>);
    fireEvent.click(screen.getByRole('button',{name:'Layout'}));
    const menu=await screen.findByRole('menu',{name:'Layout'});
    expect(menu.querySelector('hr')).not.toBeNull();
    fireEvent.click(within(menu).getByRole('menuitem',{name:'Reset view'}));
    expect(run).toHaveBeenCalledOnce();
});
