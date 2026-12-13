import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { createRef, useRef } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ReadableDropdownSurface } from "../../../src/appearance/contrast/ReadableDropdownSurface";
import { ReadableDropdownToggle } from "../../../src/appearance/contrast/ReadableDropdownToggle";
import { ReadableFormSelect } from "../../../src/appearance/contrast/ReadableFormSelect";
import { dropdownTextContrast, type DropdownRgb } from "../../../src/appearance/contrast/dropdownContrast";
import { useEditorControlContrast } from "../../../src/appearance/contrast/useEditorControlContrast";
import { installCanvasRasterizer } from '../../support/appearance/canvasRasterizer';

const initialResizeObserver = globalThis.ResizeObserver;
const nativeComputedStyle = window.getComputedStyle.bind(window);
function rgb(value: string): DropdownRgb {
    const channels = value.match(/[\d.]+/g)?.map(Number) ?? [];
    return [channels[0] ?? 0, channels[1] ?? 0, channels[2] ?? 0];
}
beforeEach(() => {
    vi.stubGlobal('ResizeObserver', initialResizeObserver);
    installCanvasRasterizer();
    vi.spyOn(window, 'getComputedStyle').mockImplementation((node) => {
        const computed = nativeComputedStyle(node);
        const property = node instanceof HTMLElement ? node.style.color.match(/^var\((.+)\)$/)?.[1] : undefined;
        if (!property) return computed;
        let resolved = '';
        for (let owner: Element | null = node; owner && !resolved; owner = owner.parentElement)
            resolved = nativeComputedStyle(owner).getPropertyValue(property).trim();
        return new Proxy(computed, {get: (target, key) => key === 'color' ? resolved || computed.color : Reflect.get(target, key, target)});
    });
    document.body.style.backgroundColor = 'rgb(255, 255, 255)';
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); document.body.style.backgroundColor = ''; });

