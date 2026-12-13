import { ReadableButton } from '../../appearance/contrast/ReadableButton';
import { EditorActionIcon } from './EditorActionIcon';

/** Preview is a mode toggle with the same wording and accessibility in every host. */
export function EditorPreviewToggle({ preview, onChange, disabled = false }: Readonly<{
    preview: boolean;
    onChange: (preview: boolean) => void;
    disabled?: boolean;
}>) {
    return <ReadableButton type="button" className="btn btn-sm btn-outline-secondary" aria-label={preview ? 'Back to editing' : 'Preview'} title={preview ? 'Back to editing' : 'Preview'} aria-pressed={preview} disabled={disabled} onClick={() => onChange(!preview)}><EditorActionIcon action={preview ? 'edit' : 'preview'} /></ReadableButton>;
}
