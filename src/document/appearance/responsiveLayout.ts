import type { CSSProperties } from 'react';
import type { BootstrapPropertyDefinition } from '../../blocks/bootstrap/bootstrapRegistry';

export const SLIDE_BREAKPOINTS = [
    { suffix: '', css: 'xs', width: 0, column: 'mobile' },
    { suffix: 'Sm', css: 'sm', width: 576, column: 'small' },
    { suffix: 'Md', css: 'md', width: 768, column: 'medium' },
    { suffix: 'Lg', css: 'lg', width: 992, column: 'large' },
    { suffix: 'Xl', css: 'xl', width: 1200, column: 'extraLarge' },
    { suffix: 'Xxl', css: 'xxl', width: 1400, column: 'extraExtraLarge' },
] as const;
type BreakpointSuffix = typeof SLIDE_BREAKPOINTS[number]['suffix'];
type ColumnPrefix = typeof SLIDE_BREAKPOINTS[number]['column'];
type OptionalValue<T> = T | null | undefined;
type ResponsiveProps<Key extends string, Value> = Partial<Record<`${Key}${BreakpointSuffix}`, OptionalValue<Value>>>;
export type LayoutStyle = CSSProperties & Record<`--lesson-${string}`, string | number | undefined>;
export type RowLayoutProps = ResponsiveProps<'columns' | 'gutterX' | 'gutterY', number>
    & Partial<Record<'gap' | 'horizontalGap' | 'verticalGap', OptionalValue<number>>>
    & Partial<Record<'alignment' | 'justify', OptionalValue<string>>>
    & Partial<Record<'wrap', OptionalValue<boolean>>>;
export type ColumnLayoutProps = Partial<Record<`${ColumnPrefix}Width`, OptionalValue<number>>>
    & Partial<Record<`${ColumnPrefix}WidthMode` | 'widthMode', OptionalValue<'fixed' | 'equal' | 'auto'>>>
    & Partial<Record<`${ColumnPrefix}Offset` | `${ColumnPrefix}Order`, OptionalValue<number>>>
    & Partial<Record<'width' | 'offset' | 'order', OptionalValue<number>>>
    & Partial<Record<'alignSelf', OptionalValue<string>>>;
