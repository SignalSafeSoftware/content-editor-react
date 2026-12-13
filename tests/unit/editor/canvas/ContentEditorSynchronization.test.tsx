import { createUsePuck, type Config, type Data, type PuckAction, type Slot } from '@puckeditor/core';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { useLayoutEffect, useState, type ComponentProps } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { ContentEditor } from "../../../../src/editor/canvas/ContentEditor";

const { actions } = vi.hoisted(() => { const actions: PuckAction[] = []; return { actions }; });
vi.mock('@puckeditor/core', async importOriginal => {
    const core = await importOriginal<typeof import('@puckeditor/core')>();
    function ObservedPuck<C extends Config>(props: ComponentProps<typeof core.Puck<C>>) {
        return <core.Puck {...props} onAction={action => actions.push(action)} />;
    }
    return { ...core, Puck: Object.assign(ObservedPuck, { Preview: core.Puck.Preview }) };
});

type Blocks = { Text: { text: string }; Group: { label: string; items: Slot } };
type Root = { title?: string; items: Slot };
const useEngine = createUsePuck<Config<Blocks, Root>>();
let edit: (() => void) | undefined;
function Text({ text }: Readonly<{ text: string }>) {
    const { dispatch, history } = useEngine(state => state);
    useLayoutEffect(() => {
        edit = () => dispatch({ type: 'replace', destinationIndex: 0, destinationZone: 'group:items', data: { type: 'Text', props: { id: 'text', text: 'Native edit' } }, recordHistory: false });
        return () => { edit = undefined; };
    }, [dispatch]);
    return <><span>{text}</span><output aria-label="Engine history">{history.histories.length}</output></>;
}
const config: Config<Blocks, Root> = {
    root: { fields: { title: { type: 'text' }, items: { type: 'slot' } }, render: ({ title, items: Items }) => <main><h1>{title}</h1><Items /></main> },
    components: {
        Group: { fields: { label: { type: 'text' }, items: { type: 'slot' } }, render: ({ label, items: Items }) => <section aria-label={label}><Items /></section> },
        Text: { fields: { text: { type: 'text' } }, render: Text },
    },
};
function document(text = 'Initial', title: string | null = 'Page'): Data<Blocks, Root> {
    return { root: { props: { ...(title === null ? {} : { title }), items: [{ type: 'Group', props: { id: 'group', label: 'Group', items: [{ type: 'Text', props: { id: 'text', text } }] } }] } }, content: [] };
}
afterEach(() => { cleanup(); actions.length = 0; });

it('does not feed an accepted native edit back into the engine', async () => {
    function Controlled() {
        const [data, change] = useState(document());
        return <ContentEditor config={config} data={data} selectedId="text" onSelect={vi.fn()} onChange={change} />;
    }
    await act(async () => { render(<Controlled />); });
    actions.length = 0;
    await act(async () => { if (!edit) throw new Error('Missing engine edit'); edit(); });
    expect(screen.getByText('Native edit')).toBeVisible();
    expect(actions.filter(action => action.type !== 'setUi').map(action => action.type)).toEqual(['replace']);
});

it('uses atomic actions for a nested text edit and a root edit without adding engine history', async () => {
    const change = vi.fn();
    const view = render(<ContentEditor config={config} data={document()} selectedId="text" onSelect={vi.fn()} onChange={change} />);
    await screen.findByText('Initial');
    const initialHistory = screen.getByLabelText('Engine history').textContent;
    actions.length = 0;
    await act(async () => { view.rerender(<ContentEditor config={config} data={document('Edited')} selectedId="text" onSelect={vi.fn()} onChange={change} />); });
    expect(screen.getByText('Edited')).toBeVisible();
    expect(actions.filter(action => action.type !== 'setUi')).toMatchObject([{ type: 'replace', recordHistory: false, destinationIndex: 0, destinationZone: 'group:items' }]);
    actions.length = 0;
    await act(async () => { view.rerender(<ContentEditor config={config} data={document('Edited', 'Renamed')} selectedId="text" onSelect={vi.fn()} onChange={change} />); });
    expect(screen.getByRole('heading')).toHaveTextContent('Renamed');
    expect(actions.filter(action => action.type !== 'setUi')).toMatchObject([{ type: 'replaceRoot', recordHistory: false }]);
    expect(screen.getByLabelText('Engine history')).toHaveTextContent(initialHistory ?? '');
});

it('fully replaces removed root props and multiple-node edits once, preserving metadata', async () => {
    const snapshots: Data<Blocks, Root>[] = [];
    const change = (data: Data<Blocks, Root>) => snapshots.push(data);
    const view = render(<ContentEditor config={config} data={document()} selectedId="text" onSelect={vi.fn()} onChange={change} />);
    await screen.findByText('Initial');
    actions.length = 0; snapshots.length = 0;
    const next = document('Restored', null);
    next.root.readOnly = { title: true };
    await act(async () => { view.rerender(<ContentEditor config={config} data={next} selectedId="text" onSelect={vi.fn()} onChange={change} />); });
    expect(screen.getByRole('heading')).toBeEmptyDOMElement();
    expect(screen.getByText('Restored')).toBeVisible();
    const replacements = actions.filter(action => action.type !== 'setUi');
    expect(replacements).toHaveLength(1);
    expect(replacements[0]).toMatchObject({ type: 'setData', recordHistory: false });
    expect(replacements[0]?.type === 'setData' && typeof replacements[0].data).toBe('function');
    await waitFor(() => expect(snapshots).toHaveLength(1));
    expect(snapshots[0]?.root.readOnly).toEqual({ title: true });
    expect(snapshots[0]?.root.props).not.toHaveProperty('title');
});

it('restores structural history as one transaction and preserves selection and root/node readOnly', async () => {
    const change = vi.fn(), select = vi.fn();
    const view = render(<ContentEditor config={config} data={document()} selectedId="text" onSelect={select} onChange={change} />);
    await screen.findByText('Initial');
    const withoutText: Data<Blocks, Root> = { root: { props: { title: 'Page', items: [] } }, content: [] };
    actions.length = 0; change.mockClear();
    await act(async () => { view.rerender(<ContentEditor config={config} data={withoutText} selectedId="" onSelect={select} onChange={change} />); });
    expect(screen.queryByText('Initial')).toBeNull();
    expect(actions.filter(action => action.type !== 'setUi')).toMatchObject([{ type: 'setData', recordHistory: false }]);
    expect(change).toHaveBeenCalledTimes(1);
    const restored = document('Undo restored');
    restored.root.readOnly = { title: true };
    actions.length = 0; change.mockClear();
    await act(async () => { view.rerender(<ContentEditor config={config} data={restored} selectedId="text" onSelect={select} onChange={change} />); });
    expect(screen.getByText('Undo restored')).toBeVisible();
    expect(actions.filter(action => action.type !== 'setUi')).toMatchObject([{ type: 'setData', recordHistory: false }]);
    expect(change).toHaveBeenCalledTimes(1);
    expect(select).not.toHaveBeenCalled();
    expect(change.mock.lastCall?.[0].root.readOnly).toEqual({ title: true });
    const metadataOnly = document('Undo restored');
    metadataOnly.root.readOnly = { title: false };
    actions.length = 0; change.mockClear();
    await act(async () => { view.rerender(<ContentEditor config={config} data={metadataOnly} selectedId="text" onSelect={select} onChange={change} />); });
    expect(actions.filter(action => action.type !== 'setUi')).toMatchObject([{ type: 'replaceRoot', recordHistory: false }]);
    expect(change.mock.lastCall?.[0].root.readOnly).toEqual({ title: false });
});
