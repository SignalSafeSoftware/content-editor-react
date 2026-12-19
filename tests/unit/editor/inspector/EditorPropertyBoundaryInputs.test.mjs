import { createElement, createRef } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { SpacingEditor } from "../../../../src/editor/inspector/SpacingEditor";
import { ComponentPicker } from "../../../../src/editor/palette/ComponentPicker";
import { PropertyField } from "../../../../src/editor/inspector/PropertyField";
import { AuthoringNumberField, AuthoringNumbers, atPath, projectNumericDraft } from "../../../../src/editor/inspector/NumericDraftField";
import { BootstrapProperties } from "../../../../src/editor/inspector/BootstrapProperties";
import { createBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";
import JsonViewer from "../../../../src/editor/source/JsonViewer";

const originalEditor = Reflect.get(globalThis, 'JSONEditor');
afterEach(() => { cleanup(); vi.restoreAllMocks(); Reflect.set(globalThis, 'JSONEditor', originalEditor); });

it('keeps invalid spacing drafts editable, resets unchanged values, and replaces unsupported saved values', () => {
    const changed = vi.fn();
    const view = render(createElement(SpacingEditor, { block: { props: { id: 'spacing', marginTop: {} } }, onChange: changed }));
    const margin = screen.getByLabelText('Margin');
    expect(margin).toHaveAttribute('aria-invalid', 'true');
    fireEvent.blur(margin);
    fireEvent.change(margin, { target: { value: 'invalid spacing' } });
    fireEvent.keyDown(margin, { key: 'Enter' });
    expect(changed).not.toHaveBeenCalled();
    expect(margin).toHaveAttribute('aria-invalid', 'true');
    fireEvent.keyDown(margin, { key: 'Escape' });
    fireEvent.change(margin, { target: { value: '2' } });
    fireEvent.keyDown(margin, { key: 'Enter' });
    expect(changed).toHaveBeenCalledWith({ marginTop: 2, marginEnd: 2, marginBottom: 2, marginStart: 2 });
    const padding = screen.getByLabelText('Padding');
    fireEvent.change(padding, { target: { value: '2' } });
    fireEvent.blur(padding);
    expect(changed).toHaveBeenLastCalledWith({ paddingTop: 2, paddingEnd: 2, paddingBottom: 2, paddingStart: 2 });
    fireEvent.change(margin, { target: { value: 'stale draft' } });
    const props = { id: 'spacing', marginTop: 3, marginEnd: 3, marginBottom: 3, marginStart: 3 };
    view.rerender(createElement(SpacingEditor, { block: { props }, onChange: changed }));
    expect(screen.getByLabelText('Margin')).toHaveValue('3');
    expect(changed).toHaveBeenCalledTimes(2);
});

it('handles empty and replaced component category inventories without retaining a stale active category', () => {
    const props = { groups: [], label: type => type, canInsert: () => true, full: false, onInsert: vi.fn() };
    const view = render(createElement(ComponentPicker, props));
    expect(screen.queryByRole('tabpanel')).toBeNull();
    view.rerender(createElement(ComponentPicker, { ...props, groups: [{ label: 'Text', types: ['Text'] }] }));
    expect(screen.getByRole('tab', { name: 'Text' })).toHaveAttribute('aria-selected', 'true');
    view.rerender(createElement(ComponentPicker, props));
    expect(screen.queryByRole('tab')).toBeNull();
});

it('rejects empty numeric property drafts and renders unknown external field kinds as text', () => {
    const changed = vi.fn();
    const view = render(createElement(PropertyField, { field: { type: 'number', label: 'Count' }, value: 2, onChange: changed }));
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '' } });
    expect(changed).not.toHaveBeenCalled();
    view.rerender(createElement(PropertyField, { field: { type: 'unrecognized', label: 'External' }, value: 'kept', onChange: changed }));
    expect(screen.getByRole('textbox')).toHaveValue('kept');
});

it('retains unkeyed numeric drafts by position and drops paths removed from otherwise retained rows', () => {
    const rule = (_node, _path, key) => key === 'count' ? { min: 1, max: 10, fallback: 1 } : undefined;
    const unkeyed = projectNumericDraft({ items: [{ count: 'unfinished' }] }, rule);
    expect(unkeyed.preserve({ items: [{ count: 3 }] })).toEqual({ items: [{ count: 'unfinished' }] });
    const keyed = projectNumericDraft({ items: [{ props: { id: 'one' }, count: 'unfinished' }] }, rule);
    expect(keyed.preserve({ items: [{ props: { id: 'one' } }] })).toEqual({ items: [{ props: { id: 'one' } }] });
    expect(keyed.preserve({ items: [null] })).toEqual({ items: [null] });
    expect(atPath([2], ['named'])).toBeUndefined();
});

