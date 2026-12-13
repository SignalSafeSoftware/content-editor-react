import type { Config, Data, DefaultComponents, PuckAction, Slot } from '@puckeditor/core';
import { createElement } from 'react';
import { expect, it, vi } from 'vitest';
import { contentEditorUpdate } from "../../../../src/editor/canvas/contentEditorUpdate";

const config: Config = {
    root: { fields: { sections: { type: 'slot' } } },
    components: {
        Text: { fields: { text: { type: 'text' } }, render: () => createElement('span') },
        Group: { fields: { nested: { type: 'object', objectFields: { items: { type: 'array', arrayFields: { body: { type: 'slot' } } } } } }, render: () => createElement('span') },
    },
};
const text = (id = 'text', value = 'Initial') => ({ type: 'Text', props: { id, text: value } });
function document(): Data<DefaultComponents, { title?: string; sections?: Slot; metadata?: Record<string, string> }> {
    return { root: { props: { title: 'Page' } }, content: [text()] };
}
const selector = () => ({ index: 0, zone: 'root:default-zone' });
function expectBulk(action: PuckAction | null, next: Data) {
    expect(action?.type).toBe('setData');
    if (action?.type !== 'setData' || typeof action.data !== 'function') throw new Error('Expected a full functional replacement');
    expect(action.recordHistory).toBe(false);
    expect(action.data(document())).toEqual({ ...next, zones: next.zones ?? {} });
}

it('ignores object key order, engine-supplied empty slots and absent empty legacy zones', () => {
    const before = document();
    before.root.props = { sections: [], title: 'Page' };
    before.zones = {};
    const after = document();
    after.content = [{ props: { text: 'Initial', id: 'text' }, type: 'Text' }];
    expect(contentEditorUpdate(before, after, config, selector)).toBeNull();
});

it('preserves distinct Unicode metadata keys regardless of insertion order', () => {
    const entries: [string, string][] = [
        ['é', 'Composed'], ['e\u0301', 'Decomposed'],
        ['a\u200b', 'Zero-width space'], ['a\u200c', 'Zero-width non-joiner'],
    ];
    const before = document(), after = document();
    if (!before.root.props || !after.root.props) throw new Error('Missing fixture root props');
    before.root.props.metadata = Object.fromEntries(entries);
    after.root.props.metadata = Object.fromEntries([...entries].reverse());
    expect(contentEditorUpdate(before, after, config, selector)).toBeNull();
    after.root.props.metadata['e\u0301'] = 'Changed';
    expect(contentEditorUpdate(before, after, config, selector)).toEqual({ type: 'replaceRoot', root: after.root, recordHistory: false });
});

it('replaces a single component including readOnly metadata and cleared optional properties', () => {
    const before = document(), after = document();
    before.content[0] = { ...text(), readOnly: { text: true } };
    after.content[0] = { ...text('text', 'Changed'), readOnly: { text: false } };
    expect(contentEditorUpdate(before, after, config, selector)).toEqual({ type: 'replace', destinationIndex: 0, destinationZone: 'root:default-zone', data: after.content[0], recordHistory: false });
    const noZone = () => ({ index: 0 });
    expect(contentEditorUpdate(before, after, config, noZone)).toMatchObject({ destinationZone: 'root:default-zone' });
});

it('tracks configured nested object and array slots without treating opaque arrays as child nodes', () => {
    const before = document(), after = document();
    before.content = [{ type: 'Group', props: { id: 'group', nested: { items: [{ body: [text()] }] }, opaque: [1, 2] } }];
    after.content = [{ type: 'Group', props: { id: 'group', nested: { items: [{ body: [text('text', 'Changed')] }] }, opaque: [1, 2] } }];
    const locate = vi.fn(() => ({ index: 0, zone: 'group:nested.items[0].body' }));
    expect(contentEditorUpdate(before, after, config, locate)).toMatchObject({ type: 'replace', data: text('text', 'Changed'), destinationZone: 'group:nested.items[0].body' });
    expect(locate).toHaveBeenCalledWith('text');
});

it('handles a single legacy-zone node and retains punctuation in opaque zone IDs', () => {
    const before = document(), after = document();
    before.zones = { 'owner.[2]:extra': [text('legacy')] };
    after.zones = { 'owner.[2]:extra': [text('legacy', 'Changed')] };
    expect(contentEditorUpdate(before, after, config, () => ({ index: 0, zone: 'owner.[2]:extra' }))).toMatchObject({ type: 'replace', data: text('legacy', 'Changed') });
});

it('replaces root fields and readOnly together without losing authored fields', () => {
    const before = document(), after = document();
    after.root = { props: { title: 'Renamed' }, readOnly: { title: true } };
    expect(contentEditorUpdate(before, after, config, selector)).toEqual({ type: 'replaceRoot', root: after.root, recordHistory: false });
});

it.each(['insert', 'remove', 'reorder', 'type', 'multiple', 'root-remove', 'missing-selector', 'duplicate', 'zones-clear', 'root-metadata'] as const)('keeps %s as one full authoritative replacement', scenario => {
    const before = document(), after = document();
    let locate: typeof selector | (() => null) = selector;
    switch (scenario) {
        case 'insert': after.content.push(text('new')); break;
        case 'remove': after.content = []; break;
        case 'reorder': before.content.push(text('other')); after.content = [...before.content].reverse(); break;
        case 'type': after.content = [{ type: 'Group', props: { id: 'text', nested: { items: [] } } }]; break;
        case 'multiple': after.root.props = { title: 'New' }; after.content = [text('text', 'Changed')]; break;
        case 'root-remove': after.root.props = {}; break;
        case 'missing-selector': after.content = [text('text', 'Changed')]; locate = () => null; break;
        case 'duplicate': before.content.push(text()); after.content.push(text('text', 'Changed')); break;
        case 'zones-clear': before.zones = { 'owner:extra': [text('legacy')] }; break;
        case 'root-metadata': Object.assign(after.root, { metadata: { owner: 'Restored' } }); break;
    }
    const original = JSON.stringify(after);
    expectBulk(contentEditorUpdate(before, after, config, locate), after);
    expect(JSON.stringify(after)).toBe(original);
});

it('validates the entire new document before selecting any engine action', () => {
    const invalid = document();
    invalid.root.props = { metadata: { '2e1': 'Ambiguous' } };
    const locate = vi.fn(selector);
    expect(() => contentEditorUpdate(document(), invalid, config, locate)).toThrow('literal, nonnumeric object key');
    expect(locate).not.toHaveBeenCalled();
});
