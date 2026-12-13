

import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';

import { afterEach, expect, it, vi } from 'vitest';

import { useState } from 'react';

import { type CanvasData } from "../../../../src/editor/workspace/ContentAuthoringWorkspace";

import { useContentCanvasController } from "../../../../src/editor/canvas/useContentCanvasController";

afterEach(cleanup);

type Root = { title?: string };

const initial: CanvasData<Root> = { root: { props: { title: 'Document' } }, content: [
    { type: 'Paragraph', props: { id: 'first', text: 'First' } },
    { type: 'Paragraph', props: { id: 'second', text: 'Second' } },
] };

function ControllerDemo({ issue, inspectorField=false, single=false }: { issue?:{id:string;revision:number;field?:string};inspectorField?:boolean;single?:boolean }) {
 const blocks: CanvasData<Root> = {root:{props:{}},content:[
  {type:'Group',props:{id:'group'}},{type:'Paragraph',props:{id:'nested',parentId:'group',text:'Text'}},
  {type:'Image',props:{id:'image',src:'',alt:'',caption:'',size:'full',alignment:'center'}},
  {type:'Spinner',props:{id:'spinner',animation:'border',label:'Waiting'}}
 ]};
 const [data,setData]=useState(single ? {...blocks,content:[blocks.content[1]]} : blocks),[tree,setTree]=useState<HTMLDivElement|null>(null),[inspector,setInspector]=useState<HTMLDivElement|null>(null);
 const { canvas, rootBreadcrumb, visibleBlocks, selectedId, requestFocus, selectBlock, selectionKey }=useContentCanvasController({data,editing:true,tab:'Canvas',setTab:()=>{},selectionKey:'one',...(issue ? {issueTarget:issue} : {}),inspectorTarget:inspector,treeTarget:tree,onChange:next=>{setData(next);return true},maxBlocks:100,focusIssueField:element=>element.querySelector('input')});
 return <><output aria-label="Selected block">{selectedId}</output><button ref={rootBreadcrumb}>Root focus</button>
 <button onClick={()=>requestFocus('image','tools')}>Focus image tools</button><button onClick={()=>requestFocus('spinner','inspector')}>Focus inspector</button><button onClick={()=>requestFocus('','outline')}>Focus collection</button>
 <div data-content-collection-tree><button data-outline-collection aria-current="step">Collection</button><div ref={setTree}>{visibleBlocks.map(block=><button key={block.props.id} data-outline-block={block.props.id} onClick={()=>selectBlock(block.props.id)} onKeyDown={event=>selectionKey(event,block.props.id)}>Outline {block.props.id}</button>)}</div></div>
 <div ref={setInspector}><details><summary>Properties</summary><input aria-label="Inspector field"/></details>{inspectorField&&<span>Inspector enabled</span>}</div>
 <fieldset ref={canvas}><div data-block-id="image"><button>Image tools</button></div><div className="content-inline-editor"><textarea aria-label="Inline focus"/></div><input aria-label="Native editing" onKeyDown={event=>selectionKey(event,'nested')}/></fieldset>
 </>;
}

it('keeps controller commands, selection reset and accepted structural changes in the content owner',()=>{
 const accept=vi.fn(()=>true),tab=vi.fn();
 const {result,rerender}=renderHook(({key})=>useContentCanvasController({data:initial,editing:true,tab:'Canvas',setTab:tab,selectionKey:key,inspectorTarget:null,treeTarget:null,onChange:accept,maxBlocks:100}),{initialProps:{key:'one'}});
 act(()=>result.current.selectBlock('first'));expect(result.current.selectedId).toBe('first');
 act(()=>result.current.startInline('first'));expect(result.current.inlineId).toBe('first');
 act(()=>result.current.closeInline());expect(result.current.inlineId).toBe('');
 act(()=>result.current.moveBlock('first','second',true));expect(accept).toHaveBeenLastCalledWith(expect.objectContaining({content:[initial.content[1],initial.content[0]]}),'Component moved');
 act(()=>result.current.duplicateBlock('first'));expect(accept).toHaveBeenLastCalledWith(expect.objectContaining({content:expect.any(Array)}),'Component duplicated');
 act(()=>result.current.deleteBlock('first'));expect(accept).toHaveBeenLastCalledWith(expect.objectContaining({content:[initial.content[1]]}),'Component deleted');
 rerender({key:'two'});expect(result.current.selectedId).toBe('');
});

