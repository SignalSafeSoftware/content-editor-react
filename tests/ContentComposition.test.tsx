import { act, cleanup, createEvent, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ContentOutline } from '../src/ContentOutline';
import { useContentSelection } from '../src/useContentSelection';
import { useContentRuntime } from '../src/ContentRuntime';
import { ReorderHandle, BLOCK_DRAG_TYPE, reorderScope } from '../src/ReorderHandle';
import { ReorderTarget } from '../src/ReorderTarget';
import { duplicateBlocks, reorderBlocks, removeBlockFamily } from '../src/authoringActions';
import { orderedSlideBlocks } from '../src/layout';
import type { ContentBlock } from '../src/contentModel';

afterEach(cleanup);
function transfer(scope='root') {
    const data = new Map([[BLOCK_DRAG_TYPE,'source'], [reorderScope(BLOCK_DRAG_TYPE,scope),'source']]);
    return { types:[...data.keys()], getData:(key:string)=>data.get(key) ?? '',setData:vi.fn(),effectAllowed:'',dropEffect:'' };
}
it('keeps outline selection, expansion, keyboard commands, native drag, duplication and deletion accessible', () => {
    const blocks: ContentBlock[] = [{type:'Row',props:{id:'row'}},{type:'Column',props:{id:'column',parentId:'row'}},{type:'Text',props:{id:'text',parentId:'column',text:'Hello'}}];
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
it('keeps selection local and resets the selected and inline identities when the host changes documents', () => {
    const hook=renderHook(({revision})=>useContentSelection(revision),{initialProps:{revision:1}});
    act(()=>{hook.result.current.setSelectedId('one');hook.result.current.setInlineId('one');hook.result.current.toggleBranch('one');});
    expect(hook.result.current.collapsedBlocks.has('one')).toBe(true);
    act(()=>hook.result.current.toggleBranch('one'));expect(hook.result.current.collapsedBlocks.size).toBe(0);
    hook.rerender({revision:2});expect(hook.result.current.selectedId).toBe('');expect(hook.result.current.inlineId).toBe('');
    const runtime=renderHook(()=>useContentRuntime());expect(runtime.result.current.execute({action:'none'})).toBeUndefined();expect(runtime.result.current.update('id',{})).toBeUndefined();
});
it('rejects foreign drag scopes, cleans insertion feedback and supports keyboard reordering', () => {
    const move=vi.fn(),bubbled=vi.fn();
    const view=render(<div><ReorderHandle id="source" label="item" type={BLOCK_DRAG_TYPE} onMove={move}/><ReorderTarget type={BLOCK_DRAG_TYPE} label="target" className="target" onMove={move}><span>Target</span></ReorderTarget></div>);
    const handle=screen.getByRole('button',{name:'Reorder item'});document.addEventListener('click',bubbled);fireEvent.click(handle);document.removeEventListener('click',bubbled);expect(bubbled).not.toHaveBeenCalled();
    fireEvent.keyDown(handle,{key:'ArrowUp',altKey:true});fireEvent.keyDown(handle,{key:'ArrowDown',altKey:true});fireEvent.keyDown(handle,{key:'Enter'});expect(move.mock.calls.slice(0,2)).toEqual([[-1],[1]]);
    const data=transfer();fireEvent.dragStart(handle,{dataTransfer:data});expect(data.effectAllowed).toBe('move');
    const target=view.container.querySelector('.target');if(!target)throw new Error('Missing target');
    vi.spyOn(target,'getBoundingClientRect').mockReturnValue(new DOMRect(0,0,50,100));
    const over=createEvent.dragOver(target,{dataTransfer:data});Object.defineProperty(over,'clientY',{value:80});fireEvent(target,over);expect(target).toHaveAttribute('data-drop-position','after');
    const leave=createEvent.dragLeave(target);Object.defineProperty(leave,'relatedTarget',{value:screen.getByText('Target')});fireEvent(target,leave);expect(target).toHaveAttribute('data-drop-position');
    fireEvent.dragLeave(target,{relatedTarget:null});expect(target).not.toHaveAttribute('data-drop-position');
    fireEvent.dragOver(target,{dataTransfer:data});fireEvent(document,new Event('dragend'));expect(target).not.toHaveAttribute('data-drop-position');
    const foreign=transfer('foreign');fireEvent.dragOver(target,{dataTransfer:foreign});expect(foreign.dropEffect).toBe('none');fireEvent.drop(target,{dataTransfer:foreign});
    fireEvent.dragOver(target,{dataTransfer:{types:[]}});fireEvent.drop(target,{dataTransfer:{types:[]}});
    fireEvent.drop(target,{dataTransfer:data});expect(move).toHaveBeenLastCalledWith('source',false);
});
it('moves complete sibling families, neutralizes deleted targets and retains detached and cyclic draft identities', () => {
    const blocks:ContentBlock[]=[{type:'Group',props:{id:'a'}},{type:'Text',props:{id:'child',parentId:'a',text:'Child'}},{type:'Group',props:{id:'b'}},{type:'Button',props:{id:'button',action:'show',targetId:'a'}}];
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
    const { duplicateBlockFamily } = await import('../src/authoringActions');
    const blocks: ContentBlock[] = [
        {type:'Group',props:{id:'group'}},
        {type:'Text',props:{id:'other',text:'Other'}},
        {type:'Text',props:{id:'child',parentId:'group',text:'Child'}},
    ];
    const result = duplicateBlockFamily(blocks, 'group');
    expect(result?.content.slice(0,3)).toEqual(blocks);
    const copiedRoot = result?.content[3], copiedChild = result?.content[4];
    expect(copiedRoot?.props.id).toBe(result?.selectedId);
    expect(copiedChild?.props.parentId).toBe(copiedRoot?.props.id);
    expect(duplicateBlockFamily(blocks,'missing')).toBeUndefined();
});
