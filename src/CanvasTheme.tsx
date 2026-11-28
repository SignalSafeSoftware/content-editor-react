import { ColorModeSelect } from './ColorModeSelect';
import { loadCanvasPreferences, saveCanvasPreferences, type CanvasEditorKind } from './canvasPreferences';
import { createContext, useContext, useMemo, useState, useEffect, useCallback, type ReactNode } from 'react';
import { EDITOR_THEMES, isEditorTheme, editorColorScheme, type EditorColorMode, type EditorTheme } from './editorThemes';

type CanvasThemeState = Readonly<{ theme: EditorTheme; colorMode: EditorColorMode; setColorMode: (mode: EditorColorMode) => void; setTheme: (theme: EditorTheme) => void; width: number | null; setWidth: (width: number | null) => void }>;
const CanvasThemeContext = createContext<CanvasThemeState | null>(null);
export function CanvasThemeProvider({ children, editor }: Readonly<{ children: ReactNode; editor?: CanvasEditorKind }>) {
    const [preferences, setPreferences] = useState(() => loadCanvasPreferences(editor));
    const setTheme = useCallback((theme: EditorTheme) => setPreferences(previous => ({ ...previous, theme })), []);
    const setColorMode = useCallback((colorMode: EditorColorMode) => setPreferences(previous => ({ ...previous, colorMode })), []);
    const setWidth = useCallback((width: number | null) => {
        if (width !== null && (!Number.isInteger(width) || width < 240 || width > 7680)) return;
        setPreferences(previous => ({ ...previous, width }));
    }, []);
    useEffect(() => { if (editor) saveCanvasPreferences(editor, preferences); }, [editor, preferences]);
    const value = useMemo(() => ({ theme: preferences.theme, colorMode: preferences.colorMode, setColorMode, setTheme, width: preferences.width, setWidth }), [preferences, setTheme, setWidth, setColorMode]);
    return <CanvasThemeContext.Provider value={value}>{children}</CanvasThemeContext.Provider>;
}
export function useCanvasTheme() { return useContext(CanvasThemeContext); }
export function useCanvasThemeAttributes() {
    const state = useContext(CanvasThemeContext);
    return state ? { 'data-canvas-theme': state.theme, 'data-bs-theme': state.colorMode, 'data-editor-color-scheme': editorColorScheme(state.theme, state.colorMode) } as const : {};
}
export function CanvasThemeSelect() {
    const state = useContext(CanvasThemeContext);
    if (!state) return null;
    return <><select aria-label="Canvas theme" className="form-select form-select-sm w-auto" value={state.theme} onChange={event => {
        if (isEditorTheme(event.currentTarget.value)) state.setTheme(event.currentTarget.value);
    }}>{EDITOR_THEMES.map(theme => <option key={theme}>{theme}</option>)}</select><ColorModeSelect label="Canvas color mode" value={state.colorMode} onChange={state.setColorMode} /></>;
}