it('shows nonnumeric raw numeric drafts and host errors while rejecting invalid uncontrolled changes', () => {
    const changed = vi.fn();
    const props = { path: ['count'], label: 'Count', value: 2, min: 1, max: 10, onChange: changed };
    const view = render(createElement(AuthoringNumbers.Provider, { value: { value: { count: null }, change: changed } }, createElement(AuthoringNumberField, { ...props, error: 'Host rejected this value' })));
    expect(screen.getByRole('spinbutton')).toHaveValue(null);
    expect(screen.getByRole('alert')).toHaveTextContent('Host rejected this value');
    view.rerender(createElement(AuthoringNumberField, props));
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '1.5' } });
    expect(changed).not.toHaveBeenCalled();
    view.rerender(createElement(AuthoringNumberField, { ...props, step: 0.1 }));
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '2.5' } });
    expect(changed).toHaveBeenCalledWith(2.5);
});

it('does not send row layout changes rejected by the host and preserves disabled select options', () => {
    const changed = vi.fn();
    const view = render(createElement(BootstrapProperties, { block: createBootstrapBlock('Row', 'row'), onChange: changed, acceptsValue: () => false }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Horizontal distribution' }), { target: { value: 'center' } });
    expect(changed).not.toHaveBeenCalled();
    const select = createBootstrapBlock('FormSelect', 'select');
    select.props.options = [{ value: 'one', label: 'One', disabled: true }, { value: 'two', label: 'Two', disabled: false }];
    view.rerender(createElement(BootstrapProperties, { block: select, onChange: changed }));
    expect(screen.getByDisplayValue('One')).toBeInTheDocument();
});

it('associates late third-party errors with the fallback after constructor failure', () => {
    let reportError = () => {};
    class BrokenEditor {
        constructor(_host, options) { reportError = options.onError; throw new Error('Failed'); }
    }
    Reflect.set(globalThis, 'JSONEditor', BrokenEditor);
    const ref = createRef();
    render(createElement(JsonViewer, { ref, value: { retained: true }, className: 'custom-viewer' }));
    expect(ref.current.expandAll()).toBeUndefined();
    expect(ref.current.collapseAll()).toBeUndefined();
    const viewer = screen.getByLabelText('JSON editor');
    act(() => reportError(new Error('Late vendor error')));
    expect(viewer).toBeDisabled();
    expect(viewer).toHaveAttribute('aria-invalid', 'true');
    expect(globalThis.document.getElementById(viewer.getAttribute('aria-describedby'))).toHaveTextContent('could not render');
    expect(viewer).toHaveValue(JSON.stringify({ retained: true }, null, 2));
});

it('reconciles action drafts when hosts replace fully populated properties with a minimal button', () => {
    const changed=vi.fn();
    const full=createBootstrapBlock('Button','action');full.props.action='link';full.props.href='/guide';full.props.newWindow=true;
    const minimal={type:'Button',props:{id:'action',text:'Continue'}};
    const view=render(createElement(BootstrapProperties,{block:full,blocks:[full],actions:['none','link'],onChange:changed}));
    view.rerender(createElement(BootstrapProperties,{block:minimal,blocks:[minimal],actions:['none','link'],onChange:changed}));
    expect(screen.getByLabelText('Action')).toHaveValue('none');
    expect(changed).not.toHaveBeenCalled();
    view.unmount();
    render(createElement(BootstrapProperties,{block:minimal,blocks:[minimal],actions:['none','link'],onChange:changed}));
    expect(screen.getByLabelText('Action')).toHaveValue('none');
});

it('renders omitted select options and commits nullable draft text as null when cleared', () => {
    const changed=vi.fn();
    const select={type:'PracticeSelect',props:{id:'select',label:'Choice'}};
    const view=render(createElement(BootstrapProperties,{block:select,onChange:changed}));
    expect(screen.queryByDisplayValue('Option 1')).not.toBeInTheDocument();
    const block=createBootstrapBlock('Image','photo');block.props.src='/photo.png';
    view.rerender(createElement(BootstrapProperties,{block,onChange:changed,acceptsValue:(_name,value)=>value===null||typeof value==='string'}));
    const field=screen.getByLabelText('Image URL');
    fireEvent.change(field,{target:{value:''}});fireEvent.blur(field);
    expect(changed).toHaveBeenCalledWith({src:null});
});
