import { useContext, useState, type ReactNode } from 'react';
import { Button, Modal } from 'react-bootstrap';
import { createPortal } from 'react-dom';
import { EditorActionIcon } from '../chrome/EditorActionIcon';
import { EditorToolbarTargetContext } from '../chrome/EditorToolbarTargetContext';

export function ContentKeyboardHelp({ children, active = true }: Readonly<{ children?: ReactNode; active?: boolean }>) {
    const [open, setOpen] = useState(false);
    const target = useContext(EditorToolbarTargetContext);
    const content = <>
        <Button size="sm" variant="outline-secondary" onClick={() => setOpen(true)} aria-label="Keyboard shortcuts" title="Keyboard shortcuts"><EditorActionIcon action="keyboard" /></Button>
        <Modal show={active && open} restoreFocus={active} onHide={() => setOpen(false)} aria-labelledby="content-keyboard-title" centered scrollable>
            <Modal.Header closeButton><Modal.Title id="content-keyboard-title">Keyboard shortcuts</Modal.Title></Modal.Header>
            <Modal.Body><p>When a component is focused in the outline or canvas:</p><dl>
                <dt>↑ / ↓ · Home / End</dt><dd>Select the previous, next, first or last visible component.</dd>
                <dt>← / →</dt><dd>Collapse or expand a container; select its parent or first child.</dd>
                <dt>Escape</dt><dd>Select its parent, or return to content properties.</dd>
                <dt>Enter / F2</dt><dd>Edit text or focus the component properties.</dd>
                <dt>Delete / Backspace</dt><dd>Remove the selected component and its children. Undo restores it.</dd>
                <dt>Ctrl / ⌘ + D</dt><dd>Duplicate the focused component and its children.</dd>
                <dt>Alt + ↑ / ↓</dt><dd>Reorder within the same container.</dd>
            </dl>{children}<p>Text and form fields keep their normal editing keys. Escape exits inline editing and returns focus to the component.</p></Modal.Body>
            <Modal.Footer><Button onClick={() => setOpen(false)}>Close</Button></Modal.Footer>
        </Modal>
    </>;
    if (target === undefined) return content;
    return target ? createPortal(content, target) : null;
}
