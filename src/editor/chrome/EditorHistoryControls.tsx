import { EditorActionIcon } from './EditorActionIcon';

/** One pair of command buttons preserves native disabled and keyboard behavior in both hosts. */
export function EditorHistoryControls({canUndo, canRedo, undo, redo, disabled = false}: Readonly<{
    canUndo: boolean; canRedo: boolean; undo: () => void; redo: () => void; disabled?: boolean;
}>) {
    return <>
        <button type="button" className="btn btn-sm btn-outline-secondary editor-command-icon" aria-label="Undo" title="Undo (Ctrl/⌘ Z)" disabled={disabled || !canUndo} onClick={undo}><EditorActionIcon action="undo" /></button>
        <button type="button" className="btn btn-sm btn-outline-secondary editor-command-icon" aria-label="Redo" title="Redo (Ctrl/⌘ Shift Z)" disabled={disabled || !canRedo} onClick={redo}><EditorActionIcon action="redo" /></button>
    </>;
}
