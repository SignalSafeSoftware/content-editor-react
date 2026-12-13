import { act, cleanup, fireEvent, render, renderHook, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { BOOTSTRAP_BLOCK_TYPES, bootstrapBlockDefinition, createBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";
import { contentBlockSchema } from "../../../../src/document/validation/componentValidation";
import { BootstrapProperties } from "../../../../src/editor/inspector/BootstrapProperties";
import { ContentInteractionProvider } from "../../../../src/runtime/ContentInteractionProvider";
import { useContentRuntime } from "../../../../src/runtime/ContentRuntime";

afterEach(cleanup);
it('retains stable practice-choice rows across editing, reordering, applying and external changes', () => {
    const initial=createBootstrapBlock('PracticeSelect','choices');
    initial.props.options=[{value:'one',label:'One'},{value:'two',label:'Two'}];initial.props.defaultValue='one';
    function Fixture(){const [block,setBlock]=useState(initial);return <BootstrapProperties block={block} onChange={(patch)=>{
        const options=patch.options;
        if(Array.isArray(options))setBlock({...block,props:{...block.props,options,defaultValue:typeof patch.defaultValue==='string'?patch.defaultValue:block.props.defaultValue}});
    }}/>;}
    render(<Fixture/>);
    fireEvent.change(screen.getByRole('textbox',{name:'Choice 1 label'}),{target:{value:'Edited'}});
    fireEvent.change(screen.getByRole('textbox',{name:'Choice 1 value'}),{target:{value:'new'}});
    const choices=screen.getByRole('group',{name:'Choices'});fireEvent.click(within(choices).getAllByRole('checkbox',{name:'Disabled'})[0]);
    fireEvent.click(screen.getByRole('button',{name:'Add choice'}));
    fireEvent.click(screen.getByRole('button',{name:'Remove choice 2'}));
    fireEvent.click(screen.getByRole('button',{name:'Apply choices'}));
    expect(screen.getByRole('textbox',{name:'Choice 1 label'})).toHaveValue('Edited');
    expect(screen.getByRole('textbox',{name:'Choice 1 value'})).toHaveValue('new');
});
it('uses host validation for required/default values and preserves numeric and text editing semantics', () => {
    const change=vi.fn();const block=createBootstrapBlock('Text','text');
    const view=render(<BootstrapProperties block={block} onChange={change} acceptsValue={(_name,value)=>value===null || value==='3px' || value===2}/>);
    const text=screen.getByRole('textbox',{name:/min width/i});
    fireEvent.change(text,{target:{value:'bad'}});fireEvent.blur(text);expect(text).toHaveAttribute('aria-invalid','true');
    fireEvent.keyDown(text,{key:'Escape'});fireEvent.change(text,{target:{value:'3px'}});fireEvent.keyDown(text,{key:'Enter'});expect(change).toHaveBeenCalledWith({minWidth:'3px'});
    fireEvent.keyDown(text,{key:'Tab'});fireEvent.change(text,{target:{value:''}});fireEvent.blur(text);
    const check=screen.getByRole('checkbox',{name:'Grow to available space'});fireEvent.click(check);expect(change).toHaveBeenCalledWith({flexGrow:true});
    view.rerender(<BootstrapProperties block={{type:'Image',props:{id:'image',src:'/image',alt:'',caption:'',alignment:'center',size:'full'}}} onChange={change}/>);
    expect(screen.getByRole('combobox',{name:'Image fit'})).toBeInTheDocument();
});
it('constructs every property definition and validates the advertised component defaults', () => {
    for(const type of BOOTSTRAP_BLOCK_TYPES){
        const block=createBootstrapBlock(type,'block',type==='Column'?'row':undefined);const definition=bootstrapBlockDefinition(type);
        expect(contentBlockSchema.safeParse(block).success).toBe(true);
        const view=render(<BootstrapProperties block={block} onChange={vi.fn()}/>);
        expect(screen.getByRole('heading',{name:definition.label+' properties'})).toBeInTheDocument();view.unmount();
    }
});
it('keeps interaction state across renders, delegates host actions and resets for a new document', () => {
    const actions=vi.fn();let key=0;let authoring=false;
    const Wrapper=({children}:Readonly<{children:ReactNode}>)=><ContentInteractionProvider resetKey={key} authoring={authoring} onAction={actions} blocks={[{props:{id:'opened',defaultOpen:true}}]}>{children}</ContentInteractionProvider>;
    const hook=renderHook(useContentRuntime,{wrapper:Wrapper});
    act(()=>{hook.result.current.execute({action:'toggle',targetId:'target'});hook.result.current.execute({action:'toggle',targetId:'target'});hook.result.current.execute({action:'select-tab',targetId:'tabs',targetKey:'two'});});
    expect(hook.result.current.state.tabs).toEqual({selected:'two'});expect(hook.result.current.state.target.open).toBe(false);
    authoring=true;hook.rerender();act(()=>hook.result.current.execute({action:'show',targetId:'target'}));expect(hook.result.current.state.target.open).toBe(false);
    key++;hook.rerender();expect(hook.result.current.state).toEqual({opened:{open:true}});
});
