import { useEffect, useState } from 'react';
import { isEditorColorMode, type EditorColorMode } from './editorThemes';

/** Native, keyboard-accessible mode control shared by site and canvas toolbars. */
export function ColorModeSelect({ label, value, onChange, disabled = false }: Readonly<{ label: string; value: EditorColorMode; onChange: (mode: EditorColorMode) => void; disabled?: boolean }>) {
    return <select aria-label={label} title={label} className="form-select form-select-sm w-auto" value={value} disabled={disabled} onChange={event => {
        if (isEditorColorMode(event.currentTarget.value)) onChange(event.currentTarget.value);
    }}><option value="light">Light</option><option value="dark">Dark</option></select>;
}

export function useSiteColorMode(storageKey: string) {
    const [mode, setMode] = useState<EditorColorMode>(() => {
        try { const saved = localStorage.getItem(storageKey); return saved && isEditorColorMode(saved) ? saved : 'light'; }
        catch { return 'light'; }
    });
    useEffect(() => {
        try { localStorage.setItem(storageKey, mode); }
        catch { /* Browser storage is optional for editing. */ }
    }, [storageKey, mode]);
    return [mode, setMode] as const;
}
