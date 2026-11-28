import {useEditorControlContrast} from './useEditorControlContrast';
import { EditorStatusBarContext } from './EditorStatusBarContext';
import { EditorLayoutMenu, type EditorSiteTheme } from './EditorLayoutMenu';
import { createPortal } from 'react-dom';
import { useId, useLayoutEffect, useState, useRef, useCallback, type HTMLAttributes } from 'react';

/** Keeps disclosure controls mounted while each sidebar and its editing state stay intact. */
export function EditorSidebarLayout({ children, className = '', showRight = true, controlsTarget, siteTheme, ...attributes }: HTMLAttributes<HTMLDivElement> & {showRight?: boolean; controlsTarget?: HTMLElement | null; siteTheme?: EditorSiteTheme}) {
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
        const measure = () => setStatusHeight(statusTarget.getBoundingClientRect().height);
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(statusTarget);
        return () => observer.disconnect();
    }, [statusTarget]);
    return <EditorStatusBarContext.Provider value={statusTarget}><div {...attributes} ref={contrast} id={id} className={className} data-left-collapsed={!left} data-right-collapsed={!showRight || !right}>
        {controlsTarget && createPortal(<EditorLayoutMenu compact site={siteTheme} panels={{left, right, showRight, controls: id, toggleLeft: () => setLeft(value => !value), toggleRight: () => setRight(value => !value)}} />, controlsTarget)}
        {children}
    </div>
        <div aria-hidden="true" style={{height: statusHeight}} />
        <footer ref={setStatus} className="editor-page-statusbar" />
    </EditorStatusBarContext.Provider>;
}
