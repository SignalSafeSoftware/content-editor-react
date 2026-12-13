import { expect, type Locator } from '@playwright/test';
import { dropdownTextContrast } from "../../../src/appearance/contrast/dropdownContrast";

/** Measure the native SVG after theme filters and opacity, against its painted surface. */
export async function expectReadableControlIcon(control: Locator) {
    const colors = await control.evaluate((element) => {
        const style = getComputedStyle(element);
        const url = /url\((["']?)(data:image\/svg\+xml,[\s\S]*?)\1\)/.exec(
            style.backgroundImage
        )?.[2];
        if (!url) return null;
        const svg = decodeURIComponent(url.slice(url.indexOf(',') + 1));
        const ink = /(?:fill|stroke)=(["'])(#[\da-f]{3,8}|white|black|rgb\([^)]+\))\1/i.exec(
            svg
        )?.[2];
        if (!ink) throw new Error('Unmeasurable native control SVG');
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        if (!context) throw new Error('Missing icon measurement canvas');
        const rgb = (color: string, filter = 'none') => {
            context.clearRect(0, 0, 1, 1);
            context.filter = filter;
            context.fillStyle = color;
            context.fillRect(0, 0, 1, 1);
            return Array.from(context.getImageData(0, 0, 1, 1).data);
        };
        const mix = (front: number[], back: number[], alpha = (front[3] ?? 255) / 255) =>
            [0, 1, 2]
                .map((i) => (front[i] ?? 0) * alpha + (back[i] ?? 0) * (1 - alpha))
                .concat(255);
        const ancestors: Element[] = [];
        for (let node: Element | null = element; node; node = node.parentElement)
            ancestors.unshift(node);
        const bg = ancestors.reduce(
            (back, node) => mix(rgb(getComputedStyle(node).backgroundColor), back),
            [255, 255, 255, 255]
        );
        const fg = mix(rgb(ink, style.filter), bg, Number(style.opacity));
        return {
            opacity: style.opacity,
            filter: style.filter,
            ink,
            html: element.outerHTML,
            fg: [fg[0], fg[1], fg[2]] as const,
            bg: [bg[0], bg[1], bg[2]] as const,
        };
    });
    if (colors)
        expect(
            dropdownTextContrast(colors.fg, colors.bg),
            JSON.stringify(colors)
        ).toBeGreaterThanOrEqual(3);
}
