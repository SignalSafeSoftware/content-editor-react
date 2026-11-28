// Generated lesson model closure. Run yarn lesson-editor:contracts; do not edit.
import { patternCheck } from '@signalsafe/api-philosophy/runtime';

import * as z from 'zod';

const createValidatorSchema25 = () =>
    z
        .union([
            z.enum([
                'primary',
                'secondary',
                'success',
                'info',
                'warning',
                'danger',
                'light',
                'dark',
            ]),
            z.literal('link'),
        ])
        .optional()
        .default('primary');

const createValidatorSchema21 = () =>
    z
        .enum(['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'light', 'dark'])
        .optional()
        .default('primary');

const createValidatorSchema20 = () =>
    z
        .enum(['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'light', 'dark'])
        .optional()
        .default('secondary');

const createValidatorSchema19 = () =>
    z
        .enum([
            'primary',
            'secondary',
            'success',
            'info',
            'warning',
            'danger',
            'light',
            'dark',
            'body',
            'transparent',
        ])
        .nullish();

const createValidatorSchema14 = () =>
    z
        .enum(['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'light', 'dark'])
        .nullish();

const createValidatorSchema4 = () =>
    z
        .string()
        .refine((value) => Array.from(value).length <= 32)
        .check(patternCheck(String.raw`^(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem|em|%)(?![\s\S])`))
        .nullish();

const createValidatorSchema2 = () =>
    z
        .union([
            z.number().refine(Number.isInteger, { message: 'Expected integer' }).gte(0).lte(5),
            z
                .string()
                .refine((value) => Array.from(value).length <= 32)
                .check(patternCheck(String.raw`^(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem|em|%)(?![\s\S])`)),
        ])
        .nullish();

const createValidatorShape0 = () => ({
    lineHeight: z.enum(['1', 'sm', 'base', 'lg']).nullish(),
    marginBottom: createValidatorSchema2(),
    marginEnd: createValidatorSchema2(),
    marginLg: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    marginMd: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    marginSm: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    marginStart: createValidatorSchema2(),
    marginTop: createValidatorSchema2(),
    marginXl: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    marginXxl: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    maxHeight: createValidatorSchema4(),
    maxWidth: createValidatorSchema4(),
    minHeight: createValidatorSchema4(),
    minWidth: createValidatorSchema4(),
    objectPosition: z.enum(['center', 'top', 'bottom', 'left', 'right']).nullish(),
    opacity: z
        .number()
        .refine(Number.isInteger, { message: 'Expected integer' })
        .gte(0)
        .lte(100)
        .nullish(),
    overflow: z.enum(['visible', 'hidden', 'auto', 'scroll']).nullish(),
    overflowX: z.enum(['visible', 'hidden', 'auto', 'scroll']).nullish(),
    overflowY: z.enum(['visible', 'hidden', 'auto', 'scroll']).nullish(),
    paddingBottom: createValidatorSchema2(),
    paddingEnd: createValidatorSchema2(),
    paddingLg: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    paddingMd: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    paddingSm: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    paddingStart: createValidatorSchema2(),
    paddingTop: createValidatorSchema2(),
    paddingXl: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    paddingXxl: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    parentId: z
        .string()
        .refine((value) => Array.from(value).length >= 1)
        .refine((value) => Array.from(value).length <= 100)
        .nullish(),
});

const createValidatorShape1 = () => ({
    lineHeight: z.enum(['1', 'sm', 'base', 'lg']).nullish(),
    marginBottom: createValidatorSchema2(),
    marginEnd: createValidatorSchema2(),
    marginLg: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    marginMd: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    marginSm: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    marginStart: createValidatorSchema2(),
    marginTop: createValidatorSchema2(),
    marginXl: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    marginXxl: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    maxHeight: createValidatorSchema4(),
    maxWidth: createValidatorSchema4(),
    minHeight: createValidatorSchema4(),
    minWidth: createValidatorSchema4(),
});

const createValidatorShape2 = () => ({
    marginBottom: createValidatorSchema2(),
    marginEnd: createValidatorSchema2(),
    marginLg: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    marginMd: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    marginSm: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    marginStart: createValidatorSchema2(),
    marginTop: createValidatorSchema2(),
    marginXl: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    marginXxl: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    maxHeight: createValidatorSchema4(),
    maxWidth: createValidatorSchema4(),
    minHeight: createValidatorSchema4(),
    minWidth: createValidatorSchema4(),
});

const createValidatorShape3 = () => ({
    objectPosition: z.enum(['center', 'top', 'bottom', 'left', 'right']).nullish(),
    opacity: z
        .number()
        .refine(Number.isInteger, { message: 'Expected integer' })
        .gte(0)
        .lte(100)
        .nullish(),
    overflow: z.enum(['visible', 'hidden', 'auto', 'scroll']).nullish(),
    overflowX: z.enum(['visible', 'hidden', 'auto', 'scroll']).nullish(),
    overflowY: z.enum(['visible', 'hidden', 'auto', 'scroll']).nullish(),
    paddingBottom: createValidatorSchema2(),
    paddingEnd: createValidatorSchema2(),
    paddingLg: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    paddingMd: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    paddingSm: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    paddingStart: createValidatorSchema2(),
    paddingTop: createValidatorSchema2(),
    paddingXl: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    paddingXxl: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    parentId: z
        .string()
        .refine((value) => Array.from(value).length >= 1)
        .refine((value) => Array.from(value).length <= 100)
        .nullish(),
});

const createValidatorShape4 = () => ({
    overflow: z.enum(['visible', 'hidden', 'auto', 'scroll']).nullish(),
    overflowX: z.enum(['visible', 'hidden', 'auto', 'scroll']).nullish(),
    overflowY: z.enum(['visible', 'hidden', 'auto', 'scroll']).nullish(),
    paddingBottom: createValidatorSchema2(),
    paddingEnd: createValidatorSchema2(),
    paddingLg: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    paddingMd: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    paddingSm: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    paddingStart: createValidatorSchema2(),
    paddingTop: createValidatorSchema2(),
    paddingXl: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    paddingXxl: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    parentId: z
        .string()
        .refine((value) => Array.from(value).length >= 1)
        .refine((value) => Array.from(value).length <= 100)
        .nullish(),
});

const createValidatorShape5 = () => ({
    lineHeight: z.enum(['1', 'sm', 'base', 'lg']).nullish(),
    marginBottom: createValidatorSchema2(),
    marginEnd: createValidatorSchema2(),
    marginLg: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    marginMd: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    marginSm: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    marginStart: createValidatorSchema2(),
    marginTop: createValidatorSchema2(),
    marginXl: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    marginXxl: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    maxHeight: createValidatorSchema4(),
    maxWidth: createValidatorSchema4(),
});

const createValidatorShape6 = () => ({
    lineHeight: z.enum(['1', 'sm', 'base', 'lg']).nullish(),
    marginBottom: createValidatorSchema2(),
    marginEnd: createValidatorSchema2(),
    marginLg: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    marginMd: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    marginSm: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    marginStart: createValidatorSchema2(),
    marginTop: createValidatorSchema2(),
    marginXl: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    marginXxl: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
});

const createValidatorShape7 = () => ({
    paddingBottom: createValidatorSchema2(),
    paddingEnd: createValidatorSchema2(),
    paddingLg: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    paddingMd: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    paddingSm: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    paddingStart: createValidatorSchema2(),
    paddingTop: createValidatorSchema2(),
    paddingXl: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
    paddingXxl: z
        .string()
        .refine((value) => Array.from(value).length <= 160)
        .nullish(),
});

const createValidatorShape8 = () => ({
    display: z
        .enum(['none', 'block', 'inline', 'inline-block', 'flex', 'inline-flex', 'grid'])
        .nullish(),
    displayHeading: z
        .number()
        .refine(Number.isInteger, { message: 'Expected integer' })
        .gte(1)
        .lte(6)
        .nullish(),
    displayLg: z
        .enum(['none', 'block', 'inline', 'inline-block', 'flex', 'inline-flex', 'grid'])
        .nullish(),
    displayMd: z
        .enum(['none', 'block', 'inline', 'inline-block', 'flex', 'inline-flex', 'grid'])
        .nullish(),
    displaySm: z
        .enum(['none', 'block', 'inline', 'inline-block', 'flex', 'inline-flex', 'grid'])
        .nullish(),
    displayXl: z
        .enum(['none', 'block', 'inline', 'inline-block', 'flex', 'inline-flex', 'grid'])
        .nullish(),
    displayXxl: z
        .enum(['none', 'block', 'inline', 'inline-block', 'flex', 'inline-flex', 'grid'])
        .nullish(),
});

const createValidatorShape9 = () => ({
    alignSelf: z.enum(['auto', 'start', 'end', 'center', 'baseline', 'stretch']).nullish(),
    alignment: z.enum(['start', 'center', 'end']).nullish(),
    ariaLabel: z
        .string()
        .refine((value) => Array.from(value).length <= 1000)
        .nullish(),
    background: createValidatorSchema19(),
    border: z.enum(['all', 'top', 'bottom', 'start', 'end', 'none']).nullish(),
    borderColor: createValidatorSchema14(),
    borderWidth: z
        .number()
        .refine(Number.isInteger, { message: 'Expected integer' })
        .gte(1)
        .lte(5)
        .nullish(),
});

const createValidatorShape10 = () => ({
    ariaLabel: z
        .string()
        .refine((value) => Array.from(value).length <= 1000)
        .nullish(),
    background: createValidatorSchema19(),
    border: z.enum(['all', 'top', 'bottom', 'start', 'end', 'none']).nullish(),
    borderColor: createValidatorSchema14(),
    borderWidth: z
        .number()
        .refine(Number.isInteger, { message: 'Expected integer' })
        .gte(1)
        .lte(5)
        .nullish(),
    colorMode: z.enum(['light', 'dark']).nullish(),
    cssClasses: z
        .string()
        .refine((value) => Array.from(value).length <= 1024)
        .check(patternCheck(String.raw`^[a-zA-Z0-9_ :.-]*$`))
        .nullish(),
});

const createValidatorShape11 = () => ({
    background: createValidatorSchema19(),
    border: z.enum(['all', 'top', 'bottom', 'start', 'end', 'none']).nullish(),
    borderColor: createValidatorSchema14(),
    borderWidth: z
        .number()
        .refine(Number.isInteger, { message: 'Expected integer' })
        .gte(1)
        .lte(5)
        .nullish(),
});

const createValidatorShape12 = () => ({
    textColor: z
        .enum([
            'primary',
            'secondary',
            'success',
            'danger',
            'warning',
            'info',
            'light',
            'dark',
            'body',
            'muted',
            'white',
        ])
        .nullish(),
    textDecoration: z.enum(['none', 'underline', 'line-through']).nullish(),
    textTransform: z.enum(['lowercase', 'uppercase', 'capitalize']).nullish(),
    textWrap: z.enum(['wrap', 'nowrap', 'break']).nullish(),
});

const createValidatorShape13 = () => ({
    flexGrow: z.boolean().nullish(),
    flexShrink: z.boolean().nullish(),
    fontSize: z
        .number()
        .refine(Number.isInteger, { message: 'Expected integer' })
        .gte(1)
        .lte(6)
        .nullish(),
    fontWeight: z.enum(['light', 'normal', 'medium', 'semibold', 'bold']).nullish(),
    heightValue: z.enum(['auto', '25', '50', '75', '100']).nullish(),
    id: z
        .string()
        .refine((value) => Array.from(value).length >= 1)
        .refine((value) => Array.from(value).length <= 100),
});

const createValidatorShape14 = () => ({
    fontSize: z
        .number()
        .refine(Number.isInteger, { message: 'Expected integer' })
        .gte(1)
        .lte(6)
        .nullish(),
    fontWeight: z.enum(['light', 'normal', 'medium', 'semibold', 'bold']).nullish(),
    heightValue: z.enum(['auto', '25', '50', '75', '100']).nullish(),
    id: z
        .string()
        .refine((value) => Array.from(value).length >= 1)
        .refine((value) => Array.from(value).length <= 100),
});

const createValidatorShape15 = () => ({
    flexGrow: z.boolean().nullish(),
    flexShrink: z.boolean().nullish(),
    fontSize: z
        .number()
        .refine(Number.isInteger, { message: 'Expected integer' })
        .gte(1)
        .lte(6)
        .nullish(),
    fontWeight: z.enum(['light', 'normal', 'medium', 'semibold', 'bold']).nullish(),
    heightValue: z.enum(['auto', '25', '50', '75', '100']).nullish(),
});

const createValidatorShape16 = () => ({
    maxHeight: createValidatorSchema4(),
    maxWidth: createValidatorSchema4(),
});

const createValidatorShape17 = () => ({
    minHeight: createValidatorSchema4(),
    minWidth: createValidatorSchema4(),
});

const createValidatorShape18 = () => ({
    overflow: z.enum(['visible', 'hidden', 'auto', 'scroll']).nullish(),
    overflowX: z.enum(['visible', 'hidden', 'auto', 'scroll']).nullish(),
    overflowY: z.enum(['visible', 'hidden', 'auto', 'scroll']).nullish(),
});

const createValidatorShape19 = () => ({
    fontSize: z
        .number()
        .refine(Number.isInteger, { message: 'Expected integer' })
        .gte(1)
        .lte(6)
        .nullish(),
    fontWeight: z.enum(['light', 'normal', 'medium', 'semibold', 'bold']).nullish(),
    heightValue: z.enum(['auto', '25', '50', '75', '100']).nullish(),
});

const createValidatorShape20 = () => ({
    flexGrow: z.boolean().nullish(),
    flexShrink: z.boolean().nullish(),
    fontSize: z
        .number()
        .refine(Number.isInteger, { message: 'Expected integer' })
        .gte(1)
        .lte(6)
        .nullish(),
    fontWeight: z.enum(['light', 'normal', 'medium', 'semibold', 'bold']).nullish(),
});

const createValidatorShape21 = () => ({
    alignSelf: z.enum(['auto', 'start', 'end', 'center', 'baseline', 'stretch']).nullish(),
    alignment: z.enum(['start', 'center', 'end']).nullish(),
    ariaLabel: z
        .string()
        .refine((value) => Array.from(value).length <= 1000)
        .nullish(),
});

const createValidatorShape22 = () => ({
    rounded: z.enum(['0', '1', '2', '3', '4', '5', 'circle', 'pill']).nullish(),
    shadow: z.enum(['none', 'sm', 'normal', 'lg']).nullish(),
    spacing: z.enum(['compact', 'normal', 'relaxed']).nullish(),
});

const createValidatorShape23 = () => ({
    objectPosition: z.enum(['center', 'top', 'bottom', 'left', 'right']).nullish(),
    opacity: z
        .number()
        .refine(Number.isInteger, { message: 'Expected integer' })
        .gte(0)
        .lte(100)
        .nullish(),
});

const createValidatorShape24 = () => ({
    rounded: z.enum(['0', '1', '2', '3', '4', '5', 'circle', 'pill']).nullish(),
    shadow: z.enum(['none', 'sm', 'normal', 'lg']).nullish(),
});

const createValidatorShape25 = () => ({
    alignSelf: z.enum(['auto', 'start', 'end', 'center', 'baseline', 'stretch']).nullish(),
    alignment: z.enum(['start', 'center', 'end']).nullish(),
});

const createValidatorShape26 = () => ({
    verticalAlign: z.enum(['baseline', 'top', 'middle', 'bottom']).nullish(),
    widthValue: z.enum(['auto', '25', '50', '75', '100']).nullish(),
});

const createValidatorShape27 = () => ({
    heightValue: z.enum(['auto', '25', '50', '75', '100']).nullish(),
    id: z
        .string()
        .refine((value) => Array.from(value).length >= 1)
        .refine((value) => Array.from(value).length <= 100),
});

const createValidatorShape28 = () => ({
    colorMode: z.enum(['light', 'dark']).nullish(),
    cssClasses: z
        .string()
        .refine((value) => Array.from(value).length <= 1024)
        .check(patternCheck(String.raw`^[a-zA-Z0-9_ :.-]*$`))
        .nullish(),
});

const createValidatorShape29 = () => ({
    shadow: z.enum(['none', 'sm', 'normal', 'lg']).nullish(),
    spacing: z.enum(['compact', 'normal', 'relaxed']).nullish(),
});

const createValidatorShape48 = () => ({
    captionsLabel: z
        .string()
        .refine((value) => Array.from(value).length <= 2000)
        .optional()
        .default('Captions'),
    captionsLanguage: z
        .string()
        .refine((value) => Array.from(value).length >= 1)
        .refine((value) => Array.from(value).length <= 100)
        .optional()
        .default('en'),
    captionsSrc: z
        .string()
        .refine((value) => Array.from(value).length <= 2048)
        .optional()
        .default(''),
    colorMode: z.enum(['light', 'dark']).nullish(),
    controls: z.boolean().optional().default(true),
    cssClasses: z
        .string()
        .refine((value) => Array.from(value).length <= 1024)
        .check(patternCheck(String.raw`^[a-zA-Z0-9_ :.-]*$`))
        .nullish(),
});

const createValidatorShape54 = () => ({
    size: z.enum(['sm', 'lg']).nullish(),
    spacing: z.enum(['compact', 'normal', 'relaxed']).nullish(),
    targetId: z
        .string()
        .refine((value) => Array.from(value).length >= 1)
        .refine((value) => Array.from(value).length <= 100)
        .nullish(),
    targetKey: z
        .string()
        .refine((value) => Array.from(value).length <= 200)
        .nullish(),
    text: z
        .string()
        .refine((value) => Array.from(value).length <= 2000)
        .optional()
        .default('Button'),
});

const createValidatorShape58 = () => ({
    href: z
        .string()
        .refine((value) => Array.from(value).length <= 2048)
        .nullish(),
    id: z
        .string()
        .refine((value) => Array.from(value).length >= 1)
        .refine((value) => Array.from(value).length <= 100),
});

const createValidatorShape63 = () => ({
    xl: z
        .number()
        .refine(Number.isInteger, { message: 'Expected integer' })
        .gte(1)
        .lte(12)
        .nullish(),
    xs: z
        .number()
        .refine(Number.isInteger, { message: 'Expected integer' })
        .gte(1)
        .lte(12)
        .optional()
        .default(6),
    xxl: z
        .number()
        .refine(Number.isInteger, { message: 'Expected integer' })
        .gte(1)
        .lte(12)
        .nullish(),
});

const createValidatorShape65 = () => ({
    rounded: z.enum(['0', '1', '2', '3', '4', '5', 'circle', 'pill']).nullish(),
    rowSpan: z
        .number()
        .refine(Number.isInteger, { message: 'Expected integer' })
        .gte(1)
        .lte(100)
        .optional()
        .default(1),
});

const createValidatorShape66 = () => ({
    alt: z.string().refine((value) => Array.from(value).length <= 1000),
    ariaLabel: z
        .string()
        .refine((value) => Array.from(value).length <= 1000)
        .nullish(),
    aspectRatio: z.enum(['1x1', '4x3', '16x9', '21x9']).nullish(),
});

const createValidatorShape69 = () => ({
    action: z
        .enum([
            'none',
            'link',
            'toggle',
            'show',
            'hide',
            'select-tab',
            'next-slide',
            'previous-slide',
        ])
        .optional()
        .default('none'),
    active: z.boolean().nullish(),
});

const createValidatorShape70 = () => ({
    sm: z
        .number()
        .refine(Number.isInteger, { message: 'Expected integer' })
        .gte(1)
        .lte(12)
        .nullish(),
    spacing: z.enum(['compact', 'normal', 'relaxed']).nullish(),
});

const createValidatorShape74 = () => ({
    lineHeight: z.enum(['1', 'sm', 'base', 'lg']).nullish(),
    loop: z.boolean().optional().default(false),
});

export const zAccordionItemProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        eventKey: z.string().refine((value) => Array.from(value).length <= 200),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        title: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .optional()
            .default(''),
        ...createValidatorShape26(),
    })
    .strict();

export const zAccordionProps = z
    .object({
        ...createValidatorShape25(),
        alwaysOpen: z.boolean().optional().default(false),
        ...createValidatorShape10(),
        defaultActiveKey: z
            .string()
            .refine((value) => Array.from(value).length <= 200)
            .optional()
            .default(''),
        ...createValidatorShape8(),
        flexGrow: z.boolean().nullish(),
        flexShrink: z.boolean().nullish(),
        flush: z.boolean().optional().default(false),
        ...createValidatorShape14(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zAlertProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        dismissible: z.boolean().optional().default(false),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        variant: z
            .enum(['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'light', 'dark'])
            .optional()
            .default('info'),
        ...createValidatorShape26(),
    })
    .strict();

export const zAudioProps = z
    .object({
        ...createValidatorShape21(),
        autoPlay: z.boolean().optional().default(false),
        ...createValidatorShape11(),
        ...createValidatorShape48(),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape74(),
        ...createValidatorShape2(),
        muted: z.boolean().optional().default(false),
        ...createValidatorShape3(),
        ...createValidatorShape22(),
        src: z
            .string()
            .refine((value) => Array.from(value).length <= 2048)
            .optional()
            .default(''),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zBadgeProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        element: z.enum(['div', 'span']).optional().default('span'),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        pill: z.boolean().optional().default(false),
        ...createValidatorShape22(),
        text: z.string().refine((value) => Array.from(value).length <= 2000),
        ...createValidatorShape12(),
        variant: createValidatorSchema21(),
        ...createValidatorShape26(),
    })
    .strict();

export const zBootstrapProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zBreadcrumbItemProps = z
    .object({
        active: z.boolean().optional().default(false),
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        ...createValidatorShape15(),
        ...createValidatorShape58(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        text: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .optional()
            .default(''),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zBreadcrumbProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zButtonGroupProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape24(),
        size: z.enum(['sm', 'lg']).nullish(),
        spacing: z.enum(['compact', 'normal', 'relaxed']).nullish(),
        ...createValidatorShape12(),
        vertical: z.boolean().optional().default(false),
        ...createValidatorShape26(),
    })
    .strict();

export const zButtonProps = z
    .object({
        ...createValidatorShape69(),
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        disabled: z.boolean().optional().default(false),
        ...createValidatorShape8(),
        ...createValidatorShape15(),
        ...createValidatorShape58(),
        ...createValidatorShape1(),
        newWindow: z.boolean().optional().default(false),
        ...createValidatorShape23(),
        outline: z.boolean().optional().default(false),
        ...createValidatorShape4(),
        ...createValidatorShape24(),
        ...createValidatorShape54(),
        ...createValidatorShape12(),
        variant: createValidatorSchema25(),
        ...createValidatorShape26(),
    })
    .strict();

export const zCardImageProps = z
    .object({
        ...createValidatorShape25(),
        ...createValidatorShape66(),
        ...createValidatorShape11(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape1(),
        objectFit: z.enum(['contain', 'cover', 'fill', 'scale-down', 'none']).nullish(),
        ...createValidatorShape3(),
        position: z.enum(['top', 'bottom']).optional().default('top'),
        ...createValidatorShape22(),
        src: z.string().refine((value) => Array.from(value).length <= 2048),
        ...createValidatorShape12(),
        thumbnail: z.boolean().nullish(),
        ...createValidatorShape26(),
    })
    .strict();

export const zCardLinkProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        ...createValidatorShape15(),
        href: z
            .string()
            .refine((value) => Array.from(value).length >= 1)
            .refine((value) => Array.from(value).length <= 2048),
        id: z
            .string()
            .refine((value) => Array.from(value).length >= 1)
            .refine((value) => Array.from(value).length <= 100),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        text: z.string().refine((value) => Array.from(value).length <= 2000),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zCardSubtitleProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        element: z.enum(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']).optional().default('h6'),
        ...createValidatorShape20(),
        format: z.enum(['plain', 'html']),
        ...createValidatorShape27(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        text: z.string().refine((value) => Array.from(value).length <= 32000),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zCardTitleProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        element: z.enum(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']).optional().default('h5'),
        ...createValidatorShape20(),
        format: z.enum(['plain', 'html']),
        ...createValidatorShape27(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        text: z.string().refine((value) => Array.from(value).length <= 32000),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zCarouselItemProps = z
    .object({
        ...createValidatorShape9(),
        caption: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .optional()
            .default(''),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        eventKey: z.string().refine((value) => Array.from(value).length <= 200),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        title: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .optional()
            .default(''),
        ...createValidatorShape26(),
    })
    .strict();

export const zCarouselProps = z
    .object({
        ...createValidatorShape9(),
        colorMode: z.enum(['light', 'dark']).nullish(),
        controls: z.boolean().optional().default(true),
        cssClasses: z
            .string()
            .refine((value) => Array.from(value).length <= 1024)
            .check(patternCheck(String.raw`^[a-zA-Z0-9_ :.-]*$`))
            .nullish(),
        defaultActiveKey: z
            .string()
            .refine((value) => Array.from(value).length <= 200)
            .optional()
            .default(''),
        ...createValidatorShape8(),
        fade: z.boolean().optional().default(false),
        ...createValidatorShape13(),
        indicators: z.boolean().optional().default(true),
        interval: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(120000)
            .optional()
            .default(0),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zCloseButtonProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        disabled: z.boolean().optional().default(false),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        label: z
            .string()
            .refine((value) => Array.from(value).length >= 1)
            .refine((value) => Array.from(value).length <= 200)
            .optional()
            .default('Close'),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zContainerProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        flexGrow: z.boolean().nullish(),
        flexShrink: z.boolean().nullish(),
        fluid: z
            .union([z.boolean(), z.enum(['sm', 'md', 'lg', 'xl', 'xxl'])])
            .optional()
            .default(false),
        ...createValidatorShape14(),
        ...createValidatorShape1(),
        ...createValidatorShape23(),
        ...createValidatorShape18(),
        padding: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .optional()
            .default(3),
        ...createValidatorShape7(),
        parentId: z
            .string()
            .refine((value) => Array.from(value).length >= 1)
            .refine((value) => Array.from(value).length <= 100)
            .nullish(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zContentListProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        inline: z.boolean().optional().default(false),
        ...createValidatorShape1(),
        ...createValidatorShape23(),
        ordered: z.boolean().optional().default(false),
        ...createValidatorShape4(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        unstyled: z.boolean().optional().default(false),
        ...createValidatorShape26(),
    })
    .strict();

export const zDividerProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        direction: z.enum(['horizontal', 'vertical']).optional().default('horizontal'),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zDropdownItemProps = z
    .object({
        ...createValidatorShape69(),
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        disabled: z.boolean().optional().default(false),
        ...createValidatorShape8(),
        eventKey: z
            .string()
            .refine((value) => Array.from(value).length <= 200)
            .nullish(),
        ...createValidatorShape15(),
        ...createValidatorShape58(),
        ...createValidatorShape1(),
        newWindow: z.boolean().optional().default(false),
        ...createValidatorShape23(),
        outline: z.boolean().optional().default(false),
        ...createValidatorShape4(),
        ...createValidatorShape24(),
        ...createValidatorShape54(),
        ...createValidatorShape12(),
        variant: createValidatorSchema25(),
        ...createValidatorShape26(),
    })
    .strict();

export const zDropdownProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape1(),
        nav: z.boolean().nullish(),
        ...createValidatorShape3(),
        ...createValidatorShape24(),
        size: z.enum(['sm', 'lg']).nullish(),
        spacing: z.enum(['compact', 'normal', 'relaxed']).nullish(),
        split: z.boolean().nullish(),
        text: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .optional()
            .default('Options'),
        ...createValidatorShape12(),
        variant: createValidatorSchema20(),
        ...createValidatorShape26(),
    })
    .strict();

export const zEmbedProps = z
    .object({
        ...createValidatorShape25(),
        allowFullScreen: z.boolean().optional().default(true),
        ...createValidatorShape10(),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        src: z
            .string()
            .refine((value) => Array.from(value).length <= 2048)
            .optional()
            .default(''),
        ...createValidatorShape12(),
        title: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .optional()
            .default(''),
        ...createValidatorShape26(),
    })
    .strict();

export const zFormLabelProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        ...createValidatorShape20(),
        format: z.enum(['plain', 'html']),
        heightValue: z.enum(['auto', '25', '50', '75', '100']).nullish(),
        htmlFor: z
            .string()
            .refine((value) => Array.from(value).length >= 1)
            .refine((value) => Array.from(value).length <= 100)
            .nullish(),
        id: z
            .string()
            .refine((value) => Array.from(value).length >= 1)
            .refine((value) => Array.from(value).length <= 100),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        text: z.string().refine((value) => Array.from(value).length <= 32000),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zGroupProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        element: z
            .enum(['div', 'section', 'article', 'aside', 'form', 'fieldset', 'nav', 'ul', 'li'])
            .optional()
            .default('div'),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zInputGroupProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape24(),
        size: z.enum(['sm', 'lg']).nullish(),
        spacing: z.enum(['compact', 'normal', 'relaxed']).nullish(),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zListGroupItemProps = z
    .object({
        active: z.boolean().optional().default(false),
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        disabled: z.boolean().optional().default(false),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        variant: createValidatorSchema14(),
        ...createValidatorShape26(),
    })
    .strict();

export const zListGroupProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        flexGrow: z.boolean().nullish(),
        flexShrink: z.boolean().nullish(),
        flush: z.boolean().optional().default(false),
        ...createValidatorShape19(),
        horizontal: z.boolean().optional().default(false),
        horizontalBreakpoint: z.enum(['sm', 'md', 'lg', 'xl', 'xxl']).nullish(),
        id: z
            .string()
            .refine((value) => Array.from(value).length >= 1)
            .refine((value) => Array.from(value).length <= 100),
        ...createValidatorShape1(),
        numbered: z.boolean().optional().default(false),
        ...createValidatorShape3(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zModalProps = z
    .object({
        ...createValidatorShape9(),
        centered: z.boolean().optional().default(true),
        closeButton: z.boolean().optional().default(true),
        ...createValidatorShape28(),
        defaultOpen: z.boolean().optional().default(false),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        inline: z.boolean().nullish(),
        ...createValidatorShape0(),
        rounded: z.enum(['0', '1', '2', '3', '4', '5', 'circle', 'pill']).nullish(),
        scrollable: z.boolean().optional().default(true),
        shadow: z.enum(['none', 'sm', 'normal', 'lg']).nullish(),
        size: z.enum(['sm', 'lg', 'xl', 'fullscreen']).optional().default('lg'),
        spacing: z.enum(['compact', 'normal', 'relaxed']).nullish(),
        ...createValidatorShape12(),
        title: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .optional()
            .default(''),
        ...createValidatorShape26(),
    })
    .strict();

export const zNavbarProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        expand: z.enum(['sm', 'md', 'lg', 'xl', 'xxl']).optional().default('lg'),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zNavigationLinkProps = z
    .object({
        active: z.boolean().optional().default(false),
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        disabled: z.boolean().optional().default(false),
        ...createValidatorShape8(),
        eventKey: z
            .string()
            .refine((value) => Array.from(value).length <= 200)
            .nullish(),
        ...createValidatorShape15(),
        href: z
            .string()
            .refine((value) => Array.from(value).length <= 2048)
            .optional()
            .default('#'),
        id: z
            .string()
            .refine((value) => Array.from(value).length >= 1)
            .refine((value) => Array.from(value).length <= 100),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        text: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .optional()
            .default('Link'),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zNavigationProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        defaultActiveKey: z
            .string()
            .refine((value) => Array.from(value).length <= 200)
            .optional()
            .default(''),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape1(),
        navbar: z.boolean().optional().default(false),
        ...createValidatorShape3(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        variant: z.enum(['tabs', 'pills', 'underline']).nullish(),
        vertical: z.boolean().optional().default(false),
        ...createValidatorShape26(),
    })
    .strict();

export const zOffcanvasProps = z
    .object({
        ...createValidatorShape21(),
        backdrop: z.boolean().optional().default(true),
        ...createValidatorShape11(),
        closeButton: z.boolean().optional().default(true),
        ...createValidatorShape28(),
        defaultOpen: z.boolean().optional().default(false),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        placement: z.enum(['start', 'end', 'top', 'bottom']).optional().default('end'),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        title: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .optional()
            .default(''),
        ...createValidatorShape26(),
    })
    .strict();

export const zPaginationItemProps = z
    .object({
        active: z.boolean().optional().default(false),
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        disabled: z.boolean().optional().default(false),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        text: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .optional()
            .default('1'),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zPaginationProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape24(),
        size: z.enum(['sm', 'lg']).nullish(),
        spacing: z.enum(['compact', 'normal', 'relaxed']).nullish(),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zPlaceholderButtonProps = z
    .object({
        ...createValidatorShape25(),
        animation: z.enum(['glow', 'wave']).nullish().default('glow'),
        ...createValidatorShape10(),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        lg: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(1)
            .lte(12)
            .nullish(),
        ...createValidatorShape5(),
        md: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(1)
            .lte(12)
            .nullish(),
        ...createValidatorShape17(),
        ...createValidatorShape3(),
        ...createValidatorShape24(),
        size: z.enum(['sm', 'lg']).nullish(),
        ...createValidatorShape70(),
        ...createValidatorShape12(),
        variant: createValidatorSchema20(),
        ...createValidatorShape26(),
        ...createValidatorShape63(),
    })
    .strict();

export const zPlaceholderProps = z
    .object({
        ...createValidatorShape25(),
        animation: z.enum(['glow', 'wave']).nullish().default('glow'),
        ...createValidatorShape10(),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        lg: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(1)
            .lte(12)
            .nullish(),
        ...createValidatorShape5(),
        md: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(1)
            .lte(12)
            .nullish(),
        ...createValidatorShape17(),
        ...createValidatorShape3(),
        ...createValidatorShape24(),
        size: z.enum(['xs', 'sm', 'lg']).nullish(),
        ...createValidatorShape70(),
        ...createValidatorShape12(),
        variant: createValidatorSchema20(),
        ...createValidatorShape26(),
        ...createValidatorShape63(),
    })
    .strict();

export const zPopoverProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        placement: z.enum(['top', 'bottom', 'start', 'end']).optional().default('end'),
        ...createValidatorShape22(),
        text: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .optional()
            .default(''),
        ...createValidatorShape12(),
        title: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .optional()
            .default(''),
        triggerText: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .nullish(),
        ...createValidatorShape26(),
    })
    .strict();

export const zPracticeCheckProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        defaultChecked: z.boolean().optional().default(false),
        disabled: z.boolean().optional().default(false),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        label: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .optional()
            .default(''),
        ...createValidatorShape1(),
        name: z
            .string()
            .refine((value) => Array.from(value).length <= 200)
            .optional()
            .default(''),
        ...createValidatorShape3(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        type: z.enum(['checkbox', 'switch', 'radio']).optional().default('checkbox'),
        ...createValidatorShape26(),
    })
    .strict();

export const zPracticeInputProps = z
    .object({
        ...createValidatorShape9(),
        colorMode: z.enum(['light', 'dark']).nullish(),
        controlOnly: z.boolean().nullish(),
        cssClasses: z
            .string()
            .refine((value) => Array.from(value).length <= 1024)
            .check(patternCheck(String.raw`^[a-zA-Z0-9_ :.-]*$`))
            .nullish(),
        defaultValue: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .optional()
            .default(''),
        disabled: z.boolean().optional().default(false),
        ...createValidatorShape8(),
        feedback: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .nullish(),
        flexGrow: z.boolean().nullish(),
        flexShrink: z.boolean().nullish(),
        floating: z.boolean().nullish(),
        ...createValidatorShape19(),
        helpText: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .nullish(),
        id: z
            .string()
            .refine((value) => Array.from(value).length >= 1)
            .refine((value) => Array.from(value).length <= 100),
        label: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .optional()
            .default(''),
        ...createValidatorShape0(),
        placeholder: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .optional()
            .default(''),
        plaintext: z.boolean().nullish(),
        readOnly: z.boolean().nullish(),
        required: z.boolean().optional().default(false),
        rounded: z.enum(['0', '1', '2', '3', '4', '5', 'circle', 'pill']).nullish(),
        rows: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(1)
            .lte(30)
            .nullish(),
        shadow: z.enum(['none', 'sm', 'normal', 'lg']).nullish(),
        size: z.enum(['sm', 'lg']).nullish(),
        spacing: z.enum(['compact', 'normal', 'relaxed']).nullish(),
        ...createValidatorShape12(),
        type: z
            .enum(['text', 'email', 'number', 'textarea', 'password', 'file', 'search'])
            .optional()
            .default('text'),
        validation: z.enum(['valid', 'invalid']).nullish(),
        ...createValidatorShape26(),
    })
    .strict();

export const zPracticeOption = z
    .object({
        disabled: z.boolean().optional().default(false),
        label: z.string().refine((value) => Array.from(value).length <= 2000),
        value: z.string().refine((value) => Array.from(value).length <= 200),
    })
    .strict();

export const zPracticeRangeProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        defaultValue: z.number().optional().default(50),
        disabled: z.boolean().optional().default(false),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        label: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .optional()
            .default(''),
        ...createValidatorShape6(),
        max: z.number().optional().default(100),
        ...createValidatorShape16(),
        min: z.number().optional().default(0),
        ...createValidatorShape17(),
        ...createValidatorShape3(),
        ...createValidatorShape22(),
        step: z.number().gt(0).optional().default(1),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zPracticeSelectProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        defaultValue: z
            .string()
            .refine((value) => Array.from(value).length <= 200)
            .optional()
            .default(''),
        disabled: z.boolean().optional().default(false),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        label: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .optional()
            .default(''),
        ...createValidatorShape1(),
        multiple: z.boolean().nullish(),
        ...createValidatorShape23(),
        options: z.array(zPracticeOption).max(50).optional(),
        ...createValidatorShape4(),
        required: z.boolean().optional().default(false),
        ...createValidatorShape24(),
        size: z.enum(['sm', 'lg']).nullish(),
        spacing: z.enum(['compact', 'normal', 'relaxed']).nullish(),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zProgressProps = z
    .object({
        ...createValidatorShape25(),
        animated: z.boolean().optional().default(false),
        ...createValidatorShape10(),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        label: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .optional()
            .default(''),
        ...createValidatorShape6(),
        max: z.number().optional().default(100),
        ...createValidatorShape16(),
        min: z.number().optional().default(0),
        ...createValidatorShape17(),
        ...createValidatorShape3(),
        ...createValidatorShape22(),
        striped: z.boolean().optional().default(false),
        ...createValidatorShape12(),
        value: z.number().optional().default(0),
        variant: createValidatorSchema21(),
        ...createValidatorShape26(),
    })
    .strict();

export const zRatioProps = z
    .object({
        ...createValidatorShape21(),
        aspectRatio: z.enum(['1x1', '4x3', '16x9', '21x9']).optional().default('16x9'),
        ...createValidatorShape11(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zRevealProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        defaultOpen: z.boolean().optional().default(false),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zRichTextProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        ...createValidatorShape20(),
        format: z.enum(['plain', 'html']),
        ...createValidatorShape27(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        text: z.string().refine((value) => Array.from(value).length <= 32000),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zSemanticTextProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        element: z.enum([
            'p',
            'h1',
            'h2',
            'h3',
            'h4',
            'h5',
            'h6',
            'div',
            'span',
            'lead',
            'legend',
            'label',
            'small',
        ]),
        ...createValidatorShape20(),
        format: z.enum(['plain', 'html']),
        ...createValidatorShape27(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        text: z.string().refine((value) => Array.from(value).length <= 32000),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zSlideAccordion = z
    .object({
        props: zAccordionProps,
        type: z.literal('Accordion'),
    })
    .strict();

export const zSlideAccordionItem = z
    .object({
        props: zAccordionItemProps,
        type: z.literal('AccordionItem'),
    })
    .strict();

export const zSlideAlert = z
    .object({
        props: zAlertProps,
        type: z.literal('Alert'),
    })
    .strict();

export const zSlideAudio = z
    .object({
        props: zAudioProps,
        type: z.literal('Audio'),
    })
    .strict();

export const zSlideBadge = z
    .object({
        props: zBadgeProps,
        type: z.literal('Badge'),
    })
    .strict();

export const zSlideBlockquote = z
    .object({
        props: zBootstrapProps,
        type: z.literal('Blockquote'),
    })
    .strict();

export const zSlideBreadcrumb = z
    .object({
        props: zBreadcrumbProps,
        type: z.literal('Breadcrumb'),
    })
    .strict();

export const zSlideBreadcrumbItem = z
    .object({
        props: zBreadcrumbItemProps,
        type: z.literal('BreadcrumbItem'),
    })
    .strict();

export const zSlideButton = z
    .object({
        props: zButtonProps,
        type: z.literal('Button'),
    })
    .strict();

export const zSlideButtonGroup = z
    .object({
        props: zButtonGroupProps,
        type: z.literal('ButtonGroup'),
    })
    .strict();

export const zSlideCard = z
    .object({
        props: zBootstrapProps,
        type: z.literal('Card'),
    })
    .strict();

export const zSlideCardBody = z
    .object({
        props: zBootstrapProps,
        type: z.literal('CardBody'),
    })
    .strict();

export const zSlideCardFooter = z
    .object({
        props: zBootstrapProps,
        type: z.literal('CardFooter'),
    })
    .strict();

export const zSlideCardGroup = z
    .object({
        props: zBootstrapProps,
        type: z.literal('CardGroup'),
    })
    .strict();

export const zSlideCardHeader = z
    .object({
        props: zBootstrapProps,
        type: z.literal('CardHeader'),
    })
    .strict();

export const zSlideCardImage = z
    .object({
        props: zCardImageProps,
        type: z.literal('CardImage'),
    })
    .strict();

export const zSlideCardImageOverlay = z
    .object({
        props: zBootstrapProps,
        type: z.literal('CardImageOverlay'),
    })
    .strict();

export const zSlideCardLink = z
    .object({
        props: zCardLinkProps,
        type: z.literal('CardLink'),
    })
    .strict();

export const zSlideCardSubtitle = z
    .object({
        props: zCardSubtitleProps,
        type: z.literal('CardSubtitle'),
    })
    .strict();

export const zSlideCardText = z
    .object({
        props: zRichTextProps,
        type: z.literal('CardText'),
    })
    .strict();

export const zSlideCardTitle = z
    .object({
        props: zCardTitleProps,
        type: z.literal('CardTitle'),
    })
    .strict();

export const zSlideCarousel = z
    .object({
        props: zCarouselProps,
        type: z.literal('Carousel'),
    })
    .strict();

export const zSlideCarouselItem = z
    .object({
        props: zCarouselItemProps,
        type: z.literal('CarouselItem'),
    })
    .strict();

export const zSlideCite = z
    .object({
        props: zBootstrapProps,
        type: z.literal('Cite'),
    })
    .strict();

export const zSlideCloseButton = z
    .object({
        props: zCloseButtonProps,
        type: z.literal('CloseButton'),
    })
    .strict();

export const zSlideColumnProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        extraExtraLargeOffset: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(11)
            .nullish(),
        extraExtraLargeOrder: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        extraExtraLargeWidth: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(1)
            .lte(12)
            .nullish(),
        extraExtraLargeWidthMode: z.enum(['fixed', 'equal', 'auto']).nullish(),
        extraLargeOffset: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(11)
            .nullish(),
        extraLargeOrder: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        extraLargeWidth: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(1)
            .lte(12)
            .nullish(),
        extraLargeWidthMode: z.enum(['fixed', 'equal', 'auto']).nullish(),
        ...createValidatorShape13(),
        largeOffset: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(11)
            .nullish(),
        largeOrder: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        largeWidth: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(1)
            .lte(12)
            .nullish(),
        largeWidthMode: z.enum(['fixed', 'equal', 'auto']).nullish(),
        ...createValidatorShape5(),
        mediumOffset: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(11)
            .nullish(),
        mediumOrder: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        mediumWidth: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(1)
            .lte(12)
            .nullish(),
        mediumWidthMode: z.enum(['fixed', 'equal', 'auto']).nullish(),
        ...createValidatorShape17(),
        mobileOffset: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(11)
            .nullish(),
        mobileOrder: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(-1)
            .lte(6)
            .nullish(),
        mobileWidth: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(1)
            .lte(12),
        mobileWidthMode: z.enum(['fixed', 'equal', 'auto']).nullish(),
        objectPosition: z.enum(['center', 'top', 'bottom', 'left', 'right']).nullish(),
        offset: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(11)
            .nullish(),
        opacity: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(100)
            .nullish(),
        order: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        ...createValidatorShape18(),
        ...createValidatorShape7(),
        parentId: z
            .string()
            .refine((value) => Array.from(value).length >= 1)
            .refine((value) => Array.from(value).length <= 100),
        ...createValidatorShape24(),
        smallOffset: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(11)
            .nullish(),
        smallOrder: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        smallWidth: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(1)
            .lte(12)
            .nullish(),
        smallWidthMode: z.enum(['fixed', 'equal', 'auto']).nullish(),
        spacing: z.enum(['compact', 'normal', 'relaxed']).nullish(),
        ...createValidatorShape12(),
        verticalAlign: z.enum(['baseline', 'top', 'middle', 'bottom']).nullish(),
        width: z.number().refine(Number.isInteger, { message: 'Expected integer' }).gte(1).lte(12),
        widthMode: z.enum(['fixed', 'equal', 'auto']).nullish(),
        widthValue: z.enum(['auto', '25', '50', '75', '100']).nullish(),
    })
    .strict();

export const zSlideColumn = z
    .object({
        props: zSlideColumnProps,
        type: z.literal('Column'),
    })
    .strict();

export const zSlideContainer = z
    .object({
        props: zContainerProps,
        type: z.literal('Container'),
    })
    .strict();

export const zSlideContentList = z
    .object({
        props: zContentListProps,
        type: z.literal('ContentList'),
    })
    .strict();

export const zSlideContentListItem = z
    .object({
        props: zBootstrapProps,
        type: z.literal('ContentListItem'),
    })
    .strict();

export const zSlideDescriptionDetails = z
    .object({
        props: zBootstrapProps,
        type: z.literal('DescriptionDetails'),
    })
    .strict();

export const zSlideDescriptionList = z
    .object({
        props: zBootstrapProps,
        type: z.literal('DescriptionList'),
    })
    .strict();

export const zSlideDescriptionTerm = z
    .object({
        props: zBootstrapProps,
        type: z.literal('DescriptionTerm'),
    })
    .strict();

export const zSlideDivider = z
    .object({
        props: zDividerProps,
        type: z.literal('Divider'),
    })
    .strict();

export const zSlideDropdown = z
    .object({
        props: zDropdownProps,
        type: z.literal('Dropdown'),
    })
    .strict();

export const zSlideDropdownDivider = z
    .object({
        props: zBootstrapProps,
        type: z.literal('DropdownDivider'),
    })
    .strict();

export const zSlideDropdownHeader = z
    .object({
        props: zRichTextProps,
        type: z.literal('DropdownHeader'),
    })
    .strict();

export const zSlideDropdownItem = z
    .object({
        props: zDropdownItemProps,
        type: z.literal('DropdownItem'),
    })
    .strict();

export const zSlideEmbed = z
    .object({
        props: zEmbedProps,
        type: z.literal('Embed'),
    })
    .strict();

export const zSlideFigcaption = z
    .object({
        props: zBootstrapProps,
        type: z.literal('Figcaption'),
    })
    .strict();

export const zSlideFigure = z
    .object({
        props: zBootstrapProps,
        type: z.literal('Figure'),
    })
    .strict();

export const zSlideFormControl = z
    .object({
        props: zPracticeInputProps,
        type: z.literal('FormControl'),
    })
    .strict();

export const zSlideFormLabel = z
    .object({
        props: zFormLabelProps,
        type: z.literal('FormLabel'),
    })
    .strict();

export const zSlideFormRange = z
    .object({
        props: zPracticeRangeProps,
        type: z.literal('FormRange'),
    })
    .strict();

export const zSlideFormSelect = z
    .object({
        props: zPracticeSelectProps,
        type: z.literal('FormSelect'),
    })
    .strict();

export const zSlideGroup = z
    .object({
        props: zGroupProps,
        type: z.literal('Group'),
    })
    .strict();

export const zSlideHeadingProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        level: z
            .union([
                z.literal(1),
                z.literal(2),
                z.literal(3),
                z.literal(4),
                z.literal(5),
                z.literal(6),
            ])
            .nullish(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        text: z.string().refine((value) => Array.from(value).length <= 32000),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zSlideHeading = z
    .object({
        props: zSlideHeadingProps,
        type: z.literal('Heading'),
    })
    .strict();

export const zSlideImageProps = z
    .object({
        alignSelf: z.enum(['auto', 'start', 'end', 'center', 'baseline', 'stretch']).nullish(),
        alignment: z.enum(['start', 'center', 'end']),
        ...createValidatorShape66(),
        ...createValidatorShape11(),
        caption: z.string().refine((value) => Array.from(value).length <= 2000),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape1(),
        objectFit: z.enum(['contain', 'cover', 'fill', 'scale-down', 'none']).nullish(),
        ...createValidatorShape3(),
        rounded: z.enum(['0', '1', '2', '3', '4', '5', 'circle', 'pill']).nullish(),
        roundedCircle: z.boolean().nullish(),
        shadow: z.enum(['none', 'sm', 'normal', 'lg']).nullish(),
        size: z.enum(['small', 'medium', 'large', 'full']),
        src: z.string().refine((value) => Array.from(value).length <= 2048),
        ...createValidatorShape12(),
        thumbnail: z.boolean().nullish(),
        ...createValidatorShape26(),
    })
    .strict();

export const zSlideImage = z
    .object({
        props: zSlideImageProps,
        type: z.literal('Image'),
    })
    .strict();

export const zSlideIndicator = z
    .object({
        props: zBadgeProps,
        type: z.literal('Indicator'),
    })
    .strict();

export const zSlideInputGroup = z
    .object({
        props: zInputGroupProps,
        type: z.literal('InputGroup'),
    })
    .strict();

export const zSlideInputGroupText = z
    .object({
        props: zRichTextProps,
        type: z.literal('InputGroupText'),
    })
    .strict();

export const zSlideListGroup = z
    .object({
        props: zListGroupProps,
        type: z.literal('ListGroup'),
    })
    .strict();

export const zSlideListGroupItem = z
    .object({
        props: zListGroupItemProps,
        type: z.literal('ListGroupItem'),
    })
    .strict();

export const zSlideModal = z
    .object({
        props: zModalProps,
        type: z.literal('Modal'),
    })
    .strict();

export const zSlideNav = z
    .object({
        props: zNavigationProps,
        type: z.literal('Nav'),
    })
    .strict();

export const zSlideNavLink = z
    .object({
        props: zNavigationLinkProps,
        type: z.literal('NavLink'),
    })
    .strict();

export const zSlideNavbar = z
    .object({
        props: zNavbarProps,
        type: z.literal('Navbar'),
    })
    .strict();

export const zSlideNavbarBrand = z
    .object({
        props: zNavigationLinkProps,
        type: z.literal('NavbarBrand'),
    })
    .strict();

export const zSlideNavbarCollapse = z
    .object({
        props: zBootstrapProps,
        type: z.literal('NavbarCollapse'),
    })
    .strict();

export const zSlideNavbarToggle = z
    .object({
        props: zBootstrapProps,
        type: z.literal('NavbarToggle'),
    })
    .strict();

export const zSlideOffcanvas = z
    .object({
        props: zOffcanvasProps,
        type: z.literal('Offcanvas'),
    })
    .strict();

export const zSlidePagination = z
    .object({
        props: zPaginationProps,
        type: z.literal('Pagination'),
    })
    .strict();

export const zSlidePaginationItem = z
    .object({
        props: zPaginationItemProps,
        type: z.literal('PaginationItem'),
    })
    .strict();

export const zSlidePlaceholder = z
    .object({
        props: zPlaceholderProps,
        type: z.literal('Placeholder'),
    })
    .strict();

export const zSlidePlaceholderButton = z
    .object({
        props: zPlaceholderButtonProps,
        type: z.literal('PlaceholderButton'),
    })
    .strict();

export const zSlidePopover = z
    .object({
        props: zPopoverProps,
        type: z.literal('Popover'),
    })
    .strict();

export const zSlidePracticeCheck = z
    .object({
        props: zPracticeCheckProps,
        type: z.literal('PracticeCheck'),
    })
    .strict();

export const zSlidePracticeInput = z
    .object({
        props: zPracticeInputProps,
        type: z.literal('PracticeInput'),
    })
    .strict();

export const zSlidePracticeRange = z
    .object({
        props: zPracticeRangeProps,
        type: z.literal('PracticeRange'),
    })
    .strict();

export const zSlidePracticeSelect = z
    .object({
        props: zPracticeSelectProps,
        type: z.literal('PracticeSelect'),
    })
    .strict();

export const zSlideProgress = z
    .object({
        props: zProgressProps,
        type: z.literal('Progress'),
    })
    .strict();

export const zSlideProgressGroup = z
    .object({
        props: zBootstrapProps,
        type: z.literal('ProgressGroup'),
    })
    .strict();

export const zSlideRatio = z
    .object({
        props: zRatioProps,
        type: z.literal('Ratio'),
    })
    .strict();

export const zSlideReveal = z
    .object({
        props: zRevealProps,
        type: z.literal('Reveal'),
    })
    .strict();

export const zSlideRowProps = z
    .object({
        alignSelf: z.enum(['auto', 'start', 'end', 'center', 'baseline', 'stretch']).nullish(),
        alignment: z.enum(['start', 'center', 'end', 'stretch']),
        ariaLabel: z
            .string()
            .refine((value) => Array.from(value).length <= 1000)
            .nullish(),
        ...createValidatorShape11(),
        colorMode: z.enum(['light', 'dark']).nullish(),
        columns: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(1)
            .lte(6)
            .nullish(),
        columnsLg: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(1)
            .lte(6)
            .nullish(),
        columnsMd: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(1)
            .lte(6)
            .nullish(),
        columnsSm: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(1)
            .lte(6)
            .nullish(),
        columnsXl: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(1)
            .lte(6)
            .nullish(),
        columnsXxl: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(1)
            .lte(6)
            .nullish(),
        cssClasses: z
            .string()
            .refine((value) => Array.from(value).length <= 1024)
            .check(patternCheck(String.raw`^[a-zA-Z0-9_ :.-]*$`))
            .nullish(),
        ...createValidatorShape8(),
        ...createValidatorShape20(),
        gap: z.number().refine(Number.isInteger, { message: 'Expected integer' }).gte(0).lte(5),
        gutterXLg: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        gutterXMd: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        gutterXSm: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        gutterXXl: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        gutterXXxl: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        gutterYLg: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        gutterYMd: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        gutterYSm: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        gutterYXl: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        gutterYXxl: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        heightValue: z.enum(['auto', '25', '50', '75', '100']).nullish(),
        horizontalGap: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        id: z
            .string()
            .refine((value) => Array.from(value).length >= 1)
            .refine((value) => Array.from(value).length <= 100),
        justify: z.enum(['start', 'center', 'end', 'between', 'around', 'evenly']).nullish(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        verticalAlign: z.enum(['baseline', 'top', 'middle', 'bottom']).nullish(),
        verticalGap: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        widthValue: z.enum(['auto', '25', '50', '75', '100']).nullish(),
        wrap: z.boolean().nullish(),
    })
    .strict();

export const zSlideRow = z
    .object({
        props: zSlideRowProps,
        type: z.literal('Row'),
    })
    .strict();

export const zSlideTabContent = z
    .object({
        props: zBootstrapProps,
        type: z.literal('TabContent'),
    })
    .strict();

export const zSlideTableBody = z
    .object({
        props: zBootstrapProps,
        type: z.literal('TableBody'),
    })
    .strict();

export const zSlideTableCaption = z
    .object({
        props: zBootstrapProps,
        type: z.literal('TableCaption'),
    })
    .strict();

export const zSlideTableFoot = z
    .object({
        props: zBootstrapProps,
        type: z.literal('TableFoot'),
    })
    .strict();

export const zSlideTableHead = z
    .object({
        props: zBootstrapProps,
        type: z.literal('TableHead'),
    })
    .strict();

export const zSlideTableRow = z
    .object({
        props: zBootstrapProps,
        type: z.literal('TableRow'),
    })
    .strict();

export const zSlideText = z
    .object({
        props: zSemanticTextProps,
        type: z.literal('Text'),
    })
    .strict();

export const zSlideTextProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        text: z.string().refine((value) => Array.from(value).length <= 32000),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zSlideParagraph = z
    .object({
        props: zSlideTextProps,
        type: z.literal('Paragraph'),
    })
    .strict();

export const zSpinnerProps = z
    .object({
        ...createValidatorShape25(),
        animation: z.enum(['border', 'grow']).optional().default('border'),
        ...createValidatorShape10(),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        label: z
            .string()
            .refine((value) => Array.from(value).length >= 1)
            .refine((value) => Array.from(value).length <= 200)
            .optional()
            .default('Loading...'),
        ...createValidatorShape0(),
        ...createValidatorShape24(),
        size: z.literal('sm').nullish(),
        spacing: z.enum(['compact', 'normal', 'relaxed']).nullish(),
        ...createValidatorShape12(),
        variant: createValidatorSchema21(),
        ...createValidatorShape26(),
    })
    .strict();

export const zSlideSpinner = z
    .object({
        props: zSpinnerProps,
        type: z.literal('Spinner'),
    })
    .strict();

export const zStackProps = z
    .object({
        align: z.enum(['start', 'center', 'end', 'stretch']).optional().default('stretch'),
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        direction: z.enum(['horizontal', 'vertical']).optional().default('vertical'),
        directionLg: z.enum(['horizontal', 'vertical']).nullish(),
        directionMd: z.enum(['horizontal', 'vertical']).nullish(),
        directionSm: z.enum(['horizontal', 'vertical']).nullish(),
        directionXl: z.enum(['horizontal', 'vertical']).nullish(),
        directionXxl: z.enum(['horizontal', 'vertical']).nullish(),
        ...createValidatorShape8(),
        ...createValidatorShape20(),
        gap: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .optional()
            .default(3),
        gapLg: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        gapMd: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        gapSm: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        gapXl: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        gapXxl: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(5)
            .nullish(),
        ...createValidatorShape27(),
        justify: z
            .enum(['start', 'center', 'end', 'between', 'around', 'evenly'])
            .optional()
            .default('start'),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
        wrap: z.boolean().optional().default(true),
    })
    .strict();

export const zSlideStack = z
    .object({
        props: zStackProps,
        type: z.literal('Stack'),
    })
    .strict();

export const zTabContainerProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        defaultActiveKey: z
            .string()
            .refine((value) => Array.from(value).length <= 200)
            .optional()
            .default('home'),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zSlideTabContainer = z
    .object({
        props: zTabContainerProps,
        type: z.literal('TabContainer'),
    })
    .strict();

export const zTabPaneProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        eventKey: z.string().refine((value) => Array.from(value).length <= 200),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zSlideTabPane = z
    .object({
        props: zTabPaneProps,
        type: z.literal('TabPane'),
    })
    .strict();

export const zTabProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        disabled: z.boolean().optional().default(false),
        ...createValidatorShape8(),
        eventKey: z.string().refine((value) => Array.from(value).length <= 200),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        title: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .optional()
            .default(''),
        ...createValidatorShape26(),
    })
    .strict();

export const zSlideTab = z
    .object({
        props: zTabProps,
        type: z.literal('Tab'),
    })
    .strict();

export const zTableCellProps = z
    .object({
        ...createValidatorShape9(),
        colSpan: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(1)
            .lte(12)
            .optional()
            .default(1),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape65(),
        ...createValidatorShape29(),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zSlideTableCell = z
    .object({
        props: zTableCellProps,
        type: z.literal('TableCell'),
    })
    .strict();

export const zTableHeaderProps = z
    .object({
        ...createValidatorShape9(),
        colSpan: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(1)
            .lte(12)
            .optional()
            .default(1),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape65(),
        scope: z.enum(['col', 'row', 'colgroup', 'rowgroup']).optional().default('col'),
        ...createValidatorShape29(),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zSlideTableHeader = z
    .object({
        props: zTableHeaderProps,
        type: z.literal('TableHeader'),
    })
    .strict();

export const zTableProps = z
    .object({
        ...createValidatorShape9(),
        bordered: z.boolean().optional().default(false),
        borderless: z.boolean().nullish(),
        captionTop: z.boolean().nullish(),
        colorMode: z.enum(['light', 'dark']).nullish(),
        compact: z.boolean().nullish(),
        cssClasses: z
            .string()
            .refine((value) => Array.from(value).length <= 1024)
            .check(patternCheck(String.raw`^[a-zA-Z0-9_ :.-]*$`))
            .nullish(),
        ...createValidatorShape8(),
        ...createValidatorShape15(),
        hover: z.boolean().optional().default(false),
        id: z
            .string()
            .refine((value) => Array.from(value).length >= 1)
            .refine((value) => Array.from(value).length <= 100),
        ...createValidatorShape0(),
        responsive: z.boolean().optional().default(true),
        responsiveBreakpoint: z.enum(['sm', 'md', 'lg', 'xl', 'xxl']).nullish(),
        ...createValidatorShape22(),
        striped: z.boolean().optional().default(false),
        stripedColumns: z.boolean().nullish(),
        ...createValidatorShape12(),
        variant: createValidatorSchema14(),
        ...createValidatorShape26(),
    })
    .strict();

export const zSlideTable = z
    .object({
        props: zTableProps,
        type: z.literal('Table'),
    })
    .strict();

export const zBootstrapBlock = z.union([
    zSlideCloseButton,
    zSlidePlaceholder,
    zSlidePlaceholderButton,
    zSlideSpinner,
    zSlideFormLabel,
    zSlideTabContainer,
    zSlideTabContent,
    zSlideTabPane,
    zSlideNavbar,
    zSlideNavbarBrand,
    zSlideNavbarToggle,
    zSlideNavbarCollapse,
    zSlideNav,
    zSlideNavLink,
    zSlidePagination,
    zSlidePaginationItem,
    zSlideInputGroup,
    zSlideInputGroupText,
    zSlideProgressGroup,
    zSlideDropdownDivider,
    zSlideDropdownHeader,
    zSlideStack,
    zSlideDivider,
    zSlideAlert,
    zSlideContentList,
    zSlideContentListItem,
    zSlideDescriptionList,
    zSlideDescriptionTerm,
    zSlideDescriptionDetails,
    zSlideContainer,
    zSlideText,
    zSlideFigure,
    zSlideBlockquote,
    zSlideFigcaption,
    zSlideCite,
    zSlideTable,
    zSlideTableHead,
    zSlideTableBody,
    zSlideTableFoot,
    zSlideTableRow,
    zSlideTableHeader,
    zSlideTableCell,
    zSlideTableCaption,
    zSlideIndicator,
    zSlideBadge,
    zSlideListGroup,
    zSlideListGroupItem,
    zSlideCard,
    zSlideCardHeader,
    zSlideCardBody,
    zSlideCardFooter,
    zSlideCardTitle,
    zSlideCardSubtitle,
    zSlideCardText,
    zSlideCardLink,
    zSlideCardImage,
    zSlideCardImageOverlay,
    zSlideCardGroup,
]);

export const zTabsProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        defaultActiveKey: z
            .string()
            .refine((value) => Array.from(value).length <= 200)
            .optional()
            .default(''),
        ...createValidatorShape8(),
        fill: z.boolean().optional().default(false),
        ...createValidatorShape13(),
        justify: z.boolean().optional().default(false),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        ...createValidatorShape12(),
        variant: z.enum(['tabs', 'pills', 'underline']).optional().default('tabs'),
        ...createValidatorShape26(),
    })
    .strict();

export const zSlideTabs = z
    .object({
        props: zTabsProps,
        type: z.literal('Tabs'),
    })
    .strict();

export const zToastProps = z
    .object({
        ...createValidatorShape21(),
        autohide: z.boolean().optional().default(false),
        ...createValidatorShape11(),
        ...createValidatorShape28(),
        defaultOpen: z.boolean().optional().default(true),
        delay: z
            .number()
            .refine(Number.isInteger, { message: 'Expected integer' })
            .gte(0)
            .lte(120000)
            .optional()
            .default(5000),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        ...createValidatorShape22(),
        subtitle: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .nullish(),
        ...createValidatorShape12(),
        title: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .optional()
            .default(''),
        ...createValidatorShape26(),
    })
    .strict();

export const zSlideToast = z
    .object({
        props: zToastProps,
        type: z.literal('Toast'),
    })
    .strict();

export const zTooltipProps = z
    .object({
        ...createValidatorShape9(),
        ...createValidatorShape28(),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape0(),
        placement: z.enum(['top', 'bottom', 'start', 'end']).optional().default('top'),
        ...createValidatorShape22(),
        text: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .optional()
            .default(''),
        ...createValidatorShape12(),
        triggerText: z
            .string()
            .refine((value) => Array.from(value).length <= 2000)
            .nullish(),
        ...createValidatorShape26(),
    })
    .strict();

export const zSlideTooltip = z
    .object({
        props: zTooltipProps,
        type: z.literal('Tooltip'),
    })
    .strict();

export const zVideoProps = z
    .object({
        ...createValidatorShape21(),
        autoPlay: z.boolean().optional().default(false),
        ...createValidatorShape11(),
        ...createValidatorShape48(),
        ...createValidatorShape8(),
        ...createValidatorShape13(),
        ...createValidatorShape74(),
        ...createValidatorShape2(),
        muted: z.boolean().optional().default(false),
        ...createValidatorShape3(),
        poster: z
            .string()
            .refine((value) => Array.from(value).length <= 2048)
            .optional()
            .default(''),
        ...createValidatorShape22(),
        src: z
            .string()
            .refine((value) => Array.from(value).length <= 2048)
            .optional()
            .default(''),
        ...createValidatorShape12(),
        ...createValidatorShape26(),
    })
    .strict();

export const zSlideVideo = z
    .object({
        props: zVideoProps,
        type: z.literal('Video'),
    })
    .strict();

export const zInteractionBlock = z.union([
    zSlideFormControl,
    zSlideFormSelect,
    zSlideFormRange,
    zSlideGroup,
    zSlideRatio,
    zSlideAccordion,
    zSlideAccordionItem,
    zSlideTabs,
    zSlideTab,
    zSlideButton,
    zSlideButtonGroup,
    zSlideReveal,
    zSlideTooltip,
    zSlidePopover,
    zSlideCarousel,
    zSlideCarouselItem,
    zSlideProgress,
    zSlideModal,
    zSlideOffcanvas,
    zSlideDropdown,
    zSlideToast,
    zSlidePracticeInput,
    zSlidePracticeSelect,
    zSlidePracticeCheck,
    zSlidePracticeRange,
    zSlideBreadcrumb,
    zSlideBreadcrumbItem,
    zSlideVideo,
    zSlideAudio,
    zSlideEmbed,
    zSlideDropdownItem,
]);