export type StackLayoutProps = ResponsiveProps<'direction', 'horizontal' | 'vertical'> & ResponsiveProps<'gap', number>;
const SPACING_REM = [0, 0.25, 0.5, 1, 1.5, 3] as const;
export function bootstrapSpacing(value: number): string {
    return `${SPACING_REM[value] ?? 0}rem`;
}
const field = (name: string, label: string, min: number, max: number): BootstrapPropertyDefinition => ({ name, label, kind: 'number', min, max, step: 1 });
export const responsiveRowProperties: readonly BootstrapPropertyDefinition[] = [
    { name: 'wrap', label: 'Wrap columns', kind: 'boolean' },
    ...SLIDE_BREAKPOINTS.flatMap(({ suffix, css }) => [
        field(`columns${suffix}`, `Columns (${css})`, 1, 6),
        ...(suffix ? [field(`gutterX${suffix}`, `Horizontal gutter (${css})`, 0, 5),
            field(`gutterY${suffix}`, `Vertical gutter (${css})`, 0, 5)] : []),
    ]),
];
export const responsiveColumnProperties: readonly BootstrapPropertyDefinition[] = SLIDE_BREAKPOINTS.flatMap(({ column, css }) => [
    { name: `${column}WidthMode`, label: `Column sizing (${css})`, kind: 'select', options: ['fixed', 'equal', 'auto'].map(value => ({ label: value, value })) },
    ...(css === 'xxl' ? [field('extraExtraLargeWidth', 'Column width (xxl)', 1, 12)] : []),
    field(`${column}Offset`, `Column offset (${css})`, 0, 11), field(`${column}Order`, `Column order (${css})`, css === 'xs' ? -1 : 0, css === 'xs' ? 6 : 5),
]);
export const responsiveStackProperties: readonly BootstrapPropertyDefinition[] = SLIDE_BREAKPOINTS.filter(({ suffix }) => suffix).flatMap(({ suffix, css }) => [
    { name: `direction${suffix}`, label: `Stack direction (${css})`, kind: 'select', options: ['horizontal', 'vertical'].map(value => ({ label: value, value })) },
    field(`gap${suffix}`, `Stack gap (${css})`, 0, 5),
]);
export function rowLayoutClassName(props: RowLayoutProps): string {
    const justifyClass = props.justify ? ` justify-content-${props.justify}` : '';
    return `row lesson-responsive-row align-items-${props.alignment ?? 'stretch'}${justifyClass}`;
}
export function rowLayoutStyle(props: RowLayoutProps): LayoutStyle {
    const style: LayoutStyle = { '--lesson-authoring-layout': 'flex', flexWrap: props.wrap === false ? 'nowrap' : 'wrap' };
    let columns: number | undefined;
    let gapX = props.horizontalGap ?? props.gap ?? 3;
    let gapY = props.verticalGap ?? props.gap ?? 3;
    for (const { suffix, css } of SLIDE_BREAKPOINTS) {
        columns = props[`columns${suffix}`] ?? columns;
        gapX = props[`gutterX${suffix}`] ?? gapX;
        gapY = props[`gutterY${suffix}`] ?? gapY;
        style[`--lesson-row-child-width-${css}`] = columns == null ? "initial" : `${100 / columns}%`;
        style[`--lesson-row-child-flex-${css}`] = columns == null ? "initial" : "0 0 auto";
        style[`--lesson-row-gutter-x-${css}`] = bootstrapSpacing(gapX);
        style[`--lesson-row-gutter-y-${css}`] = bootstrapSpacing(gapY);
    }
    return style;
}
export function columnLayoutStyle(props: ColumnLayoutProps): LayoutStyle {
    const style: LayoutStyle = { minWidth: 0 };
    let width = props.mobileWidth ?? 12;
    let mode = props.mobileWidthMode ?? 'fixed';
    let offset = 0;
    let order = 0;
    for (const { css, column } of SLIDE_BREAKPOINTS) {
        const legacy = css === 'md' ? props : undefined;
        const definedWidth = props[`${column}Width`] ?? legacy?.width;
        const definedMode = props[`${column}WidthMode`] ?? legacy?.widthMode;
        if (definedWidth != null) width = definedWidth;
        mode = definedMode ?? (definedWidth != null ? 'fixed' : mode);
        offset = props[`${column}Offset`] ?? legacy?.offset ?? offset;
        order = props[`${column}Order`] ?? legacy?.order ?? order;
        let columnWidth = '0';
        if (mode === 'fixed') columnWidth = `${width / 12 * 100}%`;
        else if (mode === 'auto') columnWidth = 'auto';
        style[`--lesson-column-width-${css}`] = columnWidth;
        style[`--lesson-column-flex-${css}`] = mode === 'equal' ? '1 0 0%' : '0 0 auto';
        style[`--lesson-column-offset-${css}`] = `${offset / 12 * 100}%`;
        style[`--lesson-column-order-${css}`] = order;
    }
    return style;
}
export function stackLayoutStyle(props: StackLayoutProps): LayoutStyle {
    const style: LayoutStyle = { '--lesson-authoring-layout': 'flex' };
    let direction = props.direction ?? 'vertical';
    let gap = props.gap ?? 0;
    for (const { suffix, css } of SLIDE_BREAKPOINTS) {
        direction = props[`direction${suffix}`] ?? direction;
        gap = props[`gap${suffix}`] ?? gap;
        style[`--lesson-stack-direction-${css}`] = direction === 'horizontal' ? 'row' : 'column';
        style[`--lesson-stack-gap-${css}`] = bootstrapSpacing(gap);
    }
    return style;
}

export function responsiveContainerClassName(fluid?: boolean | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | null): string {
    let container = 'fixed';
    if (fluid === true) container = 'fluid';
    else if (typeof fluid === 'string') container = fluid;
    return `lesson-responsive-container lesson-container-${container}`;
}
