import { describe, expect, it } from 'vitest';
import { ZodDefault, ZodNullable, ZodObject, ZodOptional, ZodString } from 'zod';
import * as validators from "../../../src/contracts/zod.gen";
import { schemas } from "../../../src/contracts/semantics.gen";

const responsiveSpacing = [
    'marginSm', 'marginMd', 'marginLg', 'marginXl', 'marginXxl',
    'paddingSm', 'paddingMd', 'paddingLg', 'paddingXl', 'paddingXxl',
];
const dimensionalSpacing = [
    'marginTop', 'marginBottom', 'marginStart', 'marginEnd',
    'paddingTop', 'paddingBottom', 'paddingStart', 'paddingEnd',
];
const stringContracts = [
    { name: 'ariaLabel', value: 'Accessible component', maximum: 1000 },
    { name: 'alt', value: 'Description of the image', maximum: 1000 },
    { name: 'cssClasses', value: 'content-item accessible', maximum: 1024 },
    { name: 'eventKey', value: 'selected-tab', maximum: 200 },
    { name: 'text', value: 'Readable content', maximum: 32000 },
];

function propertySchema(name: string, value: unknown) {
    return name.endsWith('Props') && value instanceof ZodObject ? [{ name, schema: value }] : [];
}
const propertySchemas = Object.entries(validators).flatMap(([name, value]) => propertySchema(name, value));
function acceptsStringValues(schema: unknown): boolean {
    if (schema instanceof ZodString) return true;
    if (schema instanceof ZodDefault || schema instanceof ZodNullable || schema instanceof ZodOptional) {
        return acceptsStringValues(schema.unwrap());
    }
    return false;
}

describe('generated component property contracts', () => {
    it('validates select option identities, Unicode bounds, defaults and closed object fields', () => {
        expect(validators.zPracticeOption.parse({ label: '😀'.repeat(2000), value: 'x'.repeat(200) })).toEqual({
            label: '😀'.repeat(2000), value: 'x'.repeat(200), disabled: false,
        });
        for (const value of [
            { label: 'x'.repeat(2001), value: 'allowed' },
            { label: 'Allowed', value: 'x'.repeat(201) },
            { label: 1, value: 'allowed' },
            { label: 'Allowed', value: 1 },
            { label: 'Allowed', value: 'allowed', unsupported: true },
        ]) expect(validators.zPracticeOption.safeParse(value).success).toBe(false);
    });

    it('keeps the declared semantic extension inventory available to consumers', () => {
        expect(schemas).toEqual({});
        expect(propertySchemas.map(({ name }) => name)).toEqual(expect.arrayContaining([
            'zSlideImageProps', 'zSlideColumnProps', 'zSlideTextProps',
        ]));
    });

    it.each(propertySchemas)('$name validates explicit optional content and responsive appearance', ({ schema }) => {
        for (const [name, field] of Object.entries(schema.shape)) {
            if (!acceptsStringValues(field)) continue;
            const sample = ['maxWidth', 'maxHeight', 'minWidth', 'minHeight'].includes(name) ? '1rem' : 'contract-value';
            expect(field.safeParse(sample).success, `${name} explicit string`).toBe(true);
            expect(field.safeParse(1).success, `${name} does not coerce numbers`).toBe(false);
        }
        for (const name of responsiveSpacing) {
            const field = schema.shape[name];
            if (!field) continue;
            expect(field.safeParse('1 2').success, name).toBe(true);
            expect(field.safeParse('😀'.repeat(160)).success, `${name} Unicode boundary`).toBe(true);
            expect(field.safeParse('😀'.repeat(161)).success, `${name} Unicode overflow`).toBe(false);
            expect(field.safeParse(160).success, `${name} strict string`).toBe(false);
        }
        for (const name of dimensionalSpacing) {
            const field = schema.shape[name];
            if (!field) continue;
            expect(field.safeParse('1.5rem').success, name).toBe(true);
            expect(field.safeParse('1.5').success, `${name} requires a unit`).toBe(false);
            expect(field.safeParse(0).success, `${name} numeric spacing token`).toBe(true);
            expect(field.safeParse(6).success, `${name} invalid spacing token`).toBe(false);
        }
        for (const { name, value, maximum } of stringContracts) {
            const field = schema.shape[name];
            if (!field) continue;
            expect(field.safeParse(value).success, name).toBe(true);
            expect(field.safeParse('x'.repeat(maximum + 1)).success, `${name} length limit`).toBe(false);
            expect(field.safeParse(false).success, `${name} strict string`).toBe(false);
        }
    });
});
