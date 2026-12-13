import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Dropdown } from 'react-bootstrap';
import { ReadableDropdownSurface } from '../../appearance/contrast/ReadableDropdownSurface';

function nextMenuIndex(key: string, current: number, last: number): number | undefined {
    switch (key) {
        case 'Home': return 0;
        case 'End': return last;
        case 'ArrowDown': return Math.min(current + 1, last);
        case 'ArrowUp': return Math.max(current - 1, 0);
        default: return undefined;
    }
}

/** Native menu styling with explicit submenu keyboard navigation and viewport-aware positioning. */
export function EditorSubmenu({ label, menuLabel, toggleLabel, parentOpen, open, onToggle, children }: Readonly<{label: string; menuLabel: string; toggleLabel?: string; parentOpen: boolean; open: boolean; onToggle: (open: boolean) => void; children: ReactNode}>) {
    const toggle = useRef<HTMLButtonElement>(null);
    const menu = useRef<HTMLDivElement>(null);
    const focusFirst = useRef(false);
    useLayoutEffect(() => {
        if (open && focusFirst.current) {
            focusFirst.current = false;
            menu.current?.querySelector<HTMLElement>('.dropdown-item:not(.disabled)')?.focus();
        }
    }, [open]);
    function key(event: KeyboardEvent<HTMLElement>) {
        if (open && event.target instanceof HTMLElement && menu.current?.contains(event.target)) {
            const items = Array.from(menu.current.querySelectorAll<HTMLElement>('.dropdown-item:not(.disabled):not(:disabled)'));
            const next = nextMenuIndex(event.key, items.indexOf(event.target), items.length - 1);
            if (next !== undefined) { event.preventDefault(); event.stopPropagation(); items[next]?.focus(); }
        }
        if (open && (event.key === 'Escape' || event.key === 'ArrowLeft')) {
            event.preventDefault(); event.stopPropagation(); onToggle(false); toggle.current?.focus();
        }
    }
    return <Dropdown drop="start" show={open && parentOpen} onToggle={onToggle} className="editor-submenu" onKeyDown={key}>
        <Dropdown.Toggle ref={toggle} as="button" type="button" className="dropdown-item" role="menuitem" aria-label={toggleLabel} aria-haspopup="menu" onKeyDown={event => {
            if (event.key === 'ArrowRight') {
                event.preventDefault(); event.stopPropagation();
                if (open) menu.current?.querySelector<HTMLElement>('.dropdown-item:not(.disabled)')?.focus();
                else { focusFirst.current = true; onToggle(true); }
                return;
            }
            const items = Array.from(event.currentTarget.closest('.dropdown-menu')?.querySelectorAll<HTMLElement>(':scope > .editor-submenu > .dropdown-toggle') ?? []);
            const next = nextMenuIndex(event.key, items.indexOf(event.currentTarget), items.length - 1);
            if (next !== undefined) { event.preventDefault(); event.stopPropagation(); onToggle(false); items[next]?.focus(); }
        }}>{label}</Dropdown.Toggle>
        <Dropdown.Menu as={ReadableDropdownSurface} ref={menu} role="menu" aria-label={menuLabel} className="editor-choice-menu" popperConfig={{strategy: 'fixed', modifiers: [{name: 'preventOverflow', options: {rootBoundary: 'viewport', altAxis: true, padding: 8}}]}}>
            {open && parentOpen ? children : null}
        </Dropdown.Menu>
    </Dropdown>;
}

/** An editor menu has one active flyout; late close events cannot close its newly opened sibling. */
export function useEditorSubmenus() {
    const [active, setActive] = useState<string | null>(null);
    return {
        reset: () => setActive(null),
        item: (name: string) => ({
            open: active === name,
            onToggle: (next: boolean) => setActive(current => {
                if (next) return name;
                return current === name ? null : current;
            }),
        }),
    };
}
