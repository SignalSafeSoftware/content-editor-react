import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ColumnResizeHandle } from "../../../../src/editor/canvas/ColumnResizeHandle";
import { ContentKeyboardHelp } from "../../../../src/editor/workspace/ContentKeyboardHelp";
import { EditorToolbarTargetContext } from "../../../../src/editor/chrome/EditorToolbarTargetContext";
import { createBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";
afterEach(() => {cleanup(); vi.restoreAllMocks();});
it('omits resizing for missing columns and tolerates pointer gestures without a row owner', () => {
 const left=createBootstrapBlock('Column','left','row'),right=createBootstrapBlock('Column','right','row');
 const onResize=vi.fn();
 const view=render(React.createElement(ColumnResizeHandle,{id:'missing',content:[left,right],onResize}));
 expect(view.container).toBeEmptyDOMElement();
 view.rerender(React.createElement(ColumnResizeHandle,{id:'left',content:[left,right],onResize}));
 const handle=screen.getByRole('slider');
 fireEvent.pointerDown(handle);fireEvent.pointerMove(handle);fireEvent.pointerUp(handle);
 expect(onResize).not.toHaveBeenCalled();
});
it('measures a row without its own block wrapper', () => {
 const left=createBootstrapBlock('Column','left','row'),right=createBootstrapBlock('Column','right','row');
 const onResize=vi.fn();
 vi.spyOn(globalThis.HTMLElement.prototype,'getBoundingClientRect').mockReturnValue(new globalThis.DOMRect(0,0,600,120));
 render(React.createElement('section',{},React.createElement('div',{'data-block-id':'left'},React.createElement(ColumnResizeHandle,{id:'left',content:[left,right],onResize})),React.createElement('div',{'data-block-id':'right'})));
 expect(screen.getByRole('slider')).toHaveStyle({height:'120px'});
});
it('waits for a toolbar portal target instead of exposing duplicate shortcut controls', () => {
 const view=render(React.createElement(EditorToolbarTargetContext.Provider,{value:null},React.createElement(ContentKeyboardHelp)));
 expect(view.container).toBeEmptyDOMElement();
 expect(screen.queryByRole('button',{name:'Keyboard shortcuts'})).not.toBeInTheDocument();
});