function palette(node: HTMLElement | null) {
    if (!node) return;
    node.style.setProperty('--bs-dropdown-bg', 'rgb(255, 255, 255)');
    node.style.setProperty('--bs-dropdown-link-color', 'rgb(142, 140, 132)', 'important');
    node.style.setProperty('--bs-dropdown-link-hover-color', 'rgb(255, 255, 255)');
    node.style.setProperty('--bs-dropdown-link-hover-bg', 'rgb(243, 150, 154)');
    node.style.setProperty('--bs-dropdown-link-active-color', 'rgb(255, 255, 255)');
    node.style.setProperty('--bs-dropdown-link-active-bg', 'rgb(120, 194, 173)');
}
it('corrects menu states, reacts to theme replacement and restores authored inline values on close', async () => {
    const view = render(<ReadableDropdownSurface ref={palette} role="menu" show>Choices</ReadableDropdownSurface>);
    expect(HTMLCanvasElement.prototype.getContext).toHaveBeenCalledWith('2d', { willReadFrequently: true });
    const menu = screen.getByRole('menu');
    expect(dropdownTextContrast(rgb(menu.style.getPropertyValue('--bs-dropdown-link-color')), [255, 255, 255])).toBeGreaterThanOrEqual(4.5);
    expect(dropdownTextContrast(rgb(menu.style.getPropertyValue('--bs-dropdown-link-hover-color')), [243, 150, 154])).toBeGreaterThanOrEqual(4.5);
    const stylesheet = document.createElement('style');
    document.head.append(stylesheet);
    menu.style.setProperty('--bs-dropdown-bg', 'rgb(0, 0, 0)');
    document.documentElement.dataset.bsTheme = 'dark';
    await waitFor(() => expect(menu.style.getPropertyValue('--bs-dropdown-link-color')).toBe('rgb(142, 140, 132)'));
    view.rerender(<ReadableDropdownSurface ref={palette} role="menu" show={false}>Choices</ReadableDropdownSurface>);
    expect(menu.style.getPropertyValue('--bs-dropdown-link-color')).toBe('rgb(142, 140, 132)');
    expect(menu.style.getPropertyPriority('--bs-dropdown-link-color')).toBe('important');
    stylesheet.remove();
    delete document.documentElement.dataset.bsTheme;
});
it('keeps transparent button ink readable through open/close class changes without changing its fill', async () => {
    const received: (HTMLButtonElement | null)[] = [];
    const {unmount} = render(<ReadableDropdownToggle ref={node => {
        received.push(node);
        if (!node) return;
        for (const state of ['', '-hover', '-active']) {
            node.style.setProperty(`--bs-btn${state}-color`, 'rgb(62, 63, 58)');
            node.style.setProperty(`--bs-btn${state}-bg`, state === '-active' ? 'rgb(0, 0, 0)' : 'transparent');
        }
    }}>Canvas</ReadableDropdownToggle>);
    const toggle = screen.getByRole('button', {name: 'Canvas'});
    toggle.style.backgroundColor = 'rgb(0, 0, 0)';
    toggle.style.setProperty('--bs-btn-color', 'rgb(255, 255, 255)');
    toggle.classList.add('show');
    await waitFor(() => expect(toggle.style.getPropertyValue('--bs-btn-color')).toBe('rgb(62, 63, 58)'));
    expect(toggle.style.backgroundColor).toBe('rgb(0, 0, 0)');
    unmount();
    expect(received.at(-1)).toBeNull();
});
it('forwards object refs and tolerates a browser with no color-sampling context', () => {
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(null);
    const ref = createRef<HTMLDivElement>();
    const view = render(<ReadableDropdownSurface ref={ref} role="menu" show>Choices</ReadableDropdownSurface>);
    expect(ref.current).toBe(screen.getByRole('menu'));
    view.unmount();
    expect(ref.current).toBeNull();
});
it('leaves readable stylesheet tokens intact and removes corrections when its surface unmounts', async () => {
    const stylesheet = document.createElement('style');
    stylesheet.textContent = '.native-menu { --bs-dropdown-bg: rgb(255, 255, 255); --bs-dropdown-link-color: rgb(0, 0, 0); --bs-dropdown-link-hover-color: rgb(0, 0, 0); --bs-dropdown-link-hover-bg: transparent; --bs-dropdown-link-active-color: rgb(255, 255, 255); --bs-dropdown-link-active-bg: rgb(0, 0, 0); }';
    document.head.append(stylesheet);
    const view = render(<ReadableDropdownSurface className="native-menu" role="menu" show>Choices</ReadableDropdownSurface>);
    const menu = screen.getByRole('menu');
    expect(menu.style.getPropertyValue('--bs-dropdown-link-color')).toBe('');
    stylesheet.textContent += '.native-menu { --bs-dropdown-link-color: rgb(200, 200, 200); }';
    await waitFor(() => expect(menu.style.getPropertyValue('--bs-dropdown-link-color')).toMatch(/^rgb\(/));
    view.unmount();
    expect(menu.style.getPropertyValue('--bs-dropdown-link-color')).toBe('');
    stylesheet.remove();
});

it('corrects native select ink across theme changes without changing its fill or focus rules', async () => {
    const stylesheet = document.createElement('style');
    stylesheet.textContent = '.native-select { color: rgb(136, 136, 136); background-color: rgb(255, 255, 255); }';
    document.head.append(stylesheet);
    const ref = createRef<HTMLSelectElement>();
    const view = render(<ReadableFormSelect ref={ref} className="native-select" aria-label="Canvas theme"><option>Minty</option></ReadableFormSelect>);
    const field = screen.getByRole('combobox', {name:'Canvas theme'});
    expect(ref.current).toBe(field);
    expect(dropdownTextContrast(rgb(field.style.color), [255, 255, 255])).toBeGreaterThanOrEqual(4.5);
    expect(field.style.backgroundColor).toBe('');
    stylesheet.textContent = '.native-select { color: rgb(255, 255, 255); background-color: rgb(0, 0, 0); }';
    await waitFor(() => expect(field.style.color).toBe(''));
    view.unmount();
    expect(ref.current).toBeNull();
    stylesheet.remove();
});

it('owns only visible property controls and matching rich-text portals, restoring removed fields', async () => {
    vi.spyOn(HTMLElement.prototype,'getClientRects').mockImplementation(function(this:HTMLElement) { const rects = this.hasAttribute('data-zero') ? [] : [new DOMRect(0,0,200,30)]; return Object.assign(rects,{item:(index:number)=>rects[index] ?? null}); });
    vi.spyOn(HTMLElement.prototype,'getBoundingClientRect').mockImplementation(function(this:HTMLElement) { return new DOMRect(0,this.hasAttribute('data-offscreen')?2000:0,600,400); });
    function Host() { const ref=useRef<HTMLDivElement>(null);useEditorControlContrast(ref,'owned-portal');return <div ref={ref}><button className="btn btn-outline-primary">Native</button><button aria-label="Icon" /><details><summary className="editor-panel-header">Fields</summary></details><input aria-label="Name" placeholder="Name" /><input aria-label="File" type="file" /><div contentEditable suppressContentEditableWarning><button>Authored</button></div><button data-editor-contrast-owned="true">Preowned</button><button data-editor-contrast-owner="another">Other owner</button><button data-zero>Hidden</button><button data-offscreen>Outside</button><div className="content-authoring-canvas"><button>Canvas text</button></div><div className="simulator-app-page"><button>Device action</button></div></div>; }
    const view=render(<Host />);
    const native=screen.getByRole('button',{name:'Native'});
    expect(native).toHaveAttribute('data-editor-contrast-owner');
    expect(native).toHaveClass('editor-readable-button');
    for(const name of ['Authored','Preowned','Hidden','Outside','Canvas text','Device action']) expect(screen.getByRole('button',{name})).not.toHaveAttribute('data-editor-contrast-owner');
    const popup=document.createElement('div');popup.className='mdxeditor-popup-container owned-portal';popup.innerHTML='<button>Portal action</button>';document.body.append(popup);
    await waitFor(()=>expect(popup.firstChild).toHaveAttribute('data-editor-contrast-owner'));
    const other=document.createElement('div');other.className='mdxeditor-popup-container unrelated';other.innerHTML='<button>Unrelated</button>';document.body.append(other);
    fireEventForContrast(native);
    native.classList.remove('editor-readable-button');
    await waitFor(()=>expect(native).toHaveClass('editor-readable-button'));
    native.remove();
    await waitFor(()=>expect(native).not.toHaveAttribute('data-editor-contrast-owner'));
    expect(native).not.toHaveClass('editor-readable-button');
    popup.setAttribute('data-state','open');
    await waitFor(()=>expect(popup.firstChild).toHaveAttribute('data-editor-contrast-owner'));
    popup.remove();
    view.unmount();other.remove();
});
function fireEventForContrast(node:HTMLElement) { node.dispatchEvent(new Event('input',{bubbles:true}));window.dispatchEvent(new Event('resize')); }

it('leaves native property fields usable when canvas sampling is unavailable', () => {
    vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(null);
    vi.spyOn(HTMLElement.prototype,'getClientRects').mockReturnValue(Object.assign([new DOMRect(0,0,100,20)],{item:()=>new DOMRect(0,0,100,20)}));
    function Host() {const ref=useRef<HTMLDivElement>(null);useEditorControlContrast(ref);return <div ref={ref}><input aria-label="Native field" defaultValue="Draft" /></div>;}
    render(<Host />);
    expect(screen.getByRole('textbox')).toHaveValue('Draft');
    expect(screen.getByRole('textbox')).not.toHaveAttribute('data-editor-contrast-owner');
});

it('uses the painted background when link buttons omit hover and active fill tokens', () => {
    document.body.style.backgroundColor = 'rgb(33, 37, 41)';
    render(<ReadableDropdownToggle ref={node => {
        if (!node) return;
        node.style.color = 'rgb(255, 255, 255)';
        node.style.backgroundColor = 'transparent';
        for (const state of ['', '-hover', '-active']) {
            node.style.setProperty(`--bs-btn${state}-color`, 'rgb(255, 255, 255)');
        }
    }}>Data</ReadableDropdownToggle>);
    const toggle = screen.getByRole('button', {name: 'Data'});
    for (const state of ['', '-hover', '-active']) {
        expect(dropdownTextContrast(rgb(toggle.style.getPropertyValue(`--bs-btn${state}-color`)), [33, 37, 41])).toBeGreaterThanOrEqual(4.5);
        expect(toggle.style.getPropertyValue(`--bs-btn${state}-bg`)).toBe('');
    }
});
