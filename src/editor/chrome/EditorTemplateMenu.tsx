import type { ReactNode } from 'react';
import { Dropdown } from 'react-bootstrap';
import { ReadableDropdownSurface } from '../../appearance/contrast/ReadableDropdownSurface';
import { ReadableDropdownToggle } from '../../appearance/contrast/ReadableDropdownToggle';
import { EditorActionIcon } from './EditorActionIcon';

export type EditorTemplateChoice = Readonly<{id: string; label: string; icon?: ReactNode; disabled?: boolean; onSelect: () => void}>;
export function EditorTemplateMenu({items, children}: Readonly<{items: readonly EditorTemplateChoice[]; children?: ReactNode}>) {
    return <Dropdown>
        <Dropdown.Toggle as={ReadableDropdownToggle} variant="outline-secondary" size="sm" aria-label="Templates" title="Templates"><EditorActionIcon action="templates" /></Dropdown.Toggle>
        <Dropdown.Menu as={ReadableDropdownSurface} role="menu" aria-label="Templates">
            {items.map(item => <Dropdown.Item key={item.id} role="menuitem" {...(item.disabled === undefined ? {} : { disabled: item.disabled })} as="button" type="button" onClick={item.onSelect}>
                {item.icon && <span className="me-2" aria-hidden="true">{item.icon}</span>}{item.label}
            </Dropdown.Item>)}
            {children}
        </Dropdown.Menu>
    </Dropdown>;
}
