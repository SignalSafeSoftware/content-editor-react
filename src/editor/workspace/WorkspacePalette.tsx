import type { ComponentProps } from 'react';
import { Button, Modal } from 'react-bootstrap';
import { ComponentPicker } from '../palette/ComponentPicker';
/** Palette dialog owns its focus lifecycle; the workspace supplies insertion policy and commands. */
export function WorkspacePalette({ show, titleId, onHide, onExited, picker }: Readonly<{
    show: boolean;
    titleId: string;
    onHide: () => void;
    onExited: () => void;
    picker: ComponentProps<typeof ComponentPicker<string>>;
}>) {
    return <Modal show={show} restoreFocus={false} onExited={onExited} onHide={onHide} aria-labelledby={titleId} size="lg" scrollable centered>
        <Modal.Header closeButton><Modal.Title id={titleId}>Add element</Modal.Title></Modal.Header>
        <Modal.Body className="component-picker-body">
            <p>Select an owning component to add its parts. Compound components include starter content.</p>
            <ComponentPicker<string> {...picker} />
        </Modal.Body>
        <Modal.Footer><Button type="button" variant="secondary" onClick={onHide}>Cancel</Button></Modal.Footer>
    </Modal>;
}
