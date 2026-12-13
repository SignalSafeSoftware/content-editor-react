import type { CSSProperties } from "react";
import type { BootstrapPropertyDefinition, BootstrapPropertyValue } from "../../blocks/bootstrap/bootstrapRegistry";
import type { BootstrapProps } from "../../contracts/types.gen";
import { SLIDE_BREAKPOINTS, bootstrapSpacing } from "./responsiveLayout";
import { parseSpacing } from "./spacingShorthand";


type ResponsiveAppearance = Partial<Record<`display${typeof SLIDE_BREAKPOINTS[number]['suffix']}`, string | null | undefined>>
    & Partial<Record<`${'margin' | 'padding'}${Exclude<typeof SLIDE_BREAKPOINTS[number]['suffix'], ''>}`, string | null | undefined>>
    & Partial<{ [Key in 'overflow' | 'overflowX' | 'overflowY' | 'textDecoration']: CSSProperties[Key] | null | undefined }>
    & { objectPosition?: string | null | undefined; opacity?: number | null | undefined; minWidth?: string | null | undefined; maxWidth?: string | null | undefined; minHeight?: string | null | undefined; maxHeight?: string | null | undefined; flexGrow?: boolean | null | undefined; flexShrink?: boolean | null | undefined; alignSelf?: string | null | undefined; ariaLabel?: string | null | undefined };
type AppearanceStyleValue = string | number | undefined;

type AppearanceProps = Partial<Omit<BootstrapProps, 'alignment'>> & ResponsiveAppearance;

const choices = (values: readonly string[]) =>
    values.map((value) => ({ label: value, value }));
