import type { ReactNode } from 'react';
import { useRef } from 'react';
import { useEditorControlContrast } from '../../appearance/contrast/useEditorControlContrast';

/** Both authoring hosts use one command layout and native theme styling. */
export function EditorCommandBar({title, label, children}: Readonly<{title: string; label: string; children: ReactNode}>) {
    const contrast=useRef<HTMLDivElement>(null);
    useEditorControlContrast(contrast);
    return <div ref={contrast} className="content-editor-toolbar" role="toolbar" aria-label={label}>
        <h2 className="content-editor-title">{title}</h2>
        <div className="content-editor-actions">{children}</div>
    </div>;
}
