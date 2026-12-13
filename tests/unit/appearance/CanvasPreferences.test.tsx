import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { CanvasThemeProvider, CanvasThemeSelect, useCanvasTheme } from "../../../src/appearance/CanvasTheme";
import { canvasPreferencesKey, loadCanvasPreferences, type CanvasEditorKind } from "../../../src/appearance/canvasPreferences";
function Width() {
    const preferences = useCanvasTheme();
    return <><output>{preferences?.width ?? 'Available'}</output><button onClick={() => preferences?.setWidth(1200)}>Wide</button><button onClick={() => preferences?.setWidth(null)}>Available</button></>;
}
afterEach(() => { cleanup(); vi.restoreAllMocks(); localStorage.clear(); });
it.each<CanvasEditorKind>(['content','lesson'])('restores %s canvas choices without changing the other editor or site', editor => {
    localStorage.setItem('site-theme','Minty');
    const first=render(<CanvasThemeProvider editor={editor}><CanvasThemeSelect /><Width /></CanvasThemeProvider>);
    fireEvent.change(screen.getByRole('combobox',{name:'Canvas theme'}),{target:{value:'Darkly'}});
    fireEvent.click(screen.getByRole('button',{name:'Wide'}));
    first.unmount();
    render(<CanvasThemeProvider editor={editor}><CanvasThemeSelect /><Width /></CanvasThemeProvider>);
    expect(screen.getByRole('combobox',{name:'Canvas theme'})).toHaveValue('Darkly');
    expect(screen.getByRole('status')).toHaveTextContent('1200');
    expect(loadCanvasPreferences(editor==='content'?'lesson':'content')).toEqual({version:1,theme:'Sandstone',colorMode:'light',width:null});
    expect(localStorage.getItem('site-theme')).toBe('Minty');
    fireEvent.click(screen.getByRole('button',{name:'Available'}));
    expect(loadCanvasPreferences(editor).width).toBeNull();
});
it.each(['not-json',JSON.stringify({version:1,theme:'Unknown',width:1200}),JSON.stringify({version:1,theme:'Darkly',width:-1}),JSON.stringify({version:2,theme:'Darkly',width:1200})])('ignores invalid saved canvas preferences: %s', raw => {
    localStorage.setItem(canvasPreferencesKey('content'),raw);
    expect(loadCanvasPreferences('content')).toEqual({version:1,theme:'Sandstone',colorMode:'light',width:null});
});
it('keeps controls usable when preference storage is unavailable', () => {
    vi.spyOn(Storage.prototype,'getItem').mockImplementation(() => { throw new Error('Unavailable'); });
    vi.spyOn(Storage.prototype,'setItem').mockImplementation(() => { throw new Error('Unavailable'); });
    render(<CanvasThemeProvider editor="lesson"><CanvasThemeSelect /><Width /></CanvasThemeProvider>);
    fireEvent.change(screen.getByRole('combobox',{name:'Canvas theme'}),{target:{value:'Darkly'}});
    fireEvent.click(screen.getByRole('button',{name:'Wide'}));
    expect(screen.getByRole('combobox',{name:'Canvas theme'})).toHaveValue('Darkly');
    expect(screen.getByRole('status')).toHaveTextContent('1200');
});

it('migrates stored canvas preferences without losing the theme or width', () => {
    localStorage.setItem(canvasPreferencesKey('content'), JSON.stringify({ version: 1, theme: 'Flatly', width: 992 }));
    expect(loadCanvasPreferences('content')).toEqual({ version: 1, theme: 'Flatly', width: 992, colorMode: 'light' });
});
it.each<CanvasEditorKind>(['content', 'lesson'])('persists the %s color mode independently', editor => {
    const view = render(<CanvasThemeProvider editor={editor}><CanvasThemeSelect /></CanvasThemeProvider>);
    fireEvent.change(screen.getByRole('combobox', {name: 'Canvas color mode'}), {target: {value: 'dark'}});
    view.unmount();
    render(<CanvasThemeProvider editor={editor}><CanvasThemeSelect /></CanvasThemeProvider>);
    expect(screen.getByRole('combobox', {name: 'Canvas color mode'})).toHaveValue('dark');
    expect(loadCanvasPreferences(editor === 'content' ? 'lesson' : 'content').colorMode).toBe('light');
});
