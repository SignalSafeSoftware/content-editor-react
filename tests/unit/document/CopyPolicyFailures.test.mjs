import { afterEach, expect, it, vi } from 'vitest';
import * as registry from "../../../src/blocks/bootstrap/bootstrapRegistry";
import { requiredParents } from "../../../src/document/tree/contentContainment";
import { copyContentFamily } from "../../../src/document/commands/contentCopy";

const originalParents = requiredParents.NavLink;
afterEach(() => { Reflect.set(requiredParents, 'NavLink', originalParents); vi.restoreAllMocks(); });

it.each([{ owners: ['NavLink'] }, { owners: ['UnknownOwner'] }])('refuses malformed or cyclic ownership metadata $owners without looping', ({ owners }) => {
    const link = registry.createBootstrapBlock('NavLink', 'link');
    Reflect.set(requiredParents, 'NavLink', owners);
    expect(copyContentFamily([link], [], link.props.id, { maxBlocks: 100 })).toBeNull();
});

it.each(['TabContainer', 'Nav', 'NavLink'])('refuses a registry factory returning the wrong %s context kind', kind => {
    const pane = registry.createBootstrapBlock('TabPane', 'pane');
    const original = registry.createBootstrapBlock;
    vi.spyOn(registry, 'createBootstrapBlock').mockImplementation((type, id, parentId) =>
        original(type === kind ? 'Text' : type, id, parentId));
    expect(copyContentFamily([pane], [], pane.props.id, { maxBlocks: 100 })).toBeNull();
});
