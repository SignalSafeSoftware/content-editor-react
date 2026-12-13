import { createElement } from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { BootstrapBlockRenderer } from "../../../../src/blocks/bootstrap/BootstrapBlockRenderer";
import { ContentInteractionProvider } from "../../../../src/runtime/ContentInteractionProvider";
import { BOOTSTRAP_BLOCK_TYPES, createBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";
import { createBootstrapFamily } from "../../../../src/blocks/bootstrap/bootstrapFamilies";
import { contentBlockSchema } from "../../../../src/document/validation/componentValidation";
import { requiredParents } from "../../../../src/document/tree/contentContainment";
import { reusableContentIssues } from "../../../../src/document/validation/contentTreeValidation";
import { IMAGE_DEFAULT_PROPS } from "../../../../src/blocks/bootstrap/ContentImage";

beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
afterEach(async () => { cleanup(); await act(() => vi.runOnlyPendingTimersAsync()); vi.useRealTimers(); });

function minimal(block) {
    let result = structuredClone(block);
    for (const name of Object.keys(result.props)) {
        if (name === 'id' || name === 'parentId' || name === 'eventKey') continue;
        const props = { ...result.props };
        delete props[name];
        const candidate = { ...result, props };
        if (contentBlockSchema.safeParse(candidate).success) result = candidate;
    }
    return result;
}

it.each(BOOTSTRAP_BLOCK_TYPES)('renders schema-valid minimal %s contracts with stable addressable ownership', async type => {
    const chain = [];
    let ownerType = type;
    while (requiredParents[ownerType]?.length) {
        ownerType = requiredParents[ownerType][0];
        chain.unshift(ownerType);
    }
    const owners = [];
    for (const kind of chain) owners.push(createBootstrapBlock(kind, `owner-${owners.length}`, owners.at(-1)?.props.id));
    const { additions } = createBootstrapFamily(type, owners.at(-1), (id, parentId) => ({ type: 'Image', props: { ...IMAGE_DEFAULT_PROPS, id, parentId } }));
    const original = [...owners, ...additions];
    const blocks = original.map(minimal);
    expect(reusableContentIssues(blocks), type).toEqual([]);
    const before = structuredClone(blocks);
    const children = parentId => blocks.filter(block => block.props.parentId === parentId).map(block => createElement(
        BootstrapBlockRenderer, { key: block.props.id, block },
        blocks.some(child => child.props.parentId === block.props.id) ? children(block.props.id) : undefined,
    ));
    const view = render(createElement(ContentInteractionProvider, { authoring: true, blocks }, children()));
    await act(async () => { await Promise.resolve(); });
    const markup = view.container.innerHTML;
    expect(markup, type).toContain('id=');
    expect(blocks).toEqual(before);
});
