import {
    useEffect,
    useState,
    useSyncExternalStore
} from 'react';
import {
    type OverlayTriggerProps
} from 'react-bootstrap';
import { useCanvasThemeAttributes } from '../../../appearance/CanvasTheme';
import { createExternalSnapshot } from '../../../internal/externalSnapshot';

export const CANVAS_OVERLAY_POSITION: NonNullable<OverlayTriggerProps['popperConfig']> = {
    modifiers: [
        {
            name: 'preventOverflow',
            options: { rootBoundary: 'viewport', altAxis: true, tether: false, padding: 8 },
        },
        {
            name: 'canvasResize',
            enabled: true,
            phase: 'afterWrite',
            fn: () => undefined,
            effect: ({ state, instance }) => {
                const reference = state.elements.reference;
                if (typeof ResizeObserver === 'undefined' || !(reference instanceof Element))
                    return;
                // Canvas presets and responsive containers can reflow a trigger
                // without a browser-window resize or a scroll event.
                const observer = new ResizeObserver(() => {
                    void instance.update();
                });
                for (const element of [
                    reference,
                    reference.closest('.content-authoring-canvas'),
                    reference.closest('.editor-canvas-scroll'),
                ]) {
                    if (element) observer.observe(element);
                }
                return () => observer.disconnect();
            },
        },
    ],
};

export function useOverlayPalette(enabled: boolean) {
    const attributes = useCanvasThemeAttributes();
    const {
        'data-canvas-theme': theme,
        'data-editor-color-scheme': colorScheme,
        'data-bs-theme': colorMode,
    } = attributes;
    const scoped = enabled && Boolean(theme);
    const [portal] = useState(() => createExternalSnapshot<HTMLDivElement | null>(null));
    const container = useSyncExternalStore(
        portal.subscribe,
        portal.getSnapshot,
        portal.getSnapshot,
    );
    useEffect(() => {
        if (!scoped) return;
        const element = document.createElement('div');
        document.body.appendChild(element);
        portal.set(element);
        return () => {
            element.remove();
            portal.set(null);
        };
    }, [scoped, portal]);
    useEffect(() => {
        if (!container || !theme) return;
        applyOverlayTheme(container, theme, colorMode, colorScheme);
    }, [container, theme, colorScheme, colorMode]);
    return { ...attributes, className: 'content-canvas-overlay', container };
}

export function applyOverlayTheme(container: HTMLElement, theme: string, colorMode: string, colorScheme: string) {
    container.className = `content-canvas-portal canvas-palette-${theme}`;
    container.dataset.canvasTheme = theme;
    container.dataset.bsTheme = colorMode;
    container.dataset.editorColorScheme = String(colorScheme);
}
