import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { afterEach, expect, it, vi } from 'vitest';

import { ContentOutline } from "../../../../src/editor/outline/ContentOutline";

import { BLOCK_DRAG_TYPE, reorderScope } from "../../../../src/editor/outline/ReorderHandle";

import type { ContentBlock } from "../../../../src/document/contentModel";

afterEach(cleanup);

function transfer(scope='root') {
    const data = new Map([[BLOCK_DRAG_TYPE,'source'], [reorderScope(BLOCK_DRAG_TYPE,scope),'source']]);
    return { types:[...data.keys()], getData:(key:string)=>data.get(key) ?? '',setData:vi.fn(),effectAllowed:'',dropEffect:'' };
}

it('keeps outline selection, expansion, keyboard commands, native drag, duplication and deletion accessible', () => {
    const blocks: ContentBlock[] = [{type:'Row',props:{alignment: "stretch", gap: 3, id:'row'}},{type:'Column',props:{mobileWidth: 12, width: 6, id:'column',parentId:'row'}},{type:'Text',props:{element: "p", format: "plain", id:'text',parentId:'column',text:'Hello'}}];
    const move=vi.fn(),duplicate=vi.fn(),remove=vi.fn(),select=vi.fn(),toggle=vi.fn(),key=vi.fn();
    const {container,rerender}=render(<ContentOutline visibleBlocks={blocks} orderedBlocks={blocks} blocks={blocks} selected={blocks[1]} selectionPath={[blocks[0],blocks[1]]} collapsedBlocks={new Set()} componentLabel={(block)=>block.type} toggleBranch={toggle} selectionKey={key} selectBlock={select} moveBlock={move} duplicateBlock={duplicate} deleteBlock={remove}><span>Host extension</span></ContentOutline>);
    fireEvent.click(screen.getByRole('button',{name:'Collapse Row 1'}));expect(toggle).toHaveBeenCalledWith('row');
    const text=screen.getByRole('button',{name:'3. Text'});fireEvent.click(text);fireEvent.keyDown(text,{key:'ArrowUp'});expect(select).toHaveBeenCalledWith('text');expect(key).toHaveBeenCalled();
    const data=transfer('column');fireEvent.dragStart(text,{dataTransfer:data});expect(data.setData).toHaveBeenCalledWith(BLOCK_DRAG_TYPE,'text');
    fireEvent.click(screen.getByRole('button',{name:'Duplicate component'}));fireEvent.click(screen.getByRole('button',{name:'Delete block'}));expect(duplicate).toHaveBeenCalledWith('column');expect(remove).toHaveBeenCalledWith('column');
    const row=container.querySelector('.selected');if(!row)throw new Error('Missing selected row');
    fireEvent.drop(row,{dataTransfer:transfer('row')});expect(move).toHaveBeenCalledWith('source','column',false);
    rerender(<ContentOutline visibleBlocks={[blocks[0]]} orderedBlocks={blocks} blocks={blocks} selected={undefined} selectionPath={[]} collapsedBlocks={new Set(['row'])} componentLabel={(block)=>block.type} toggleBranch={toggle} selectionKey={key} selectBlock={select} moveBlock={move} duplicateBlock={duplicate} deleteBlock={remove}/>);
    expect(screen.getByRole('button',{name:'Expand Row 1'})).toHaveAttribute('aria-expanded','false');
});
