import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { useState, type PropsWithChildren } from 'react';
import { Dropdown } from 'react-bootstrap';
import { afterEach, expect, it, vi } from 'vitest';
import { CanvasThemeProvider, CanvasThemeSelect, useCanvasTheme, useCanvasThemeAttributes } from "../../../../src/appearance/CanvasTheme";
import { ColorModeSelect, useSiteColorMode } from "../../../../src/appearance/ColorModeSelect";
import { ReadableButton } from "../../../../src/appearance/contrast/ReadableButton";
import { ReadableDropdownToggle } from "../../../../src/appearance/contrast/ReadableDropdownToggle";
import { useSiteThemeStyles } from "../../../../src/appearance/useSiteThemeStyles";
import { EditorCanvasSettings } from "../../../../src/editor/chrome/EditorCanvasSettings";
import { EditorSubmenu, useEditorSubmenus } from "../../../../src/editor/chrome/EditorSubmenu";
import { EditorViewportSelect } from "../../../../src/editor/chrome/EditorViewportSelect";
import { EditorWorkflowActions } from "../../../../src/editor/chrome/EditorWorkflowActions";
import { EditorContainerFields } from "../../../../src/editor/inspector/EditorContainerFields";
import { InspectorDraftProvider, useCommitInspectorDrafts, useInspectorDraft } from "../../../../src/editor/inspector/InspectorDrafts";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

it('handles absent canvas providers and rejects invalid canvas widths and theme choices', () => {
    const absent = renderHook(useCanvasThemeAttributes);
    expect(absent.result.current).toEqual({});
    absent.unmount();
    const view = render(<CanvasThemeSelect />);
    expect(view.container.childElementCount).toBe(0);
    view.unmount();
    const wrapper = ({ children }: PropsWithChildren) => <CanvasThemeProvider>{children}</CanvasThemeProvider>;
    const hook = renderHook(useCanvasTheme, { wrapper });
    const state = hook.result.current;
    if (!state) throw new Error('Missing canvas provider');
    for (const width of [NaN, 239, 7681, 240.5]) {
        act(() => state.setWidth(width));
        expect(hook.result.current?.width).toBe(state.width);
    }
    act(() => state.setWidth(400));
    expect(hook.result.current?.width).toBe(400);
    act(() => state.setWidth(null));
    expect(hook.result.current?.width).toBeNull();
    hook.unmount();
    render(<CanvasThemeProvider><CanvasThemeSelect /></CanvasThemeProvider>);
    const selector = screen.getByLabelText('Canvas theme');
    fireEvent.change(selector, { target: { value: 'unknown-theme' } });
    expect(selector).toHaveValue('Sandstone');
});

it('isolates browser storage failures and ignores unknown color modes and viewport values', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('Storage denied'); });
    const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Storage denied'); });
    const hook = renderHook(() => useSiteColorMode('test:mode'));
    expect(hook.result.current[0]).toBe('light');
    act(() => hook.result.current[1]('dark'));
    expect(hook.result.current[0]).toBe('dark');
    expect(write).toHaveBeenLastCalledWith('test:mode', 'dark');
    hook.unmount();
    const changed = vi.fn();
    render(<><ColorModeSelect label='Mode' value='light' onChange={changed} />
        <EditorViewportSelect label='Width' value='desktop' options={[{ id: 'desktop', label: 'Desktop' }]} onChange={changed} /></>);
    fireEvent.change(screen.getByLabelText('Mode'), { target: { value: 'unknown' } });
    fireEvent.change(screen.getByLabelText('Width'), { target: { value: 'unknown' } });
    expect(changed).not.toHaveBeenCalled();
});

function Menus() {
    const menu = useEditorSubmenus();
    return <div className='dropdown-menu show'>
        <EditorSubmenu label='First menu' menuLabel='First items' parentOpen {...menu.item('first')}>
            <Dropdown.Item as='button'>One</Dropdown.Item><Dropdown.Item as='button'>Two</Dropdown.Item>
        </EditorSubmenu>
        <EditorSubmenu label='Second menu' menuLabel='Second items' parentOpen {...menu.item('second')}>
            <Dropdown.Item as='button'>Other</Dropdown.Item>
        </EditorSubmenu>
    </div>;
}

it('navigates submenu items and siblings with keyboard focus and closes back to its toggle', async () => {
    render(<Menus />);
    const first = screen.getByRole('menuitem', { name: 'First menu' });
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    const one = await screen.findByRole('button', { name: 'One' });
    const two = screen.getByRole('button', { name: 'Two' });
    await waitFor(() => expect(one).toHaveFocus());
    fireEvent.keyDown(one, { key: 'End' }); expect(two).toHaveFocus();
    fireEvent.keyDown(two, { key: 'Home' }); expect(one).toHaveFocus();
    fireEvent.keyDown(one, { key: 'ArrowDown' }); expect(two).toHaveFocus();
    fireEvent.keyDown(two, { key: 'ArrowUp' }); expect(one).toHaveFocus();
    fireEvent.keyDown(one, { key: 'Tab' }); expect(first).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(first, { key: 'ArrowRight' }); expect(one).toHaveFocus();
    fireEvent.keyDown(one, { key: 'ArrowLeft' }); expect(first).toHaveFocus();
    fireEvent.keyDown(first, { key: 'ArrowDown' }); expect(screen.getByRole('menuitem', { name: 'Second menu' })).toHaveFocus();
});

