import { cleanup } from '@testing-library/react';

import { afterEach, expect, it } from 'vitest';

import { orderedSlideBlocks } from "../../../../src/document/tree/layout";

afterEach(cleanup);

it('reads nested columns in visual tree order rather than insertion order', () => {
 const blocks = [{props:{id:'row'}},{props:{id:'left',parentId:'row'}},{props:{id:'right',parentId:'row'}},{props:{id:'second',parentId:'right'}},{props:{id:'first',parentId:'left'}}];
 expect(orderedSlideBlocks(blocks).map(block=>block.props.id)).toEqual(['row','left','first','right','second']);
});
