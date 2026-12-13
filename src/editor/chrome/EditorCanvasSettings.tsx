import { useId, useRef, type ReactNode } from 'react';
import { useCanvasTheme } from '../../appearance/CanvasTheme';
import { ReadableFormSelect } from '../../appearance/contrast/ReadableFormSelect';
import { useEditorControlContrast } from '../../appearance/contrast/useEditorControlContrast';
import { EDITOR_THEMES, isEditorTheme } from '../../appearance/editorThemes';
import { EDITOR_VIEWPORT_PRESETS } from './EditorViewportSelect';

/** Canvas preferences share persistence and fields across both editing hosts. */
export function EditorCanvasSettings({fallbackWidth}: Readonly<{fallbackWidth?: ReactNode}>) {
    const contrast=useRef<HTMLFieldSetElement>(null);
    useEditorControlContrast(contrast);
    const state = useCanvasTheme();
    const id = useId();
    if (!state) return <fieldset ref={contrast} className="editor-panel-fields border-0 m-0" aria-label="Canvas settings"><legend className="h6">Canvas</legend>{fallbackWidth}</fieldset>;
    const custom = state.width !== null && !EDITOR_VIEWPORT_PRESETS.some(item => item.width === state.width);
    return <fieldset ref={contrast} className="editor-panel-fields border-0 m-0" aria-label="Canvas settings">
        <legend className="h6">Canvas</legend>
        <label htmlFor={`${id}-theme`}>Theme
            <ReadableFormSelect id={`${id}-theme`} aria-label="Canvas theme" className="form-select" value={state.theme} onChange={event => { if (isEditorTheme(event.currentTarget.value)) state.setTheme(event.currentTarget.value); }}>
                {EDITOR_THEMES.map(theme => <option key={theme}>{theme}</option>)}
            </ReadableFormSelect>
        </label>
        <label htmlFor={`${id}-variant`}>Variant
            <ReadableFormSelect id={`${id}-variant`} aria-label="Canvas variant" className="form-select" value={state.colorMode} onChange={event => { const value = event.currentTarget.value; if (value === 'light' || value === 'dark') state.setColorMode(value); }}>
                <option value="light">Light</option><option value="dark">Dark</option>
            </ReadableFormSelect>
        </label>
        <label htmlFor={`${id}-width`}>Width
            <ReadableFormSelect id={`${id}-width`} aria-label="Canvas width" className="form-select" value={state.width ?? 'fluid'} onChange={event => state.setWidth(event.currentTarget.value === 'fluid' ? null : Number(event.currentTarget.value))}>
                <option value="fluid">Available</option>
                {EDITOR_VIEWPORT_PRESETS.map(item => <option key={item.width} value={item.width}>{item.label}</option>)}
                {custom && <option value={state.width}>Custom ({state.width}px)</option>}
            </ReadableFormSelect>
        </label>
    </fieldset>;
}