it('preserves the active sibling against late submenu-close events', () => {
    const hook = renderHook(useEditorSubmenus);
    act(() => hook.result.current.item('first').onToggle(true));
    act(() => hook.result.current.item('second').onToggle(true));
    act(() => hook.result.current.item('first').onToggle(false));
    expect(hook.result.current.item('second').open).toBe(true);
    act(() => hook.result.current.reset());
    expect(hook.result.current.item('second').open).toBe(false);
});

function Draft({ name, dirty = true, commit }: Readonly<{ name: string; dirty?: boolean; commit: () => void }>) {
    const field = useInspectorDraft<HTMLInputElement>(dirty, true, commit);
    return <input aria-label={name} ref={field} />;
}
function Drafts({ reject, result }: Readonly<{ reject: boolean; result: (saved: boolean) => void }>) {
    const [dirty, setDirty] = useState(true);
    const [second, setSecond] = useState(true);
    const commit = useCommitInspectorDrafts();
    return <><Draft name='First draft' dirty={dirty} commit={() => { if (!reject) { setDirty(false); setSecond(false); } }} />
        {second && <Draft name='Second draft' commit={() => { throw new Error('Removed draft must not be committed'); }} />}
        <button onClick={() => result(commit())}>Save drafts</button></>;
}

it.each([false, true])('commits a current inspector snapshot while respecting host rejection=%s', reject => {
    const saved = vi.fn();
    render(<InspectorDraftProvider><Drafts reject={reject} result={saved} /></InspectorDraftProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Save drafts' }));
    expect(saved).toHaveBeenCalledWith(!reject);
    if (reject) expect(screen.getByLabelText('First draft')).toHaveFocus();
    else expect(screen.queryByLabelText('Second draft')).toBeNull();
});

it('ignores unavailable root-container and canvas options without changing host data', () => {
    const changed = vi.fn();
    const view = render(<EditorContainerFields title='Page' name={null} width='fluid' padding={0} background='body'
        onWidth={changed} onPadding={changed} onBackground={changed} />);
    for (const name of ['Page container', 'Page padding', 'Page background'])
        fireEvent.change(screen.getByLabelText(name), { target: { value: 'unknown' } });
    expect(changed).not.toHaveBeenCalled();
    view.unmount();
    render(<CanvasThemeProvider><EditorCanvasSettings /></CanvasThemeProvider>);
    fireEvent.change(screen.getByLabelText('Canvas theme'), { target: { value: 'unknown' } });
    fireEvent.change(screen.getByLabelText('Canvas variant'), { target: { value: 'unknown' } });
    expect(screen.getByLabelText('Canvas theme')).toHaveValue('Sandstone');
    expect(screen.getByLabelText('Canvas variant')).toHaveValue('light');
});

it('supports unstyled readable controls and explicit native dropdown toggle elements', () => {
    render(<><ReadableButton>Plain action</ReadableButton><ReadableDropdownToggle as='button'>Toggle</ReadableDropdownToggle></>);
    expect(screen.getByRole('button', { name: 'Plain action' })).toHaveClass('editor-readable-button');
    expect(screen.getByRole('button', { name: 'Toggle' }).tagName).toBe('BUTTON');
});

function InvalidDraft() {
    const field = useInspectorDraft<HTMLInputElement>(true, false, () => { throw new Error('Invalid draft cannot commit'); });
    return <input aria-label='Invalid property' ref={field} />;
}
it('blocks review with an invalid inspector draft and permits review without a host callback', () => {
    const saved = vi.fn();
    const view = render(<InspectorDraftProvider><InvalidDraft /><EditorWorkflowActions onSave={saved} /></InspectorDraftProvider>);
    expect(fireEvent.click(screen.getByRole('button', { name: 'Review' }))).toBe(false);
    expect(screen.getByLabelText('Invalid property')).toHaveFocus();
    expect(screen.getByRole('alert')).toHaveTextContent('Correct the highlighted property');
    expect(saved).not.toHaveBeenCalled();
    view.unmount();
    render(<EditorWorkflowActions onSave={saved} />);
    fireEvent.click(screen.getByRole('button', { name: 'Review' }));
    expect(saved).not.toHaveBeenCalled();
});

it('applies an explicit dark site mode independently of the palette color scheme', async () => {
    const load = vi.fn(async () => ':root { color: black; }');
    const hook = renderHook(() => useSiteThemeStyles('Flatly', load, 'light', 'dark'));
    await waitFor(() => expect(document.documentElement.dataset.editorColorScheme).toBe('dark'));
    expect(document.documentElement.dataset.bsTheme).toBe('dark');
    hook.unmount();
});
