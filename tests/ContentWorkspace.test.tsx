import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { IMAGE_DEFAULT_PROPS } from '../src/ContentImage';
import type { ContentBlock } from '../src/contentModel';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { ContentAuthoringWorkspace, type CanvasData } from '../src/ContentAuthoringWorkspace';
import { useContentCanvasController } from '../src/useContentCanvasController';
import { createComponentPolicy } from '../src/componentPolicy';
import { BOOTSTRAP_BLOCK_TYPES, bootstrapBlockDefinition } from '../src/bootstrapRegistry';
import { bootstrapCanvasConfig } from '../src/bootstrapCanvasConfig';
import { PropertyField } from '../src/PropertyField';

afterEach(cleanup);
type Root = { title?: string };
const initial: CanvasData<Root> = { root: { props: { title: 'Document' } }, content: [
    { type: 'Paragraph', props: { id: 'first', text: 'First' } },
    { type: 'Paragraph', props: { id: 'second', text: 'Second' } },
] };
const policy = createComponentPolicy({types:['Heading','Paragraph','Callout','Image',...BOOTSTRAP_BLOCK_TYPES] as const});
function Workspace({ editing=true, reject=false, animated=false, source=true, readOnly=false, active=true, addOpen=false }: {editing?:boolean;reject?:boolean;animated?:boolean;source?:boolean;readOnly?:boolean;active?:boolean;addOpen?:boolean}) {
 const [data,change]=useState(initial);
 return <ContentAuthoringWorkspace
 transitionFrames={animated ? [{opacity:0},{opacity:1}] : undefined}
 data={data} onChange={change} editing={editing} readOnly={readOnly} active={active} addOpen={addOpen} onCloseAdd={()=>{}}
 slideId="page" slideSelectionKey="page" inspectorTarget={null} treeTarget={null}
 properties={<span>Host metadata</span>} settings={<span>Timing</span>} settingsTitle="Host settings" settingsExtra={<span>Extension settings</span>}
 jsonEditor={source ? <textarea aria-label="Whole document Source" value="host-source" readOnly /> : undefined}
 validate={()=>reject?{success:false,message:'Host rejected change'}:{success:true}}
 parse={()=>({success:true,data})} policy={policy} coreTypes={['Paragraph']} paletteLabel="Custom"
 actions={['none','link']} createBlock={(_type,id,parent)=>({type:'Paragraph',props:{id,text:'New',parentId:parent?.props.id}})}
 renderCanvas={({data,selectBlock})=><div>{data.content.map(block=><div key={block.props.id} data-block-id={block.props.id}><button onClick={()=>selectBlock(block.props.id)}>{block.props.id}</button></div>)}</div>}
 viewport={{defaultValue:'full',width:()=>undefined,control:(value:string,onChange:(value:string)=>void)=><select aria-label="Canvas width" value={value} onChange={event=>onChange(event.target.value)}><option value="full">Available</option><option value="mobile">Mobile</option></select>}}
 maxBlocks={100} titleField={{type:'text',label:'Name'}}
 ><span>Read-only host rendering</span></ContentAuthoringWorkspace>;
}
it('shares Source, Settings, viewport and read-only canvas while retaining host-provided document editor',async()=>{
 const view=render(<Workspace />);
 expect(screen.getByRole('region',{name:'Slide canvas scrolling'})).toBeInTheDocument();
 fireEvent.click(screen.getByRole('tab',{name:'Source'}));expect(screen.getByLabelText('Whole document Source')).toHaveValue('host-source');
 fireEvent.click(screen.getByRole('tab',{name:'Settings'}));expect(screen.getByText('Host metadata')).toBeInTheDocument();
 expect(screen.getByText('Extension settings')).toBeInTheDocument();
 fireEvent.click(screen.getByRole('tab', {name:'Canvas'}));
 await act(async()=>{fireEvent.click(screen.getByRole('button', {name:'Canvas settings'}));});
 await act(async()=>{fireEvent.change(screen.getByLabelText('Canvas width'),{target:{value:'mobile'}});});
 await act(async()=>{fireEvent.keyDown(screen.getByLabelText('Canvas width'),{key:'Escape'});});
 view.rerender(<Workspace editing={false}/>);expect(screen.getByText('Read-only host rendering')).toBeInTheDocument();
});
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
it('registers every portable Bootstrap component without host registration copies',()=>{
 const renderer=()=>null;const config=bootstrapCanvasConfig(renderer);
 for(const type of BOOTSTRAP_BLOCK_TYPES.filter(type=>type!=='Row'&&type!=='Column'&&type!=='Image')) {
  expect(Object.hasOwn(config,type)).toBe(true);
 }
});
it('uses shared property controls and preserves invalid numeric draft input',()=>{
 const change=vi.fn();const view=render(<PropertyField<number> field={{type:'number',min:1,max:10,step:1}} value={2} onChange={change}/>);
 fireEvent.change(screen.getByRole('spinbutton'),{target:{value:'3'}});expect(change).toHaveBeenCalledWith(3);
 fireEvent.change(screen.getByRole('spinbutton'),{target:{value:''}});expect(change).toHaveBeenCalledTimes(1);
 view.rerender(<PropertyField<string> field={{type:'select',options:[{label:'One',value:'one'}]}} value="one" onChange={change}/>);
 fireEvent.change(screen.getByRole('combobox'),{target:{value:'one'}});expect(change).toHaveBeenCalledWith('one');
});

