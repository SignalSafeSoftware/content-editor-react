import { useLayoutEffect, useRef, type ReactNode, type Ref } from 'react';
import { useCanvasTheme } from '../../appearance/CanvasTheme';
import { nestedComponentLabel } from '../outline/nestedComponentLabel';
import { ComponentPickerIcon } from '../palette/ComponentPickerIcon';

export function EditorCanvasToolbar({ title, selectedId, path, onSelect, viewport, actions, rootButtonRef, readOnly = false, label = 'Component selection' }: Readonly<{
    rootButtonRef?: Ref<HTMLButtonElement>;
    readOnly?: boolean;
    title: string;
    selectedId: string;
    path: readonly Readonly<{ id: string; label: string; type?: string }>[];
    onSelect: (id: string) => void;
    viewport: ReactNode;
    actions: ReactNode;
    label?: string;
}>) {
    const nav = useRef<HTMLElement>(null);
    const keyboardSelection = useRef<string | undefined>(undefined);
    useLayoutEffect(() => {
        const target = keyboardSelection.current;
        keyboardSelection.current = undefined;
        if (target === selectedId) {nav.current?.querySelector<HTMLButtonElement>('button[aria-current]')?.focus({preventScroll: true});}
    }, [selectedId]);
    const canvasPreferences = useCanvasTheme();
    const namedPath = path.map((item, index) => ({ ...item, shortLabel: nestedComponentLabel(item.label, path.slice(0, index).map(ancestor => ancestor.label)) }));
    const hiddenPath = namedPath.length > 3 ? namedPath.slice(0, -2) : [];
    const visiblePath = hiddenPath.length ? namedPath.slice(-2) : namedPath;
    const pathButton = (item: Readonly<{ id: string; label: string; type?: string; shortLabel?: string }>) => <button ref={item.id === '' ? rootButtonRef : undefined} type="button" className="editor-path-link" disabled={readOnly}
        title={item.label} aria-label={item.label} aria-current={item.id === selectedId ? 'location' : undefined} onClick={event => { if (event.detail === 0) {keyboardSelection.current = item.id;} onSelect(item.id); }}>
        {item.type && <span className="content-outline-icon"><ComponentPickerIcon type={item.type} /></span>}
        <span className="editor-path-label">{item.shortLabel ?? item.label}</span></button>;
    return <nav ref={nav} aria-label={label} className="editor-selection-toolbar editor-canvas-statusbar">
        <div className="editor-selection-path">
            {pathButton({ id: '', label: title })}
            {hiddenPath.length > 0 && <>
                <span aria-hidden="true">/</span>
                <details className="editor-path-ancestors">
                    <summary aria-label="Show ancestor components">…</summary>
                    <div className="editor-path-menu">{hiddenPath.map(item => <span key={item.id}>{pathButton(item)}</span>)}</div>
                </details>
            </>}
            {visiblePath.map(item => <span key={item.id} className="editor-path-item">
                <span aria-hidden="true">/</span>{pathButton(item)}
            </span>)}
        </div>
        {!canvasPreferences && <div className="editor-viewport">{viewport}</div>}
        {actions}
    </nav>;
}
