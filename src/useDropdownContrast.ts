import { correctControlBackgroundIcon } from './controlBackgroundIconContrast';
import {
    useCallback,
    useLayoutEffect,
    useImperativeHandle,
    useRef,
    type ForwardedRef,
    type RefObject,
} from 'react';
import {
    mixDropdownColor,
    readableDropdownColor,
    type DropdownRgb,
} from './dropdownContrast';

export function useDropdownElementRef<T extends HTMLElement>(
    forwardedRef: ForwardedRef<T>,
) {
    const element = useRef<T | null>(null);
    useImperativeHandle<T | null, T | null>(forwardedRef, () => element.current);
    const ref = useCallback((node: T | null) => { element.current = node; }, []);
    return { element, ref };
}

export type ControlContrastStates = readonly [
    readonly [string, string, number?],
    ...(readonly [string, string, number?])[],
];

/** One contrast observer is shared by React controls and existing property-field DOM. */
export function observeControlContrast(
    menu: HTMLElement,
    states: ControlContrastStates,
) {
    if (typeof CanvasRenderingContext2D === 'undefined') return;
    const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    if (!context) return;
    const properties = [
        ...states.map(([property]) => property),
        '--editor-placeholder-color',
        '--editor-file-button-color',
        'background-image',
        'opacity',
    ];
    const originals = properties.map((property) => ({
        property,
        value: menu.style.getPropertyValue(property),
        priority: menu.style.getPropertyPriority(property),
    }));
    const restore = () => {
        menu.removeAttribute('data-editor-placeholder-adjusted');
        menu.removeAttribute('data-editor-file-button-adjusted');
        originals.forEach(({ property, value, priority }) => {
            if (value) menu.style.setProperty(property, value, priority);
            else menu.style.removeProperty(property);
        });
    };
    const color = (css: string, background: DropdownRgb): DropdownRgb => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = css;
        context.fillRect(0, 0, 1, 1);
        const pixel = context.getImageData(0, 0, 1, 1).data;
        return mixDropdownColor(
            [pixel[0], pixel[1], pixel[2]],
            background,
            pixel[3] / 255,
        );
    };
    const measure = () => {
        restore();
        let surface: DropdownRgb = [255, 255, 255];
        const ancestors: Element[] = [];
        for (
            let node: Element | null = menu.parentElement;
            node;
            node = node.parentElement
        )
            ancestors.unshift(node);
        for (const node of ancestors)
            surface = color(getComputedStyle(node).backgroundColor, surface);
        const sample = (property: string, fallback: 'color' | 'backgroundColor') => {
            const style = getComputedStyle(menu);
            const value = style.getPropertyValue(property).trim();
            if (!value) return style[fallback];
            return value.toLowerCase() === 'currentcolor' ? style.color : value;
        };
        surface = color(sample(states[0][1], 'backgroundColor'), surface);
        for (const [ink, fill, minimumContrast] of states) {
            const background = color(sample(fill, 'backgroundColor'), surface);
            const foreground = color(sample(ink, 'color'), background);
            const corrected = readableDropdownColor(
                foreground,
                background,
                minimumContrast,
            );
            if (corrected)
                menu.style.setProperty(ink, `rgb(${corrected.join(', ')})`);
        }
        const pseudoInk = (
            pseudo: string,
            property: string,
            attribute: string,
        ) => {
            const style = getComputedStyle(menu, pseudo);
            const background = color(style.backgroundColor, surface);
            const foreground = mixDropdownColor(
                color(style.color, background),
                background,
                Number(style.opacity),
            );
            const corrected = readableDropdownColor(foreground, background);
            if (corrected) {
                menu.style.setProperty(
                    property,
                    `rgb(${corrected.join(', ')})`,
                );
                menu.setAttribute(attribute, 'true');
            }
        };
        if (menu.matches('input[placeholder], textarea[placeholder]'))
            pseudoInk(
                '::placeholder',
                '--editor-placeholder-color',
                'data-editor-placeholder-adjusted',
            );
        if (menu.matches('input[type="file"]'))
            pseudoInk(
                '::file-selector-button',
                '--editor-file-button-color',
                'data-editor-file-button-adjusted',
            );
        correctControlBackgroundIcon(menu, surface, context);
    };
    measure();
    let frame = 0;
    const observer = new MutationObserver(() => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(measure);
    });
    observer.observe(menu, {
        attributes: true,
        attributeFilter: [
            'class',
            'disabled',
            'aria-disabled',
            'readonly',
            'aria-invalid',
            'placeholder',
            'checked',
        ],
    });
    for (
        let parent = menu.parentElement;
        parent;
        parent = parent.parentElement
    ) {
        if (parent instanceof HTMLFieldSetElement)
            observer.observe(parent, {
                attributes: true,
                attributeFilter: ['disabled'],
            });
    }
    observer.observe(document.head, {
        subtree: true,
        childList: true,
        characterData: true,
    });
    observer.observe(document.documentElement, {
        subtree: true,
        attributes: true,
        attributeFilter: [
            'data-bs-theme',
            'data-canvas-theme',
            'data-editor-color-scheme',
        ],
    });
    return {
        refresh: measure,
        dispose: () => {
            observer.disconnect();
            cancelAnimationFrame(frame);
            restore();
        },
    };
}

/** Adjust insufficient ink contrast without replacing Bootstrap's surfaces or focus treatment. */
export function useDropdownContrast(
    element: RefObject<HTMLElement | null>,
    active: boolean,
    states: ControlContrastStates,
) {
    useLayoutEffect(() => {
        if (!element.current || !active) return;
        return observeControlContrast(element.current, states)?.dispose;
    }, [active, element, states]);
}
