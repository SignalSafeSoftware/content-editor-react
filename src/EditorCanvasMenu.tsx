import { Dropdown } from 'react-bootstrap';
import { forwardRef, useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react';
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
    const [open, setOpen] = useState(false);
    const menu = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
        if (open) menu.current?.querySelector<HTMLElement>('select, input, textarea, button')?.focus({preventScroll: true});
    }, [open]);
    return <Dropdown show={open} onToggle={setOpen} autoClose="outside" className="editor-canvas-menu">
        <Dropdown.Toggle as={ReadableDropdownToggle} variant="outline-secondary" size="sm" aria-label="Canvas settings" title="Canvas settings"><EditorActionIcon action="canvas" /></Dropdown.Toggle>
        <Dropdown.Menu as={CanvasMenuSurface} ref={menu} align="end" popperConfig={{strategy: 'fixed', modifiers: [{name: 'preventOverflow', options: {altAxis: true, padding: 8, rootBoundary: 'viewport', tether: false}}]}} className="editor-canvas-menu-fields" onKeyDown={event => {
            if (event.key !== 'Escape' && event.key !== 'Tab' && event.target instanceof HTMLElement && event.target.closest('select, input, textarea')) event.stopPropagation();
        }}>
            <EditorCanvasSettings fallbackWidth={fallbackWidth} />
        </Dropdown.Menu>
    </Dropdown>;
}
