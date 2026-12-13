import { useContext, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { EditorStatusBarContext } from './EditorStatusBarContext';

/** Place selection controls in the page footer, retaining standalone canvas support. */
export function EditorStatusBar({children}: Readonly<{children: ReactNode}>) {
    const target = useContext(EditorStatusBarContext);
    if (target === undefined) return children;
    return target && children ? createPortal(children, target) : null;
}
