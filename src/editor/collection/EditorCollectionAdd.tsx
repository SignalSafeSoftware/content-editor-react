import { EditorActionIcon } from '../chrome/EditorActionIcon';

/** The page/slide panel owns the command; the shared button owns its presentation. */
export function EditorCollectionAdd({ label, disabled, onAdd }: Readonly<{
    label: string;
    disabled: boolean;
    onAdd: () => void;
}>) {
    return <button type="button" className="editor-icon-action editor-collection-add" aria-label={label} title={label} disabled={disabled}
        onClick={event => { event.preventDefault(); onAdd(); }}><EditorActionIcon action="add" /></button>;
}
