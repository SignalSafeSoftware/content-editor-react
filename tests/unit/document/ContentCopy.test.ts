import { expect, it } from 'vitest';
import { createBootstrapFamily } from "../../../src/blocks/bootstrap/bootstrapFamilies";
import { BOOTSTRAP_BLOCK_TYPES, createBootstrapBlock, isBootstrapBlockType } from "../../../src/blocks/bootstrap/bootstrapRegistry";
import { IMAGE_DEFAULT_PROPS } from "../../../src/blocks/bootstrap/ContentImage";
import { copyContentFamily } from "../../../src/document/commands/contentCopy";
import type { ContentBlock } from "../../../src/document/contentModel";
import { requiredParents } from "../../../src/document/tree/contentContainment";
import { reusableContentIssues } from "../../../src/document/validation/contentTreeValidation";

it('copies every registry family and nested child into a valid detached tree without changing the source', () => {
    let cases = 0;
    for (const type of BOOTSTRAP_BLOCK_TYPES) {
        const types: string[] = [];
        let next: string = type;
        while (requiredParents[next]?.length) { next = requiredParents[next][0]; types.unshift(next); }
        const owners: ContentBlock[] = [];
        for (const owner of types) {
            if (!isBootstrapBlockType(owner)) throw new Error('Invalid owner');
            owners.push(createBootstrapBlock(owner, `owner-${owners.length}`, owners.at(-1)?.props.id));
        }
        const { additions } = createBootstrapFamily(type, owners.at(-1), (id, parentId) => ({
            type: 'Image', props: { ...IMAGE_DEFAULT_PROPS, id, parentId },
        }));
        const source = [...owners, ...additions];
        expect(reusableContentIssues(source), type).toEqual([]);
        const before = structuredClone(source);
        for (const block of source) {
            const copied = copyContentFamily(source, [], block.props.id, { maxBlocks: 100 });
            expect(copied, `${type}/${block.type}`).not.toBeNull();
            if (!copied) throw new Error('Missing copied family');
            expect(reusableContentIssues(copied), `${type}/${block.type}`).toEqual([]);
            expect(copied.every(item => !source.some(original => original.props.id === item.props.id))).toBe(true);
            cases++;
        }
        expect(source).toEqual(before);
    }
    expect(cases).toBeGreaterThan(200);
});
it('rejects unavailable sources, excessive families and invalid destinations without changing either input', () => {
    const block = createBootstrapBlock('Text', 'text');
    expect(copyContentFamily([block], [], 'missing', { maxBlocks: 100 })).toBeNull();
    expect(copyContentFamily([block], [], 'text', { maxBlocks: 0 })).toBeNull();
    for (const maxBlocks of [-1, NaN, Infinity, 1.5]) expect(copyContentFamily([block], [], 'text', { maxBlocks })).toBeNull();
    expect(copyContentFamily([block], [createBootstrapBlock('NavLink', 'invalid')], 'text', { maxBlocks: 100 })).toBeNull();
});
