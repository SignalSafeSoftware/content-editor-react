import type { BootstrapPropertyValue } from '../../blocks/bootstrap/bootstrapRegistry';
export type SpacingValue = string | number | null;
export function isSpacingValue(value: unknown): value is SpacingValue {
    return value === null || typeof value === 'string' || typeof value === 'number';
}
export type SpacingKind = 'margin' | 'padding';
const SIDES = ['Top', 'End', 'Bottom', 'Start'] as const;
const LENGTH = /^(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem|em|%)(?![\s\S])/;
export function parseSpacing(
    text: string,
    kind: SpacingKind
):
    | { success: true; patch: Readonly<Record<string, BootstrapPropertyValue>> }
    | { success: false; error: string } {
    let tokens = ['default'];
    if (text.trim()) {
        tokens = text.includes(',')
            ? text.split(',').map((part) => part.trim())
            : text.trim().split(/\s+/);
    }
    if (
        tokens.length > 4 ||
        tokens.some((token) => !/^[0-5]$/.test(token) && token !== 'default' && !LENGTH.test(token))
    )
        return {
            success: false,
            error: 'Enter 1–4 values: Bootstrap levels 0–5, lengths in px/rem/em/%, or default.',
        };
    const [top, end = top, bottom = top, start = end] = tokens;
    const values = [top, end, bottom, start];
    return {
        success: true,
        patch: Object.fromEntries(
            SIDES.map((side, index) => {
                const value = values[index];
                let spacing: BootstrapPropertyValue = value;
                if (value === 'default') spacing = null;
                else if (/^[0-5]$/.test(value)) spacing = Number(value);
                return [`${kind}${side}`, spacing];
            })
        ),
    };
}
export function formatSpacing(values: readonly SpacingValue[]): string {
    if (!values.every(isSpacingValue))
        throw new TypeError('Spacing values must be strings, numbers or null.');
    if (values.every((value) => value === null)) return '';
    const [top, end, bottom, start] = values.map((value) =>
        value === null ? 'default' : String(value)
    );
    if (top === end && top === bottom && top === start) return top ?? '';
    if (top === bottom && end === start) return `${top}, ${end}`;
    if (end === start) return `${top}, ${end}, ${bottom}`;
    return `${top}, ${end}, ${bottom}, ${start}`;
}
