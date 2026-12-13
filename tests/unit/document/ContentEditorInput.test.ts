import type { Config } from '@puckeditor/core';
import { createElement } from 'react';
import { expect, it } from 'vitest';
import { assertContentEditorInput } from "../../../src/editor/canvas/contentEditorInput";
const config: Config = {components:{}};

it.each(['2', '02', '2e1', '0x10', 'Infinity', '', ' ', 'items.2', 'a.4294967294', '4294967294', '4.294967294e9'])('rejects the ambiguous object mapping key %j', key => {
    expect(() => assertContentEditorInput({ root: { props: { metadata: { [key]: 'stored value' } } }, content: [] },config))
        .toThrow('expected a literal, nonnumeric object key');
});

it('accepts nested dense arrays, literal names and scalar numeric text without changing the input', () => {
    const shared = Object.freeze({ text: '2e1', label: 'items.2', empty: null });
    const data = Object.freeze({ root: { props: { metadata: shared, second: shared, items: [{ text: 'First', rows: [[1, 2], []] }] } }, content: [] });
    const before = JSON.stringify(data);
    expect(assertContentEditorInput(data,config)).toBeUndefined();
    expect(JSON.stringify(data)).toBe(before);
    expect(data.root.props.metadata).toBe(shared);
});

it('rejects sparse and named-property arrays by their own keys', () => {
    const sparse = new Array(3);
    sparse[1] = 'Middle';
    const named = Object.assign(['First'], { label: 'Metadata' });
    const fractional = Object.assign(new Array(2), { 0: 'First', '0.5': 'Fractional' });
    const oversizedSparse = new Array(4_294_967_295);
    for (const items of [sparse, named, fractional, oversizedSparse]) {
        expect(() => assertContentEditorInput({root:{props:{items}},content:[]},config)).toThrow('expected a dense array without named properties');
    }
});

it('rejects a circular mapping with a stable path while allowing repeated references', () => {
    const value: { child?: unknown } = {};
    value.child = value;
    expect(() => assertContentEditorInput({ root:{props:{value}},content:[] },config)).toThrow('Invalid content editor data at data.root.props["value"]["child"]: circular mapping.');
});

it('preserves leaves that the engine treats as atomic values', () => {
    expect(() => assertContentEditorInput({root:{props:{date: new Date('2026-01-01'), empty: undefined, enabled: false}},content:[]},config)).not.toThrow();
});

it('preserves opaque zone identifiers and literal brackets without treating them as field paths', () => {
    const node={type:'Card',props:{id:'component.[2]', 'bracket[key]':'Value'}};
    expect(() => assertContentEditorInput({root:{},content:[node],zones:{'owner.[2]:zone':[node], '2':[]}, metadata:{'2':'Opaque'}},config)).not.toThrow();
});

it.each([null, {root:[],content:[]}, {root:{props:[]},content:[]}, {root:{},content:{}}, {root:{},content:[null]}, {root:{},content:[],zones:[]}, {root:{},content:[],zones:{zone:{}}}])('rejects malformed engine collections before interpreting them', data => {
    expect(() => assertContentEditorInput(data,config)).toThrow(TypeError);
});

it('accepts canonical numeric properties only at actual component property roots', () => {
    const slotConfig: Config = {
        root: { fields: { group: { type: 'object', objectFields: { items: { type: 'array', arrayFields: { children: { type: 'slot' } } } } } } },
        components: { Item: { fields: { '1': { type: 'text' } }, render: () => createElement('div') } },
    };
    const child = { type: 'Item', props: { id: 'child', '1': 'Child field' } };
    const data = { root: { props: { '1': 'Root field', group: { items: [{ children: [child] }] } } }, content: [child] };
    expect(() => assertContentEditorInput(data, slotConfig)).not.toThrow();
    expect(() => assertContentEditorInput({ root: { props: { metadata: child } }, content: [] }, slotConfig)).toThrow('expected a literal, nonnumeric object key');
    for (const key of ['01', '1e1', '0x10', ' ']) {
        expect(() => assertContentEditorInput({ root: { props: { [key]: 'Field' } }, content: [] }, slotConfig)).toThrow('expected a literal, nonnumeric object key');
    }
});
