import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { CollectionRowActions } from "../../../../src/editor/collection/CollectionRowActions";
import { collectionKeyIndex, findOutlineElement } from "../../../../src/editor/outline/collectionNavigation";
afterEach(cleanup);
const labels = { duplicate: 'Duplicate', up: 'Up', down: 'Down', add: 'Add', delete: 'Delete' };
it('shares boundary/read-only policy and routes each action to its host', () => {
    const onDuplicate = vi.fn(), onMove = vi.fn(), onAdd = vi.fn(), onDelete = vi.fn();
    const addButtonRef = createRef<HTMLButtonElement>();
    const props = { labels, titles: labels, className: 'actions', index: 1, count: 3, readOnly: false, duplicateDisabled: false, addDisabled: false, onDuplicate, onMove, onAdd, onDelete, addButtonRef };
    const view = render(<CollectionRowActions {...props} />);
    for (const label of Object.values(labels)) fireEvent.click(screen.getByRole('button', { name: label }));
    expect(onDuplicate).toHaveBeenCalledOnce(); expect(onMove.mock.calls).toEqual([[-1], [1]]); expect(onAdd).toHaveBeenCalledOnce(); expect(onDelete).toHaveBeenCalledOnce();
    expect(addButtonRef.current).toBe(screen.getByRole('button', {name: 'Add'}));
    view.rerender(<CollectionRowActions {...props} index={0} count={1} duplicateDisabled addDisabled />);
    for (const button of screen.getAllByRole('button')) expect(button).toBeDisabled();
    view.rerender(<CollectionRowActions {...props} readOnly />);
    for (const button of screen.getAllByRole('button')) expect(button).toBeDisabled();
});
it('keeps tree branch arrows separate from grid movement and bounds navigation', () => {
    expect(collectionKeyIndex('Home', 1, 3)).toBe(0); expect(collectionKeyIndex('End', 0, 3)).toBe(2);
    expect(collectionKeyIndex('ArrowDown', 0, 3)).toBe(1); expect(collectionKeyIndex('ArrowUp', 2, 3)).toBe(1);
    expect(collectionKeyIndex('ArrowLeft', 1, 3)).toBeUndefined(); expect(collectionKeyIndex('ArrowRight', 1, 3)).toBeUndefined();
    expect(collectionKeyIndex('ArrowLeft', 1, 3, true)).toBe(0); expect(collectionKeyIndex('ArrowRight', 1, 3, true)).toBe(2);
    expect(collectionKeyIndex('ArrowUp', 0, 3)).toBeUndefined(); expect(collectionKeyIndex('ArrowDown', 2, 3)).toBeUndefined(); expect(collectionKeyIndex('Home', 0, 0)).toBeUndefined();
});
it('resolves authored identifiers without selector interpolation and tolerates unmounted roots', () => {
    const id = 'a"[b]';
    const view = render(<div><button data-outline-slide={id}>Page</button></div>);
    expect(findOutlineElement(view.container, 'data-outline-slide', id)).toBe(screen.getByRole('button'));
    expect(findOutlineElement(view.container, 'data-outline-slide', 'missing')).toBeUndefined();
    expect(findOutlineElement(null, 'data-outline-slide', id)).toBeUndefined();
});

it('shares authoring keys between collection rows and keeps modified navigation distinct', async () => {
    const { collectionEditingCommand } = await import("../../../../src/editor/outline/collectionNavigation");
    const key = (key: string, modifiers = {}) => collectionEditingCommand({key,altKey:false,ctrlKey:false,metaKey:false,...modifiers}, 1, 3);
    expect(key('ArrowUp')).toEqual({kind:'select',index:0});
    expect(key('ArrowDown',{altKey:true})).toEqual({kind:'move',offset:1});
    expect(key('d',{metaKey:true})).toEqual({kind:'duplicate'});
    expect(key('F2')).toEqual({kind:'edit'});
    expect(key('Backspace')).toEqual({kind:'delete'});
    expect(key('ArrowLeft')).toEqual({kind:'collapse'});
    expect(key('ArrowRight')).toEqual({kind:'expand'});
    expect(key('ArrowDown',{ctrlKey:true})).toBeUndefined();
});

it('omits movement buttons when the collection owns a reorder grip', () => {
    const onMove = vi.fn();
    render(<CollectionRowActions labels={labels} titles={labels} className="actions" index={1} count={3} readOnly={false} duplicateDisabled={false} addDisabled={false} showMove={false} onMove={onMove} onDuplicate={vi.fn()} onAdd={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.queryByRole('button', {name:'Up'})).not.toBeInTheDocument();
    expect(screen.queryByRole('button', {name:'Down'})).not.toBeInTheDocument();
    expect(screen.getAllByRole('button').map(button => button.getAttribute('aria-label'))).toEqual(['Duplicate','Add','Delete']);
    expect(onMove).not.toHaveBeenCalled();
});