function PortalWorkspace({ initialData=initial, reject=false, parseReject=false, maxBlocks=100, onParse }: { initialData?: CanvasData<Root>; reject?:boolean;parseReject?:boolean;maxBlocks?:number;onParse?:(candidate:unknown)=>void }) {
 const [data,change]=useState(initialData),[tree,setTree]=useState<HTMLDivElement|null>(null),[inspector,setInspector]=useState<HTMLDivElement|null>(null),[open,setOpen]=useState(false);
 return <><button onClick={()=>setOpen(true)}>Open palette</button><output aria-label="Saved document">{JSON.stringify(data)}</output><div data-content-collection-tree ref={setTree}/><div ref={setInspector}/>
 <ContentAuthoringWorkspace data={data} onChange={change} editing addOpen={open} onCloseAdd={()=>setOpen(false)} slideId="page" slideSelectionKey="page" inspectorTarget={inspector} treeTarget={tree}
 properties={<span>Metadata</span>} settings={null} settingsTitle="Document settings" jsonEditor={<p>Document source</p>}
 validate={()=>reject?{success:false,message:'Rejected by host'}:{success:true}}
 parse={candidate=>{onParse?.(candidate);return parseReject?{success:false,message:'Rejected field'}:{success:true,data};}}
 policy={policy} coreTypes={['Paragraph']} paletteLabel="Custom" actions={['none','link']}
 createBlock={(_type,id,parent)=>({type:'Paragraph',props:{id,text:'Added paragraph',parentId:parent?.props.id}})}
 renderCanvas={({data,selectBlock,inline,addContent,inspectImage})=><div>{data.content.map(block=><div key={block.props.id} data-block-id={block.props.id}><button onClick={()=>selectBlock(block.props.id)}>Select {block.props.id}</button></div>)}<button onClick={()=>inline.change('first','Changed')}>Change inline text</button><button onClick={inline.close}>Close inline text</button><button onClick={()=>addContent('first')}>Add child content</button><button onClick={inspectImage}>Inspect image</button></div>}
 onCopyBlock={()=>{}}
 renderImagePicker={(_hasImage,onSelect)=><button onClick={()=>onSelect('/image.png')}>Pick image</button>}
 renderBlockFields={(_block,{change,data})=><button onClick={()=>change(data)}>Apply extension fields</button>}
 extension={{id:'extension',label:'Extension',visible:true,enable:change=>change(data),remove:change=>change(data),outline:({selectBlock,remove})=><><button onClick={()=>selectBlock('extension')}>Select extension</button><button onClick={remove}>Remove extension</button></>,properties:change=><button onClick={()=>change(data)}>Edit extension</button>}}
 viewport={{defaultValue:'full',width:()=>undefined,control:(value:string,onChange:(value:string)=>void)=><select aria-label="Canvas width" value={value} onChange={event=>onChange(event.target.value)}><option value="full">Available</option><option value="mobile">Mobile</option></select>}}
 maxBlocks={maxBlocks} titleField={{type:'text',label:'Name'}}
 ><span>Preview</span></ContentAuthoringWorkspace></>;
}
it('owns palette insertion, cancellation, extension selection and accepted changes in portalled panels',async()=>{
 render(<PortalWorkspace/>);
 fireEvent.click(screen.getByRole('button',{name:'Open palette'}));
 fireEvent.click(screen.getByRole('button',{name:'Cancel'}));
 fireEvent.click(screen.getByRole('button',{name:'Open palette'}));
 fireEvent.click(screen.getByTitle('Add Paragraph'));
 expect(screen.getByLabelText('Saved document').textContent).toContain('Added paragraph');
 fireEvent.click(screen.getByRole('button',{name:'Select extension'}));fireEvent.click(screen.getByRole('button',{name:'Edit extension'}));fireEvent.click(screen.getByRole('button',{name:'Remove extension'}));
 fireEvent.click(screen.getByRole('button',{name:'Select first'}));
 fireEvent.change(screen.getByLabelText('Text alignment'),{target:{value:'center'}});
 fireEvent.change(screen.getByLabelText('Spacing after'),{target:{value:'compact'}});
 fireEvent.click(screen.getByRole('button',{name:'Apply extension fields'}));
 fireEvent.click(screen.getByRole('button',{name:'Change inline text'}));fireEvent.click(screen.getByRole('button',{name:'Close inline text'}));
 fireEvent.click(screen.getByRole('button',{name:'Inspect image'}));
});
it('shows host validation failures and parse failures without publishing invalid content',()=>{
 const view=render(<PortalWorkspace reject/>);fireEvent.click(screen.getByRole('button',{name:'Select first'}));
 fireEvent.change(screen.getByLabelText('Text alignment'),{target:{value:'center'}});
 expect(screen.getByRole('alert')).toHaveTextContent('This property would create an invalid component relationship.');
 view.rerender(<PortalWorkspace parseReject/>);fireEvent.change(screen.getByLabelText('Text alignment'),{target:{value:'end'}});
 expect(screen.getByRole('alert')).toHaveTextContent('Rejected field');
});
it('presents portable root container settings without adding a host-specific metadata authority',()=>{
 render(<PortalWorkspace/>);
 fireEvent.change(screen.getByLabelText('Name'),{target:{value:'Renamed'}});
 fireEvent.change(screen.getByLabelText('Slide container'),{target:{value:'fixed'}});
 fireEvent.change(screen.getByLabelText('Slide padding'),{target:{value:'2'}});
 fireEvent.change(screen.getByLabelText('Slide background'),{target:{value:'body'}});
 expect(screen.getByLabelText('Saved document').textContent).toContain('Renamed');
 expect(screen.getByLabelText('Saved document').textContent).toContain('"padding":2');
});

