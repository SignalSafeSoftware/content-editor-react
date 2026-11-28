export type DropdownRgb = readonly [number, number, number];
const MINIMUM_TEXT_CONTRAST = 4.5;
const COLOR_SEARCH_STEPS = 12;
const BLACK: DropdownRgb = [0, 0, 0];
const WHITE: DropdownRgb = [255, 255, 255];
function luminance(color: DropdownRgb): number {
    const linear = (value: number) => {
        const channel = value / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    };
    return linear(color[0]) * 0.2126 + linear(color[1]) * 0.7152 + linear(color[2]) * 0.0722;
}
export function dropdownTextContrast(a: DropdownRgb, b: DropdownRgb): number {
    const first = luminance(a), second = luminance(b);
    return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}
export function mixDropdownColor(front: DropdownRgb, back: DropdownRgb, amount: number): DropdownRgb {
    const channel = (index: 0 | 1 | 2) => Math.round(front[index] * amount + back[index] * (1 - amount));
    return [channel(0), channel(1), channel(2)];
}
/** Preserve theme ink when readable; otherwise make the smallest change toward black or white. */
export function readableDropdownColor(foreground: DropdownRgb, background: DropdownRgb, minimumContrast = MINIMUM_TEXT_CONTRAST): DropdownRgb | null {
    if (dropdownTextContrast(foreground, background) >= minimumContrast) return null;
    const target = dropdownTextContrast(BLACK, background) > dropdownTextContrast(WHITE, background) ? BLACK : WHITE;
    let low = 0, high = 1;
    for (let step = 0; step < COLOR_SEARCH_STEPS; step++) {
        const middle = (low + high) / 2;
        if (dropdownTextContrast(mixDropdownColor(target, foreground, middle), background) >= minimumContrast) high = middle;
        else low = middle;
    }
    return mixDropdownColor(target, foreground, high);
}
