import {
    BOOTSTRAP_BLOCK_TYPES,
    bootstrapBlockDefinition,
    createBootstrapBlock,
} from '@signalsafe/content-editor-react/bootstrapRegistry';
import { describe, expect, it } from 'vitest';
import { contentBlockSchema } from "../../../../src/document/validation/componentValidation";

describe('portable Bootstrap registry defaults', () => {
    it.each(BOOTSTRAP_BLOCK_TYPES)(
        'constructs a schema-valid %s while preserving exact owner identities',
        (type) => {
            const block = createBootstrapBlock(type, 'id:😀', 'owner:😀');
            expect(block.type).toBe(type);
            expect(block.props.id).toBe('id:😀');
            expect(block.props.parentId).toBe('owner:😀');
            const result = contentBlockSchema.safeParse(block);
            expect(result.success, JSON.stringify(result)).toBe(true);
            expect(bootstrapBlockDefinition(type).properties.length).toBeGreaterThan(0);
            if(type === 'Column') expect(()=>createBootstrapBlock(type, 'unowned', '')).toThrow('owning Row');
            else expect(createBootstrapBlock(type, 'unowned', '').props).not.toHaveProperty('parentId');
        },
    );
    it('returns independent custom field definitions so one inspector cannot mutate another inspector', () => {
        const first = bootstrapBlockDefinition('TableCell').properties.find(
            (field) => field.name === 'colSpan',
        );
        const second = bootstrapBlockDefinition('TableCell').properties.find(
            (field) => field.name === 'colSpan',
        );
        expect(first).toEqual(second);
        expect(first).not.toBe(second);
    });
});

it('recognizes supported block families and reads only editable scalar property values', async () => {
    const { isBootstrapBlock, isBootstrapBlockType, bootstrapPropertyValue, bootstrapBlockGroups } =
        await import('@signalsafe/content-editor-react/bootstrapRegistry');
    expect(bootstrapBlockGroups.flatMap((group) => group.types)).toEqual(BOOTSTRAP_BLOCK_TYPES);
    expect(isBootstrapBlockType('Button')).toBe(true);
    expect(isBootstrapBlockType('Unknown')).toBe(false);
    expect(isBootstrapBlock({ type: 'Heading', props: { id: 'heading', text: 'Text' } })).toBe(
        false,
    );
    expect(isBootstrapBlock(createBootstrapBlock('Button', 'button'))).toBe(true);
    const block = {
        props: { id: 'values', text: 'value', count: 0, enabled: false, object: {}, empty: null },
    };
    for (const [name, expected] of [
        ['text', 'value'],
        ['count', 0],
        ['enabled', false],
        ['object', null],
        ['empty', null],
        ['missing', null],
    ] as const)
        expect(bootstrapPropertyValue(block, name)).toBe(expected);
});

it.each(['Unknown', 'constructor', '__proto__', '', 'Text '])(
    'rejects unsupported JavaScript block IDs with an actionable error: %s',
    (type) => {
        // JavaScript callers do not receive the public TypeScript union check.
        expect(() => Reflect.apply(createBootstrapBlock, undefined, [type, 'id'])).toThrow(
            new TypeError(
                `Unsupported Bootstrap block type "${type}". Choose a supported BootstrapBlockType.`,
            ),
        );
    },
);