const select = (
    name: string,
    label: string,
    values: readonly string[],
): BootstrapPropertyDefinition => ({
    name,
    label,
    kind: "select",
    options: choices(values),
});
export const appearanceProperties: readonly BootstrapPropertyDefinition[] = [
    ...SLIDE_BREAKPOINTS.flatMap(({ suffix, css }) => [
        select(`display${suffix}`, `Display (${css})`, ['none', 'block', 'inline', 'inline-block', 'flex', 'inline-flex', 'grid']),
        ...(suffix ? ['margin', 'padding'].map(kind => ({ name: `${kind}${suffix}`, label: `${kind === 'margin' ? 'Margin' : 'Padding'} (${css})`, kind: 'text' as const })) : []),
    ]),
    ...['overflow', 'overflowX', 'overflowY'].map(name => select(name, name === 'overflow' ? 'Overflow' : `Overflow ${name.slice(-1).toLowerCase()}`, ['visible', 'hidden', 'auto', 'scroll'])),
    { name: 'opacity', label: 'Opacity (%)', kind: 'number', min: 0, max: 100, step: 1 },
    ...['minWidth', 'maxWidth', 'minHeight', 'maxHeight'].map(name => ({ name, label: name.replace(/([A-Z])/g, ' $1'), kind: 'text' as const })),
    select('textDecoration', 'Text decoration', ['none', 'underline', 'line-through']),
    select('objectPosition', 'Image position', ['center', 'top', 'bottom', 'left', 'right']),
    { name: 'flexGrow', label: 'Grow to available space', kind: 'boolean' },
    { name: 'flexShrink', label: 'Allow shrinking', kind: 'boolean' },
    select('alignSelf', 'Self alignment', ['auto', 'start', 'end', 'center', 'baseline', 'stretch']),
    { name: 'ariaLabel', label: 'Accessible label', kind: 'text' },

    select("background", "Background", [
        "primary",
        "secondary",
        "success",
        "danger",
        "warning",
        "info",
        "light",
        "dark",
        "body",
        "transparent",
    ]),
    ...["margin", "padding"].flatMap((prefix) =>
        ["Top", "Bottom", "Start", "End"].map((side) => ({
            name: `${prefix}${side}`,
            label: `${prefix === "margin" ? "Margin" : "Padding"} ${side.toLowerCase()}`,
            kind: "number" as const,
            min: 0,
            max: 5,
            step: 1,
        })),
    ),
    select("textColor", "Text color", [
        "primary",
        "secondary",
        "success",
        "danger",
        "warning",
        "info",
        "light",
        "dark",
        "body",
        "muted",
        "white",
    ]),
    {
        name: "fontSize",
        label: "Font size",
        kind: "number",
        min: 1,
        max: 6,
        step: 1,
    },
    {
        name: "displayHeading",
        label: "Display heading size",
        kind: "number",
        min: 1,
        max: 6,
        step: 1,
    },
    select("fontWeight", "Font weight", [
        "light",
        "normal",
        "medium",
        "semibold",
        "bold",
    ]),
    select("lineHeight", "Line height", ["1", "sm", "base", "lg"]),
    select("textTransform", "Text transform", [
        "lowercase",
        "uppercase",
        "capitalize",
    ]),
    select("textWrap", "Text wrapping", ["wrap", "nowrap", "break"]),
    select("border", "Border sides", [
        "all",
        "top",
        "bottom",
        "start",
        "end",
        "none",
    ]),
    select("borderColor", "Border color", [
        "primary",
        "secondary",
        "success",
        "danger",
        "warning",
        "info",
        "light",
        "dark",
    ]),
    {
        name: "borderWidth",
        label: "Border width",
        kind: "number",
        min: 1,
        max: 5,
        step: 1,
    },
    select("rounded", "Rounded corners", [
        "0",
        "1",
        "2",
        "3",
        "4",
        "5",
        "circle",
        "pill",
    ]),
    select("shadow", "Shadow", ["none", "sm", "normal", "lg"]),
    select("widthValue", "Width (%)", ["auto", "25", "50", "75", "100"]),
    select("heightValue", "Height (%)", ["auto", "25", "50", "75", "100"]),
    select("verticalAlign", "Inline vertical alignment", [
        "baseline",
        "top",
        "middle",
        "bottom",
    ]),
];
function borderClass(border: NonNullable<AppearanceProps['border']>): string {
    if (border === 'all') return 'border';
    if (border === 'none') return 'border-0';
    return `border-${border}`;
}
function flexAlignment(value: string): string {
    if (value === 'start') return 'flex-start';
    if (value === 'end') return 'flex-end';
    return value;
}
function spacingValue(value: BootstrapPropertyValue): string | undefined {
    if (typeof value === 'number') return bootstrapSpacing(value);
    if (typeof value === 'string') return value;
    return undefined;
}
function appendSideClasses(props: AppearanceProps, classes: string[]): void {
    for (const [prefix, short] of [
        ["margin", "m"],
        ["padding", "p"],
    ] as const) {
        for (const [side, suffix] of [
            ["Top", "t"],
            ["Bottom", "b"],
            ["Start", "s"],
            ["End", "e"],
        ] as const) {
            const value = props[`${prefix}${side}`];
            if (typeof value === "number")
                classes.push(`${short}${suffix}-${value}`);
            else if (typeof value === "string")
                classes.push(`lesson-custom-${short}${suffix}`);
        }
    }
}
function appendResponsiveClasses(props: AppearanceProps, classes: string[]): void {
    for (const { suffix, css } of SLIDE_BREAKPOINTS) {
        if (props[`display${suffix}`] != null) classes.push(`lesson-display-${css}`);
        if (props[`display${suffix}`] === "none") classes.push(`lesson-hidden-${css}`);
        if (suffix) for (const kind of ['margin', 'padding'] as const) {
            if (props[`${kind}${suffix}`]) classes.push(`lesson-${kind}-${css}`);
        }
    }
}
export function slideAppearance(
    props: AppearanceProps,
): string {
    const classes: string[] = [];
    appendSideClasses(props, classes);
    for (const [key, prefix] of [
        ["background", "bg"],
        ["textColor", "text"],
        ["fontSize", "fs"],
        ["fontWeight", "fw"],
        ["lineHeight", "lh"],
        ["textTransform", "text"],
        ["textWrap", "text"],
        ["borderColor", "border"],
        ["borderWidth", "border"],
        ["rounded", "rounded"],
        ["widthValue", "w"],
        ["heightValue", "h"],
        ["verticalAlign", "align"],
        ["displayHeading", "display"],
    ] as const) {
        if (props[key] != null) classes.push(`${prefix}-${props[key]}`);
    }
    if (props.border)
        classes.push(
            borderClass(props.border),
        );
    if (props.shadow)
        classes.push(
            props.shadow === "normal" ? "shadow" : `shadow-${props.shadow}`,
        );
    appendResponsiveClasses(props, classes);
    return classes.join(" ");
}

