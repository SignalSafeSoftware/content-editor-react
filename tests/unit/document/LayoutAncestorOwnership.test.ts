import { layoutAncestorIds } from '@signalsafe/content-editor-react/layout';
import { expect, it } from 'vitest';

type Block = { props: { id: string; parentId?: string | null } };
const block = (id: string, parentId?: string | null): Block => ({ props: { id, ...(parentId === undefined ? {} : {parentId}) } });
it('retains nearest-to-farthest owner order, detached identities and empty roots', () => {
    const root = block('root'),
        child = block('child', 'root'),
        leaf = block('leaf', 'child');
    expect(layoutAncestorIds(leaf, [root, child, leaf])).toEqual(['child', 'root']);
    expect(layoutAncestorIds(root, [root, child, leaf])).toEqual([]);
    expect(layoutAncestorIds(block('orphan', 'missing'), [root])).toEqual(['missing']);
    expect(layoutAncestorIds(block('empty', ''), [root])).toEqual([]);
    expect(layoutAncestorIds(block('nullable', null), [root])).toEqual([]);
});
it('terminates self and longer cycles without reordering or repeating identities', () => {
    const self = block('self', 'self');
    expect(layoutAncestorIds(self, [self])).toEqual(['self']);
    const first = block('first', 'second'),
        second = block('second', 'first');
    expect(layoutAncestorIds(first, [first, second])).toEqual(['second', 'first']);
});
it('uses the first matching owner when invalid drafts contain duplicate identities', () => {
    const leaf = block('leaf', 'owner');
    expect(
        layoutAncestorIds(leaf, [block('owner', 'first'), block('owner', 'second'), leaf]),
    ).toEqual(['owner', 'first']);
});
