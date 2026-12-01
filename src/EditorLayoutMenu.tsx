import { EditorActionIcon } from './EditorActionIcon';
import { ReadableDropdownToggle } from './ReadableDropdownToggle';
import { ReadableDropdownSurface } from './ReadableDropdownSurface';
import { useState } from 'react';
import { Dropdown } from 'react-bootstrap';
import { EditorMenuChoice } from './EditorMenuChoice';
import { EditorSubmenu, useEditorSubmenus } from './EditorSubmenu';
import type { EditorColorMode } from './editorThemes';

export type EditorSiteTheme = Readonly<{themes: readonly string[]; theme: string; onThemeChange: (theme: string) => void; mode: EditorColorMode; onModeChange: (mode: EditorColorMode) => void; disabled?: boolean}>;
type PanelState = Readonly<{left: boolean; right: boolean; showRight: boolean; controls: string; toggleLeft: () => void; toggleRight: () => void}>;

export function EditorLayoutMenu({site, panels, compact = false}: Readonly<{site?: EditorSiteTheme; panels?: PanelState; compact?: boolean}>) {
    const [open, setOpen] = useState(false);
    const submenus = useEditorSubmenus();
    return <Dropdown show={open} onToggle={next => { setOpen(next); if (!next) submenus.reset(); }}>
        <Dropdown.Toggle as={ReadableDropdownToggle} size="sm" variant="outline-secondary" className={compact ? "editor-command-icon" : undefined} aria-label="Layout" title="Layout" disabled={site?.disabled}><EditorActionIcon action="layout" /></Dropdown.Toggle>
        <Dropdown.Menu as={ReadableDropdownSurface} role="menu" aria-label="Layout">
            {site && <><EditorSubmenu {...submenus.item('Theme')} label="Theme" menuLabel="Site theme" parentOpen={open}>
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
        </Dropdown.Menu>
    </Dropdown>;
}