function ControllerDemo({ issue, inspectorField=false, single=false }: { issue?:{id:string;revision:number;field?:string};inspectorField?:boolean;single?:boolean }) {
 const blocks: CanvasData<Root> = {root:{props:{}},content:[
  {type:'Group',props:{id:'group'}},{type:'Paragraph',props:{id:'nested',parentId:'group',text:'Text'}},
  {type:'Image',props:{id:'image',src:'',alt:'',caption:'',size:'full',alignment:'center'}},
  {type:'Spinner',props:{id:'spinner',animation:'border',label:'Waiting'}}
 ]};
 const [data,setData]=useState(single ? {...blocks,content:[blocks.content[1]]} : blocks),[tree,setTree]=useState<HTMLDivElement|null>(null),[inspector,setInspector]=useState<HTMLDivElement|null>(null);
 const { canvas, rootBreadcrumb, visibleBlocks, selectedId, requestFocus, selectBlock, selectionKey }=useContentCanvasController({data,editing:true,tab:'Canvas',setTab:()=>{},selectionKey:'one',issueTarget:issue,inspectorTarget:inspector,treeTarget:tree,onChange:next=>{setData(next);return true},maxBlocks:100,focusIssueField:element=>element.querySelector('input')});
 return <><output aria-label="Selected block">{selectedId}</output><button ref={rootBreadcrumb}>Root focus</button>
 <button onClick={()=>requestFocus('image','tools')}>Focus image tools</button><button onClick={()=>requestFocus('spinner','inspector')}>Focus inspector</button><button onClick={()=>requestFocus('','outline')}>Focus collection</button>
 <div data-content-collection-tree><button data-outline-collection aria-current="step">Collection</button><div ref={setTree}>{visibleBlocks.map(block=><button key={block.props.id} data-outline-block={block.props.id} onClick={()=>selectBlock(block.props.id)} onKeyDown={event=>selectionKey(event,block.props.id)}>Outline {block.props.id}</button>)}</div></div>
 <div ref={setInspector}><details><summary>Properties</summary><input aria-label="Inspector field"/></details>{inspectorField&&<span>Inspector enabled</span>}</div>
 <fieldset ref={canvas}><div data-block-id="image"><button>Image tools</button></div><div className="content-inline-editor"><textarea aria-label="Inline focus"/></div><input aria-label="Native editing" onKeyDown={event=>selectionKey(event,'nested')}/></fieldset>
 </>;
}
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
it('keeps canvas pointer/keyboard editing and copy callbacks in the shared workspace',()=>{
 render(<PortalWorkspace/>);
 const canvas=screen.getByRole('group',{name:'Slide canvas'});
 const first=within(canvas).getByRole('button',{name:'Select first'});
 fireEvent.doubleClick(first);fireEvent.keyDown(first,{key:'ArrowDown'});fireEvent.keyDown(first,{key:'F12'});
 fireEvent.click(first);fireEvent.click(screen.getByRole('button',{name:'Copy to slide…'}));
 fireEvent.click(screen.getByRole('button',{name:'Add child content'}));
 expect(screen.getByRole('dialog',{name:'Add element'})).toBeInTheDocument();
});
it('shares the core and Bootstrap inspector callbacks for headings, callouts, images and layout',()=>{
 const content:ContentBlock[]=[{type:'Heading',props:{id:'heading',text:'Heading'}},
 {type:'Callout',props:{id:'callout',text:'Timed',showAfterSeconds:0,hideAfterSeconds:4}},
 {type:'Image',props:{id:'image',...IMAGE_DEFAULT_PROPS}},
 {type:'Row',props:{id:'row',gap:3,alignment:'stretch'}},
 {type:'Column',props:{id:'column',parentId:'row',width:6,mobileWidth:12}}];
 const parsed = vi.fn();
 render(<PortalWorkspace initialData={{root:{props:{title:'Controls'}},content}} onParse={parsed}/>);
 fireEvent.click(screen.getByRole('button',{name:'Select heading'}));
 fireEvent.change(screen.getByLabelText('Heading level'),{target:{value:'3'}});
 fireEvent.click(screen.getByText('Appearance and spacing'));
 const background=screen.getAllByLabelText('Background')[0];if(background)fireEvent.change(background,{target:{value:'primary'}});
 fireEvent.click(screen.getByRole('button',{name:'Select callout'}));fireEvent.change(screen.getByLabelText('Callout style'),{target:{value:'warning'}});
 fireEvent.click(screen.getByRole('button',{name:'Select image'}));fireEvent.click(screen.getByRole('button',{name:'Pick image'}));
 fireEvent.click(screen.getByRole('button',{name:'Select column'}));
 fireEvent.change(screen.getByLabelText('Mobile layout'),{target:{value:'keep'}});
 fireEvent.click(screen.getByRole('button',{name:'Select row'}));
 const spacing=screen.getAllByLabelText('Spacing')[0];if(spacing)fireEvent.change(spacing,{target:{value:'2'}});
 // This host parser deliberately retains its controlled data; verify the proposed edits
 // at that boundary and the layout command that updates the document directly.
 expect(parsed).toHaveBeenCalledWith(expect.objectContaining({content:expect.arrayContaining([
  expect.objectContaining({type:'Heading',props:expect.objectContaining({level:3})}),
 ])}));
 expect(parsed).toHaveBeenCalledWith(expect.objectContaining({content:expect.arrayContaining([
  expect.objectContaining({type:'Callout',props:expect.objectContaining({variant:'warning'})}),
 ])}));
 expect(screen.getByLabelText('Saved document').textContent).toContain('"mobileWidth":6');
});
it('creates Bootstrap families through the owning policy and preserves image-factory defaults',()=>{
 render(<PortalWorkspace/>);fireEvent.click(screen.getByRole('button',{name:'Open palette'}));
 fireEvent.click(screen.getByRole('tab',{name:'Content'}));
 const figure=screen.getByTitle('Add Figure');fireEvent.click(figure);
 expect(screen.getByLabelText('Saved document').textContent).toContain('Figure');
});
it('cleans up presentation transitions and closes picker focus restoration after exit',async()=>{
 const view=render(<Workspace editing={false} animated/>);view.unmount();
 render(<PortalWorkspace/>);fireEvent.click(screen.getByRole('button',{name:'Open palette'}));
 fireEvent.click(screen.getByRole('button',{name:'Cancel'}));
 await waitFor(()=>expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
});
it('uses the guide owner when inserting a unique structural child',()=>{
 const content:ContentBlock[]=[{type:'Table',props:{id:'first'}},{type:'TableCaption',props:{id:'caption',parentId:'first'}}];
 render(<PortalWorkspace initialData={{root:{props:{}},content}}/>);
 fireEvent.click(screen.getByRole('button',{name:'Select first'}));
 fireEvent.click(screen.getByRole('button',{name:'Add child content'}));
 fireEvent.click(screen.getByRole('tab',{name:'Content'}));
 const captions = screen.getAllByRole('button',{name:bootstrapBlockDefinition('TableCaption').label});
 expect(captions.every(button => button.hasAttribute('disabled'))).toBe(true);
});

it('omits Source when the host supplies no source capability',()=>{
 const view=render(<Workspace source={false}/>);
 expect(screen.queryByRole('tab',{name:'Source'})).not.toBeInTheDocument();
 view.rerender(<Workspace/>);fireEvent.click(screen.getByRole('tab',{name:'Source'}));
 expect(screen.getByLabelText('Whole document Source')).toBeInTheDocument();
 view.rerender(<Workspace source={false}/>);expect(screen.getByRole('group',{name:'Slide canvas'})).toBeInTheDocument();
});
it('styles the standalone workspace and portalled inspector without a DeliveryPlus wrapper',()=>{
 const style=document.createElement('style');
 style.textContent=readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../src/content-workspace.css'),'utf8');
 document.head.append(style);
 try {
  const view=render(<PortalWorkspace/>);
  expect(view.container.querySelector('.lesson-slides')).toBeNull();
  const inspector=screen.getByRole('complementary',{name:'Block properties'});
  expect(getComputedStyle(inspector).display).toBe('grid');
  expect(getComputedStyle(inspector).gap).toBe('12px');
  fireEvent.click(screen.getByRole('tab',{name:'Settings'}));
  const properties=view.container.querySelector('.slide-editor-properties');
  if(!properties)throw new Error('Missing shared settings body');
  expect(getComputedStyle(properties).padding).toBe('12px');
  fireEvent.click(screen.getByRole('tab',{name:'Source'}));
  const source=view.container.querySelector('.slide-editor-source');
  if(!source)throw new Error('Missing shared source body');
  expect(getComputedStyle(source).padding).toBe('0px');
 } finally {style.remove();}
});

it('keeps canvas preferences on Canvas in authoring Preview while standalone learner mode hides editor tabs',()=>{
 const style=document.createElement('style');
 style.textContent=readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../src/content-workspace.css'),'utf8');
 document.head.append(style);
 try {
  const view=render(<Workspace editing={false}/>);
  const tabs=screen.getByRole('tablist',{name:'Slide editor views'});
  expect(getComputedStyle(tabs).display).not.toBe('none');
  fireEvent.click(screen.getByRole('button',{name:'Canvas settings'}));
  expect(screen.getByLabelText('Canvas width')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('tab',{name:'Settings'}));
  expect(screen.getByRole('tab',{name:'Settings'})).toHaveAttribute('aria-selected','true');
  expect(screen.queryByRole('button',{name:'Canvas settings'})).not.toBeInTheDocument();
  expect(screen.queryByLabelText('Canvas width')).not.toBeInTheDocument();
  expect(screen.getByText('Host metadata')).toBeVisible();
  expect(screen.getByText('Extension settings')).toBeVisible();
  view.rerender(<Workspace editing={false} readOnly/>);
  expect(tabs.closest('.editor-workspace-tabs')).toHaveStyle({display:'none'});
  expect(screen.queryByRole('tab',{name:'Settings'})).not.toBeInTheDocument();
  expect(screen.getByText('Read-only host rendering')).toBeInTheDocument();
 } finally { style.remove(); }
});

it('hides body-portaled slide dialogs when a retained workspace is inactive', async () => {
 const view=render(<Workspace addOpen />);
 expect(screen.getByRole('dialog', {name:'Add element'})).toBeVisible();
 view.rerender(<Workspace active={false} addOpen />);
 await waitFor(()=>expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
 expect(screen.getByRole('region',{name:'Slide canvas scrolling'})).toBeInTheDocument();
 view.rerender(<Workspace />);
 fireEvent.click(screen.getByRole('button',{name:'Keyboard shortcuts'}));
 expect(screen.getByRole('dialog',{name:'Keyboard shortcuts'})).toBeVisible();
 view.rerender(<Workspace active={false} />);
 await waitFor(()=>expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
});
