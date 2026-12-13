import type { ReactNode } from 'react';
import { useRef } from 'react';
import { useEditorControlContrast } from '../../appearance/contrast/useEditorControlContrast';

/** Native disclosure semantics and one header/body layout in every editor. */
export function EditorPanel({ title, actions, children, fields = true, className = '', label }: Readonly<{
    title: ReactNode;
    actions?: ReactNode;
    children: ReactNode;
    fields?: boolean;
    className?: string;
    label?: string;
}>) {
    const contrast=useRef<HTMLDetailsElement>(null);
    useEditorControlContrast(contrast);
    return <details ref={contrast} className={`editor-panel ${className}`} open aria-label={label}>
        <summary className="editor-panel-header" onClick={event => {
            if (event.target instanceof Element && event.target.closest('button')) event.preventDefault();
        }}>
            <span className="editor-panel-title">{title}</span>
            {actions && <span className="panel-header-actions">{actions}</span>}
        </summary>
        <div className={`editor-panel-content${fields ? ' editor-panel-fields' : ''}`}>{children}</div>
    </details>;
}
