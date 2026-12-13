import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ContentInteractionProvider } from "../../../src/runtime/ContentInteractionProvider";
import { useContentRuntime } from "../../../src/runtime/ContentRuntime";
import { ContentOutline } from "../../../src/editor/outline/ContentOutline";
import { assertContentEditorInput } from "../../../src/editor/canvas/contentEditorInput";
import { spacingStyles } from "../../../src/document/appearance/slideAppearance";
import { createBootstrapBlock } from "../../../src/blocks/bootstrap/bootstrapRegistry";
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
function Probe() {
 const runtime=useContentRuntime();
 return React.createElement('button',{onClick:()=>runtime.execute({action:'none',targetId:'target'})},JSON.stringify(runtime.state));
}
it('does not invent selection state for ownerless or unrelated tab targets', () => {
 const blocks=[
  {type:'Group',props:{id:'group'}},
  {type:'Tab',props:{id:'orphan',parentId:'group',eventKey:'first'}},
  {type:'Button',props:{id:'unrelated',parentId:'group',eventKey:'unused'}},
 ];
 const view=render(React.createElement(ContentInteractionProvider,{blocks,authoring:true,selectedId:'orphan'},React.createElement(Probe)));
 expect(screen.getByRole('button')).toHaveTextContent('{}');
 view.rerender(React.createElement(ContentInteractionProvider,{blocks,authoring:true,selectedId:'unrelated'},React.createElement(Probe)));
 expect(screen.getByRole('button')).toHaveTextContent('{}');
});
it('ignores non-state actions while still notifying the learner host', () => {
 const onAction=vi.fn();
 render(React.createElement(ContentInteractionProvider,{onAction,canExecute:()=>true},React.createElement(Probe)));
 fireEvent.click(screen.getByRole('button'));
 expect(onAction).toHaveBeenCalledWith({action:'none',targetId:'target'});
 expect(screen.getByRole('button')).toHaveTextContent('{}');
});
it('accepts untyped component metadata and absent slots without interpreting opaque leaves', () => {
 const config={root:{fields:{children:{type:'slot'}}},components:{}};
 const data={root:{props:{children:null}},content:[{props:{id:'opaque',label:'Opaque metadata'}}]};
 expect(()=>assertContentEditorInput(data,config)).not.toThrow();
 expect(spacingStyles({paddingMd:'default'})['--lesson-padding-top-md']).toBeUndefined();
});
it.each([-30,350])('reveals a selected outline row beyond viewport edge %s', top => {
 const selected=createBootstrapBlock('Text','text','group');
 const group=createBootstrapBlock('Group','group');
 const toggleBranch=vi.fn();
 vi.spyOn(globalThis.HTMLElement.prototype,'getBoundingClientRect').mockImplementation(function(){return this.dataset.outlineBlock ? new globalThis.DOMRect(0,top,100,30):new globalThis.DOMRect(0,0,100,300);});
 const props={visibleBlocks:[selected],orderedBlocks:[group,selected],blocks:[group,selected],selected,selectionPath:[group,selected],collapsedBlocks:new Set(['group']),componentLabel:b=>b.type,toggleBranch,selectionKey:vi.fn(),selectBlock:vi.fn(),moveBlock:vi.fn(),duplicateBlock:vi.fn(),deleteBlock:vi.fn()};
 const view=render(React.createElement('section',{className:'editor-tree-list'},React.createElement(ContentOutline,props)));
 expect(toggleBranch).toHaveBeenCalledWith('group');
 const scroller=view.container.querySelector('.editor-tree-list');
 expect(scroller.scrollTop).toBe(top<0?-30:80);
});
