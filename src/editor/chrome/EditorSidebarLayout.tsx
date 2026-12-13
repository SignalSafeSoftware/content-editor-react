import { useCallback, useId, useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useEditorControlContrast } from '../../appearance/contrast/useEditorControlContrast';
import { EditorLayoutMenu, type EditorSiteTheme } from './EditorLayoutMenu';
import { EditorStatusBarContext } from './EditorStatusBarContext';
import { EditorToolbarTargetContext } from './EditorToolbarTargetContext';

/** Keeps disclosure controls mounted while each sidebar and its editing state stay intact. */
export function EditorSidebarLayout({ children, className = '', showRight = true, controlsTarget, siteTheme, layoutCanvas, layoutActions, ...attributes }: HTMLAttributes<HTMLDivElement> & {showRight?: boolean; controlsTarget?: HTMLElement | null; siteTheme?: EditorSiteTheme; layoutCanvas?: boolean; layoutActions?: ReactNode}) {
    const id = useId();
    const contrast=useRef<HTMLDivElement>(null);
    const statusContrast=useRef<HTMLElement | null>(null);
    useEditorControlContrast(contrast);useEditorControlContrast(statusContrast);
    const [left, setLeft] = useState(true);
    const [right, setRight] = useState(true);
    const [statusTarget, setStatusTarget] = useState<HTMLElement | null>(null);
    const setStatus=useCallback((node:HTMLElement|null)=>{statusContrast.current=node;setStatusTarget(node);},[]);
    const [statusHeight, setStatusHeight] = useState(0);
    useLayoutEffect(() => {
        if (!statusTarget) return;
        const measure = () => {
            const columns = contrast.current;
            const footer = statusContrast.current;
            if (!columns || !footer) return;
            const bounds = columns.getBoundingClientRect();
            const height = footer.getBoundingClientRect().height;
            setStatusHeight(height);
            footer.style.insetInlineStart = `calc(${bounds.left}px - var(--editor-status-inset, 0px))`;
            footer.style.insetInlineEnd = `calc(${Math.max(0, document.documentElement.clientWidth - bounds.right)}px - var(--editor-status-inset, 0px))`;
            columns.style.setProperty('--editor-available-height', `${Math.max(0, window.innerHeight - bounds.top - height)}px`);
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(statusTarget);
        // The unconditional columns div is attached during layout setup; queued measures guard refs above.
        const columns = contrast.current as HTMLDivElement;
        observer.observe(columns);
        if (columns.parentElement) observer.observe(columns.parentElement);
        window.addEventListener('resize', measure);
        return () => {
            observer.disconnect();
            window.removeEventListener('resize', measure);
        };
    }, [statusTarget]);
    return <EditorToolbarTargetContext.Provider value={controlsTarget}><EditorStatusBarContext.Provider value={statusTarget}><div {...attributes} ref={contrast} id={id} className={className} data-left-collapsed={!left} data-right-collapsed={!showRight || !right}>
        {controlsTarget && createPortal(<EditorLayoutMenu compact {...(siteTheme === undefined ? {} : { site: siteTheme })} {...(layoutCanvas === undefined ? {} : { canvas: layoutCanvas })} panels={{left, right, showRight, controls: id, toggleLeft: () => setLeft(value => !value), toggleRight: () => setRight(value => !value)}}>{layoutActions}</EditorLayoutMenu>, controlsTarget)}
        {children}
    </div>
        <div className="editor-page-status-spacer" aria-hidden="true" style={{height: statusHeight}} />
        <footer ref={setStatus} className="editor-page-statusbar" />
    </EditorStatusBarContext.Provider></EditorToolbarTargetContext.Provider>;
}