it('keeps rejected, unavailable and no-op commands from changing the accepted document',()=>{
 const reject=vi.fn(()=>false);
 const {result}=renderHook(()=>useContentCanvasController({data:initial,editing:true,tab:'Canvas',setTab:vi.fn(),selectionKey:'one',inspectorTarget:null,treeTarget:null,onChange:reject,maxBlocks:2}));
 act(()=>{result.current.startInline('missing');result.current.moveBlock('first','first');result.current.duplicateBlock('missing');result.current.duplicateBlock('first');});expect(reject).not.toHaveBeenCalled();
 act(()=>result.current.deleteBlock('first'));expect(reject).toHaveBeenCalledOnce();expect(result.current.moveAnnouncement).toBe('');
});

it('owns keyboard selection, expand/collapse, movement, editing, duplication and deletion',()=>{
 render(<ControllerDemo/>);
 const group=screen.getByRole('button',{name:'Outline group'});
 fireEvent.keyDown(group,{key:'ArrowLeft'});expect(screen.queryByRole('button',{name:'Outline nested'})).not.toBeInTheDocument();
 fireEvent.keyDown(group,{key:'ArrowRight'});const nested=screen.getByRole('button',{name:'Outline nested'});
 fireEvent.keyDown(group,{key:'ArrowRight'});expect(screen.getByLabelText('Selected block')).toHaveTextContent('nested');
 fireEvent.keyDown(nested,{key:'F2'});fireEvent.keyDown(nested,{key:'d',ctrlKey:true});
 fireEvent.keyDown(screen.getByRole('button',{name:'Outline image'}),{key:'F2'});
 fireEvent.keyDown(screen.getByRole('button',{name:'Outline spinner'}),{key:'F2'});
 fireEvent.keyDown(screen.getByRole('button',{name:'Outline spinner'}),{key:'ArrowUp',altKey:true});
 fireEvent.keyDown(screen.getByRole('button',{name:'Outline spinner'}),{key:'F12'});
 fireEvent.keyDown(screen.getByLabelText('Native editing'),{key:'Delete'});
 fireEvent.keyDown(screen.getByRole('button',{name:'Outline spinner'}),{key:'Delete'});
 expect(screen.queryByRole('button',{name:'Outline spinner'})).not.toBeInTheDocument();
});

it('restores real outline/tool/inspector focus and routes issue-field targets',async()=>{
 const view=render(<ControllerDemo/>);
 fireEvent.click(screen.getByRole('button',{name:'Focus image tools'}));
 await waitFor(()=>expect(screen.getByRole('button',{name:'Image tools'})).toHaveFocus());
 fireEvent.click(screen.getByRole('button',{name:'Focus inspector'}));
 await waitFor(()=>expect(screen.getByLabelText('Inspector field')).toHaveFocus());
 fireEvent.click(screen.getByRole('button',{name:'Focus collection'}));
 await waitFor(()=>expect(screen.getByRole('button',{name:'Collection'})).toHaveFocus());
 view.rerender(<ControllerDemo issue={{id:'nested',revision:1,field:'Text'}}/>);
 await waitFor(()=>expect(screen.getByLabelText('Inline focus')).toHaveFocus());
 view.rerender(<ControllerDemo issue={{id:'image',revision:2,field:'Alt text'}}/>);
 await waitFor(()=>expect(screen.getByLabelText('Inspector field')).toHaveFocus());
});

it('restores the selected collection row when deleting the last content block',async()=>{
 render(<ControllerDemo single/>);
 fireEvent.keyDown(screen.getByRole('button',{name:'Outline nested'}),{key:'Delete'});
 await waitFor(()=>expect(screen.getByRole('button',{name:'Collection'})).toHaveFocus());
});
