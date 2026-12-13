import React from 'react';
import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ContentEditor } from "../../../../src/editor/canvas/ContentEditor";
const { state } = vi.hoisted(() => ({state:{engine:undefined}}));
vi.mock('@puckeditor/core', async original => {
 const core=await original();
 return {...core,createUsePuck:()=>selector=>selector(state.engine),Puck:Object.assign(({children})=>React.createElement(React.Fragment,null,children),{Preview:()=>null})};
});
afterEach(()=>{cleanup();vi.restoreAllMocks();globalThis.document.body.replaceChildren();});
const config={components:{}};
const data={root:{},content:[]};
function engine(id,selector) {
 const dispatch=vi.fn();const getSelectorForId=vi.fn(()=>selector);
 return {dispatch,getSelectorForId,config,appState:{data,ui:{itemSelector:selector??null}},selectedItem:id?{props:{id}}:undefined};
}
it('reports native engine selection but preserves a host selection outside the content canvas',()=>{
 state.engine=engine('first',undefined);
 const onSelect=vi.fn();const props={config,data,selectedId:null,onSelect,onChange:vi.fn()};
 const view=render(React.createElement(ContentEditor,props));
 state.engine={...state.engine,selectedItem:{props:{id:'second'}}};view.rerender(React.createElement(ContentEditor,props));
 expect(onSelect).toHaveBeenLastCalledWith('second');onSelect.mockClear();
 state.engine={...state.engine,selectedItem:undefined};view.rerender(React.createElement(ContentEditor,props));
 expect(onSelect).not.toHaveBeenCalled();
});
it('waits for an inserted host selection to enter the engine projection',()=>{
 state.engine=engine('first',undefined);
 const props={config,data,selectedId:'pending',onSelect:vi.fn(),onChange:vi.fn()};
 render(React.createElement(ContentEditor,props));
 expect(state.engine.dispatch).not.toHaveBeenCalled();
});
it('reports native selection when a formerly focused inline target no longer exists',()=>{
 state.engine=engine('first',undefined);
 const field=globalThis.document.createElement('input');field.className='content-inline-editor';globalThis.document.body.append(field);field.focus();
 const props={config,data,selectedId:'removed',onSelect:vi.fn(),onChange:vi.fn()};
 const view=render(React.createElement(ContentEditor,props));
 state.engine={...state.engine,selectedItem:{props:{id:'second'}}};view.rerender(React.createElement(ContentEditor,props));
 expect(props.onSelect).toHaveBeenCalledWith('second');
 expect(state.engine.dispatch).not.toHaveBeenCalled();
});

it('clears a projected native selector when the host retains an external selection', () => {
    state.engine = engine('first', { index: 0, zone: 'root:default-zone' });
    const props = { config, data, selectedId: null, onSelect: vi.fn(), onChange: vi.fn() };
    render(React.createElement(ContentEditor, props));
    expect(state.engine.dispatch).toHaveBeenCalledWith({ type: 'setUi', ui: { itemSelector: null }, recordHistory: false });
    expect(props.onSelect).not.toHaveBeenCalled();
});
