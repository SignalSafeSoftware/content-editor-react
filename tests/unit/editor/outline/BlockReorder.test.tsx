import { cleanup, createEvent, fireEvent, render, screen } from '@testing-library/react';

import { afterEach, expect, it, vi } from 'vitest';

import { BLOCK_DRAG_TYPE, ReorderHandle, reorderScope } from "../../../../src/editor/outline/ReorderHandle";

import { ReorderTarget } from "../../../../src/editor/outline/ReorderTarget";

afterEach(cleanup);

function transfer(scope='root') {
    const data = new Map([[BLOCK_DRAG_TYPE,'source'], [reorderScope(BLOCK_DRAG_TYPE,scope),'source']]);
    return { types:[...data.keys()], getData:(key:string)=>data.get(key) ?? '',setData:vi.fn(),effectAllowed:'',dropEffect:'' };
}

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