function applySideSpacing(props: AppearanceProps, style: CSSProperties & Record<`--lesson-${string}`, AppearanceStyleValue>): void {
    for (const kind of ["margin", "padding"] as const) {
        for (const [side, cssSide] of [
            ["Top", "Top"],
            ["End", "InlineEnd"],
            ["Bottom", "Bottom"],
            ["Start", "InlineStart"],
        ] as const) {
            const value = props[`${kind}${side}`];
            if (typeof value === "string") {
                style[`${kind}${cssSide}`] = value;
                style[`--lesson-${kind}${side}`] = value;
            }
        }
    }
}
function applyBaseAppearance(props: AppearanceProps, style: CSSProperties & Record<`--lesson-${string}`, AppearanceStyleValue>): void {
    for (const key of ['overflow', 'overflowX', 'overflowY', 'minWidth', 'maxWidth', 'minHeight', 'maxHeight', 'textDecoration', 'objectPosition'] as const) {
        const value = props[key];
        if (value != null) Object.assign(style, { [key]: value });
    }
    if (props.opacity != null) style.opacity = props.opacity / 100;
    if (props.flexGrow != null) style.flexGrow = props.flexGrow ? 1 : 0;
    if (props.flexShrink != null) style.flexShrink = props.flexShrink ? 1 : 0;
    if (props.alignSelf != null) style.alignSelf = flexAlignment(props.alignSelf);
}
export function spacingStyles(
    props: AppearanceProps,
): CSSProperties & Record<`--lesson-${string}`, AppearanceStyleValue> {
    const style: CSSProperties &
        Record<`--lesson-${string}`, AppearanceStyleValue> = { "--lesson-authoring-layout": "block" };
    applySideSpacing(props, style);
    applyBaseAppearance(props, style);
    for (const { suffix, css } of SLIDE_BREAKPOINTS) {
        const display = props[`display${suffix}`];
        style[`--lesson-display-${css}`] = display ?? undefined;
        style[`--lesson-authoring-display-${css}`] = display === 'none' ? 'var(--lesson-authoring-layout, block)' : display ?? undefined;
        style[`--lesson-authoring-outline-${css}`] = display === 'none' ? '1px dashed var(--bs-secondary-color, #6c757d)' : 'none';
        style[`--lesson-authoring-background-${css}`] = display === 'none' ? 'repeating-linear-gradient(135deg, transparent 0 8px, rgba(var(--bs-secondary-rgb, 108, 117, 125), 0.06) 8px 16px)' : 'none';
        responsiveSpacingStyles(props, suffix, css, style);
    }
    return style;
}

function responsiveSpacingStyles(
    props: AppearanceProps,
    suffix: typeof SLIDE_BREAKPOINTS[number]['suffix'],
    css: typeof SLIDE_BREAKPOINTS[number]['css'],
    style: CSSProperties & Record<`--lesson-${string}`, AppearanceStyleValue>,
): void {
        if (!suffix) return;
        for (const kind of ['margin', 'padding'] as const) {
            const input = props[`${kind}${suffix}`];
            if (!input) continue;
            const parsed = parseSpacing(input, kind);
            if (!parsed.success) continue;
            for (const [side, physical] of [['Top', 'top'], ['End', 'right'], ['Bottom', 'bottom'], ['Start', 'left']] as const) {
                const value = parsed.patch[`${kind}${side}`];
                style[`--lesson-${kind}-${physical}-${css}`] = spacingValue(value);
            }
        }

}

export function headingAppearance(
    props: AppearanceProps,
): string {
    return slideAppearance({
        fontSize: props.fontSize,
        fontWeight: props.fontWeight,
        lineHeight: props.lineHeight,
        displayHeading: props.displayHeading,
    });
}
