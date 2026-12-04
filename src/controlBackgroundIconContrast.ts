import {
    dropdownTextContrast,
    mixDropdownColor,
    readableDropdownColor,
    type DropdownRgb,
} from './dropdownContrast';

/** Keep Bootstrap's native check, switch and close geometry; repair only unreadable SVG ink. */
export function correctControlBackgroundIcon(
    element: HTMLElement,
    background: DropdownRgb,
    context: CanvasRenderingContext2D,
) {
    if (
        !element.matches('.btn-close, input.form-check-input') ||
        element.matches(':disabled')
    )
        return;
    const style = getComputedStyle(element);
    const match = /url\((["']?)(data:image\/svg\+xml,[\s\S]*?)\1\)/.exec(
        style.backgroundImage,
    );
    if (!match) return;
    let svg: string;
    try {
        svg = decodeURIComponent(match[2].slice(match[2].indexOf(',') + 1));
    } catch {
        return;
    }
    const ink = /(?:fill|stroke)=(["'])(#[\da-f]{3,8}|white|black)\1/i.exec(
        svg,
    )?.[2];
    if (!ink) return;
    const filtered = (
        value: string,
        opacity = Number(style.opacity),
    ): DropdownRgb => {
        context.clearRect(0, 0, 1, 1);
        context.filter = style.filter;
        context.fillStyle = value;
        context.fillRect(0, 0, 1, 1);
        const pixel = context.getImageData(0, 0, 1, 1).data;
        context.filter = 'none';
        return mixDropdownColor(
            [pixel[0], pixel[1], pixel[2]],
            background,
            opacity,
        );
    };
    const foreground = filtered(ink);
    if (dropdownTextContrast(foreground, background) >= 3) return;
    let replacement: DropdownRgb | null;
    if (style.filter === 'none' && Number(style.opacity) === 1)
        replacement = readableDropdownColor(foreground, background, 3);
    else
        replacement =
            dropdownTextContrast(filtered('#000'), background) >
            dropdownTextContrast(filtered('#fff'), background)
                ? [0, 0, 0]
                : [255, 255, 255];
    if (!replacement) return;
    const color = `rgb(${replacement.join(', ')})`;
    if (!ensureIconOpacity(element, color, background, filtered, Number(style.opacity))) return;
    const corrected = svg.replace(
        /((?:fill|stroke)=)(["'])(#[\da-f]{3,8}|white|black)\2/gi,
        (_match: string, prefix: string, quote: string) =>
            `${prefix}${quote}${color}${quote}`,
    );
    element.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(corrected)}")`;
}

function ensureIconOpacity(element: HTMLElement, color: string, background: DropdownRgb,
    filtered: (color: string, opacity?: number) => DropdownRgb, opacity: number): boolean {
    const insufficientContrast = dropdownTextContrast(filtered(color), background) < 3;
    if (!insufficientContrast) return true;

        if (dropdownTextContrast(filtered(color, 1), background) < 3) return false;
        let low = opacity,
            high = 1;
        for (let step = 0; step < 12; step++) {
            const middle = (low + high) / 2;
            if (dropdownTextContrast(filtered(color, middle), background) >= 3.05)
                high = middle;
            else low = middle;
        }
        element.style.opacity = String(high);
        return true;
}
