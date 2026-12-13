import { useState, type ReactNode } from 'react';
import { Dropdown } from 'react-bootstrap';
import { useCanvasTheme } from '../../appearance/CanvasTheme';
import { ReadableDropdownSurface } from '../../appearance/contrast/ReadableDropdownSurface';
import { ReadableDropdownToggle } from '../../appearance/contrast/ReadableDropdownToggle';
import { EDITOR_THEMES, type EditorColorMode } from '../../appearance/editorThemes';
import { EditorActionIcon } from './EditorActionIcon';
import { EditorMenuChoice } from './EditorMenuChoice';
import { EditorSubmenu, useEditorSubmenus } from './EditorSubmenu';
import { EDITOR_VIEWPORT_PRESETS } from './EditorViewportSelect';

export type EditorSiteTheme = Readonly<{themes: readonly string[]; theme: string; onThemeChange: (theme: string) => void; mode: EditorColorMode; onModeChange: (mode: EditorColorMode) => void; disabled?: boolean}>;
type PanelState = Readonly<{left: boolean; right: boolean; showRight: boolean; controls: string; toggleLeft: () => void; toggleRight: () => void}>;

export function EditorLayoutMenu({site, panels, canvas, compact = false, children}: Readonly<{site?: EditorSiteTheme; panels?: PanelState; canvas?: boolean; compact?: boolean; children?: ReactNode}>) {
    const [open, setOpen] = useState(false);
    const submenus = useEditorSubmenus();
    const canvasTheme = useCanvasTheme();
    return <Dropdown autoClose={canvas ? 'outside' : true} show={open} onToggle={next => { setOpen(next); if (!next) submenus.reset(); }}>
        <Dropdown.Toggle as={ReadableDropdownToggle} size="sm" variant="outline-secondary" className={compact ? "editor-command-icon" : undefined} aria-label="Layout" title="Layout" disabled={site?.disabled}><EditorActionIcon action="layout" /></Dropdown.Toggle>
        <Dropdown.Menu as={ReadableDropdownSurface} role="menu" aria-label="Layout" onKeyDown={event => {
                if (event.key !== 'Escape' && event.key !== 'Tab' && event.target instanceof HTMLElement && event.target.closest('select, input, textarea')) event.stopPropagation();
            }}>
            {site && <><Dropdown.Header>Site</Dropdown.Header><EditorSubmenu {...submenus.item('Theme')} label="Theme" menuLabel="Site theme" parentOpen={open}>
                {site.themes.map(value => <EditorMenuChoice key={value} radio label={value.charAt(0).toUpperCase() + value.slice(1)} checked={site.theme === value} onChange={() => site.onThemeChange(value)} />)}
            </EditorSubmenu>
            <EditorSubmenu {...submenus.item('Variant')} label="Variant" menuLabel="Site variant" parentOpen={open}>
                <EditorMenuChoice radio label="Light" checked={site.mode === 'light'} onChange={() => site.onModeChange('light')} />
                <EditorMenuChoice radio label="Dark" checked={site.mode === 'dark'} onChange={() => site.onModeChange('dark')} />
            </EditorSubmenu></>}
            {panels && <EditorSubmenu {...submenus.item('Panels')} label="Panels" menuLabel="Panels" parentOpen={open}>
                <EditorMenuChoice label="Left sidebar" checked={panels.left} controls={panels.controls} onChange={panels.toggleLeft} />
                {panels.showRight && <EditorMenuChoice label="Right sidebar" checked={panels.right} controls={panels.controls} onChange={panels.toggleRight} />}
            </EditorSubmenu>}
            {canvas && canvasTheme && <><Dropdown.Divider /><Dropdown.Header>Canvas</Dropdown.Header>
                <EditorSubmenu {...submenus.item('Canvas theme')} label="Theme" toggleLabel="Canvas theme" menuLabel="Canvas theme" parentOpen={open}>
                    {EDITOR_THEMES.map(value => <EditorMenuChoice key={value} radio label={value} checked={canvasTheme.theme === value} onChange={() => canvasTheme.setTheme(value)} />)}
                </EditorSubmenu>
                <EditorSubmenu {...submenus.item('Canvas variant')} label="Variant" toggleLabel="Canvas variant" menuLabel="Canvas variant" parentOpen={open}>
                    <EditorMenuChoice radio label="Light" checked={canvasTheme.colorMode === 'light'} onChange={() => canvasTheme.setColorMode('light')} />
                    <EditorMenuChoice radio label="Dark" checked={canvasTheme.colorMode === 'dark'} onChange={() => canvasTheme.setColorMode('dark')} />
                </EditorSubmenu>
                <EditorSubmenu {...submenus.item('Canvas width')} label="Width" toggleLabel="Canvas width" menuLabel="Canvas width" parentOpen={open}>
                    <WidthChoices value={canvasTheme.width} onChange={canvasTheme.setWidth} />
                </EditorSubmenu>
            </>}
            {children && <><Dropdown.Divider />{children}</>}
        </Dropdown.Menu>
    </Dropdown>;
}

function WidthChoices({value, onChange}: Readonly<{value: number | null; onChange: (value: number | null) => void}>) {
    return <>
        <EditorMenuChoice radio label="Available" checked={value === null} onChange={() => onChange(null)} />
        {EDITOR_VIEWPORT_PRESETS.map(item => <EditorMenuChoice key={item.width} radio label={item.label} checked={value === item.width} onChange={() => onChange(item.width)} />)}
        {value !== null && !EDITOR_VIEWPORT_PRESETS.some(item => item.width === value) && <EditorMenuChoice radio label={`Custom (${value}px)`} checked onChange={() => onChange(value)} />}
    </>;
}
