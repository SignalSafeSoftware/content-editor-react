import { Dropdown } from 'react-bootstrap';
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { EditorCanvasSettings } from './EditorCanvasSettings';
import { EditorActionIcon } from './EditorActionIcon';
import { ReadableDropdownToggle } from './ReadableDropdownToggle';
import { ReadableDropdownSurface } from './ReadableDropdownSurface';

const CanvasMenuSurface = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof ReadableDropdownSurface>>(function CanvasMenuSurface(props, ref) {
    return createPortal(<ReadableDropdownSurface {...props} ref={ref} />, document.body);
});

/** Canvas preferences stay with the canvas and never change document settings. */
export function EditorCanvasMenu({fallbackWidth}: Readonly<{fallbackWidth?: ReactNode}>) {
    return <Dropdown autoClose="outside" className="editor-canvas-menu">
        <Dropdown.Toggle as={ReadableDropdownToggle} variant="outline-secondary" size="sm" aria-label="Canvas settings" title="Canvas settings"><EditorActionIcon action="canvas" /></Dropdown.Toggle>
        <Dropdown.Menu as={CanvasMenuSurface} align="end" popperConfig={{strategy: 'fixed', modifiers: [{name: 'preventOverflow', options: {altAxis: true, padding: 8, rootBoundary: 'viewport', tether: false}}]}} className="editor-canvas-menu-fields">
            <EditorCanvasSettings fallbackWidth={fallbackWidth} />
        </Dropdown.Menu>
    </Dropdown>;
}
