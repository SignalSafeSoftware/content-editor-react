import { Dropdown } from 'react-bootstrap';
import { EditorActionIcon } from './EditorActionIcon';

export function EditorMenuChoice({ label, checked, onChange, radio = false, disabled = false, controls }: Readonly<{label: string; checked: boolean; onChange: () => void; radio?: boolean; disabled?: boolean; controls?: string}>) {
    return <Dropdown.Item as="button" role={radio ? 'menuitemradio' : 'menuitemcheckbox'} aria-checked={checked} aria-controls={controls} disabled={disabled} onClick={onChange}>
        <span className="d-inline-flex align-items-center gap-2"><span className="editor-menu-check" aria-hidden="true">{checked && <EditorActionIcon action="done" />}</span>{label}</span>
    </Dropdown.Item>;
}
