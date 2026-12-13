import { act, cleanup, fireEvent, render, renderHook, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { themeStylesheet } from "../../../src/appearance/editorThemes";
import { useSiteThemeStyles } from "../../../src/appearance/useSiteThemeStyles";
import { ContentImage, IMAGE_DEFAULT_PROPS, imageSource } from "../../../src/blocks/bootstrap/ContentImage";
import { layoutSelectionPath } from "../../../src/document/tree/layout";
import { ColumnContent } from "../../../src/editor/canvas/ColumnContent";
import { EmptyContent } from "../../../src/editor/canvas/EmptyContent";
import { useContentSelection } from "../../../src/editor/canvas/useContentSelection";
import { EditorLayoutMenu } from "../../../src/editor/chrome/EditorLayoutMenu";
import { EditorSidebarLayout } from "../../../src/editor/chrome/EditorSidebarLayout";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

it.each(['Table', 'TableHead', 'TableBody', 'TableFoot', 'TableRow', 'Row', 'ContentList', 'ListGroup', 'DescriptionList', 'Group'] as const)(
    'keeps empty %s insertion valid and isolated from parent selection', type => {
        const click = vi.fn(), pointer = vi.fn(), parent = vi.fn();
        const empty = <EmptyContent type={type} onClick={click} onPointerDown={pointer} />;
        const content = type === 'Table' ? <table>{empty}</table> : ['TableHead', 'TableBody', 'TableFoot'].includes(type) ? <table><tbody>{empty}</tbody></table> : type === 'TableRow' ? <table><tbody><tr>{empty}</tr></tbody></table> : type === 'DescriptionList' ? <dl>{empty}</dl> : ['ContentList', 'ListGroup'].includes(type) ? <ul>{empty}</ul> : empty;
        render(<div role="presentation" onClick={parent} onPointerDown={parent}>{content}</div>);
        const add = screen.getByRole('button');
        fireEvent.pointerDown(add); fireEvent.click(add);
        expect(click).toHaveBeenCalledOnce(); expect(pointer).toHaveBeenCalledOnce(); expect(parent).not.toHaveBeenCalled();
    },
);

it('isolates a column placeholder pointer from its draggable parent', () => {
    const pointer = vi.fn();
    render(<div onPointerDown={pointer}><ColumnContent empty /></div>);
    fireEvent.pointerDown(screen.getByRole('button'));
    fireEvent.click(screen.getByRole('button'));
    expect(pointer).not.toHaveBeenCalled();
});

it('reveals only the selected ancestors and resets inline selection when the document changes', () => {
    const hook = renderHook(({id}) => useContentSelection(id), {initialProps:{id:'first'}});
    act(() => { hook.result.current.toggleBranch('parent'); hook.result.current.toggleBranch('other'); hook.result.current.setSelectedId('child'); hook.result.current.setInlineId('child'); });
    act(() => hook.result.current.revealAncestors(['parent']));
    expect([...hook.result.current.collapsedBlocks]).toEqual(['other']);
    hook.rerender({id:'second'});
    expect(hook.result.current.selectedId).toBe(''); expect(hook.result.current.inlineId).toBe('');
});

it('keeps sidebar state and fields mounted while portal menu choices collapse and restore panels', async () => {
    const target = document.createElement('div'); document.body.append(target);
    const view = render(<EditorSidebarLayout controlsTarget={target} className="panels"><input defaultValue="Draft" /></EditorSidebarLayout>);
    try {
        fireEvent.click(within(target).getByRole('button', {name:'Layout'}));
        fireEvent.click(await within(target).findByRole('menuitem', {name:'Panels'}));
        fireEvent.click(screen.getByRole('menuitemcheckbox', {name:'Left sidebar'}));
        fireEvent.click(within(target).getByRole('button', {name:'Layout'}));
        fireEvent.click(await within(target).findByRole('menuitem', {name:'Panels'}));
        fireEvent.click(screen.getByRole('menuitemcheckbox', {name:'Right sidebar'}));
        expect(view.container.querySelector('.panels')).toHaveAttribute('data-left-collapsed','true');
        expect(view.container.querySelector('.panels')).toHaveAttribute('data-right-collapsed','true');
        expect(screen.getByRole('textbox')).toHaveValue('Draft');
    } finally { view.unmount(); target.remove(); }
});

it('applies site theme and variant choices through the native submenu controls', async () => {
    const theme = vi.fn(), mode = vi.fn();
    render(<EditorLayoutMenu site={{themes:['Sandstone','Flatly'],theme:'Sandstone',mode:'light',onThemeChange:theme,onModeChange:mode}} />);
    await act(async () => { fireEvent.click(screen.getByRole('button',{name:'Layout'})); });
    await act(async () => { fireEvent.click(screen.getByRole('menuitem',{name:'Theme'})); });
    await act(async () => { fireEvent.click(screen.getByRole('menuitemradio',{name:'Flatly'})); });
    expect(theme).toHaveBeenCalledWith('Flatly');
    await act(async () => { fireEvent.click(screen.getByRole('button',{name:'Layout'})); });
    await act(async () => { fireEvent.click(screen.getByRole('menuitem',{name:'Variant'})); });
    await act(async () => { fireEvent.click(screen.getByRole('menuitemradio',{name:'Dark'})); });
    await act(async () => { fireEvent.click(screen.getByRole('button',{name:'Layout'})); });
    await act(async () => { fireEvent.click(screen.getByRole('menuitem',{name:'Variant'})); });
    await act(async () => { fireEvent.click(screen.getByRole('menuitemradio',{name:'Light'})); });
    expect(mode.mock.calls).toEqual([['dark'],['light']]);
    expect(themeStylesheet('Superhero')).toBe('superhero.min.css');
});

it('retains a working site palette when a subsequent theme chunk fails', async () => {
    const load = vi.fn<(theme:string)=>Promise<string>>().mockResolvedValueOnce(':root{color:red}').mockRejectedValueOnce(new Error('offline'));
    function Host() { const [theme,setTheme]=useState('Sandstone'); useSiteThemeStyles(theme,load,'light'); return <button onClick={()=>setTheme('Missing')}>Change</button>; }
    render(<Host />);
    await act(async()=>{});
    expect(document.querySelector('style[data-site-theme="Sandstone"]')).not.toBeNull();
    fireEvent.click(screen.getByRole('button'));
    await act(async()=>{});
    expect(document.querySelector('style[data-site-theme="Sandstone"]')).not.toBeNull();
});

it('keeps failed images editable and retries a changed supported source', () => {
    expect(imageSource('https://[')).toBeNull();
    expect(imageSource('https://user:pass@example.test/a')).toBeNull();
    const view = render(<ContentImage {...IMAGE_DEFAULT_PROPS} src="/first.png" alt="Photo" />);
    fireEvent.error(screen.getByRole('img'));
    expect(screen.getByText('Image could not be loaded')).toBeInTheDocument();
    view.rerender(<ContentImage {...IMAGE_DEFAULT_PROPS} src="/second.png" alt="Photo" aspectRatio="16x9" />);
    expect(screen.getByRole('img')).toHaveAttribute('src','/second.png');
    view.rerender(<ContentImage {...IMAGE_DEFAULT_PROPS} src="javascript:bad" />);
    expect(screen.getByText('Enter an HTTP(S) URL or site-relative path')).toBeInTheDocument();
});

it('keeps breadcrumb and insertion paths ordered, detached-safe and cycle-safe', () => {
    const root={props:{id:'root'}},parent={props:{id:'parent',parentId:'root'}},child={props:{id:'child',parentId:'parent'}};
    expect(layoutSelectionPath(child,[root,parent,child])).toEqual([root,parent,child]);
    expect(layoutSelectionPath(undefined,[root])).toEqual([]);
    expect(layoutSelectionPath(child,[child])).toEqual([child]);
    const cycle={props:{id:'cycle',parentId:'cycle'}};
    expect(layoutSelectionPath(cycle,[cycle])).toEqual([cycle]);
});
