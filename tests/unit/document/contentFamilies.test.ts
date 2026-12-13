import { cleanup } from '@testing-library/react';

import { afterEach, expect, it } from 'vitest';

import { duplicateBlocks, removeBlockFamily, reorderBlocks } from "../../../src/document/commands/authoringActions";

import { orderedSlideBlocks } from "../../../src/document/tree/layout";

import type { ContentBlock } from "../../../src/document/contentModel";

afterEach(cleanup);

it('moves complete sibling families, neutralizes deleted targets and retains detached and cyclic draft identities', () => {
    const blocks:ContentBlock[]=[{type:'Group',props:{id:'a'}},{type:'Text',props:{element: "p", format: "plain", id:'child',parentId:'a',text:'Child'}},{type:'Group',props:{id:'b'}},{type:'Button',props:{id:'button',action:'show',targetId:'a'}}];
    expect(reorderBlocks(blocks,'a','b',true).map((block)=>block.props.id)).toEqual(['b','a','child','button']);
    expect(reorderBlocks(blocks,'a','b').map((block)=>block.props.id)).toEqual(blocks.map((block)=>block.props.id));
    for(const [a,b] of [['missing','b'],['a','missing'],['a','a'],['child','b']])expect(reorderBlocks(blocks,a,b)).toEqual(blocks);
    const copy=duplicateBlocks(blocks);expect(new Set(copy.map((block)=>block.props.id)).size).toBe(4);
    expect(removeBlockFamily(blocks,'a')).toEqual([{type:'Group',props:{id:'b'}},{type:'Button',props:{id:'button',action:'none'}}]);
    const tabs:ContentBlock[]=[{type:'Tabs',props:{id:'tabs',defaultActiveKey:'one'}},{type:'Tab',props:{id:'tab',parentId:'tabs',eventKey:'one',title:'First'}},{type:'Button',props:{id:'select',action:'select-tab',targetId:'tabs',targetKey:'one'}}];
    expect(removeBlockFamily(tabs,'tab')).toEqual([{type:'Tabs',props:{id:'tabs',defaultActiveKey:''}},{type:'Button',props:{id:'select',action:'none'}}]);
    expect(orderedSlideBlocks([{props:{id:'a',parentId:'a'}},{props:{id:'b',parentId:'missing'}},{props:{id:'b'}}])).toHaveLength(2);
});

it('duplicates interleaved subtrees after the complete source family and selects its copied root', async () => {
    const { duplicateBlockFamily } = await import("../../../src/document/commands/authoringActions");
    const blocks: ContentBlock[] = [
        {type:'Group',props:{id:'group'}},
        {type:'Text',props:{element: "p", format: "plain", id:'other',text:'Other'}},
        {type:'Text',props:{element: "p", format: "plain", id:'child',parentId:'group',text:'Child'}},
    ];
    const result = duplicateBlockFamily(blocks, 'group');
    expect(result?.content.slice(0,3)).toEqual(blocks);
    const copiedRoot = result?.content[3], copiedChild = result?.content[4];
    expect(copiedRoot?.props.id).toBe(result?.selectedId);
    expect(copiedChild?.props.parentId).toBe(copiedRoot?.props.id);
    expect(duplicateBlockFamily(blocks,'missing')).toBeUndefined();
});
