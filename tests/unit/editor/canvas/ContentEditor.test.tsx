import { createUsePuck, type Config, type Data, type Slot } from '@puckeditor/core';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { useLayoutEffect } from 'react';
import { Card } from 'react-bootstrap';
import { afterEach, expect, it, vi } from 'vitest';
import { ContentEditor } from "../../../../src/editor/canvas/ContentEditor";

type Components = { Card: { text: string } };
type Root = { title?: string; owner: string };
const useEngine = createUsePuck<Config<Components, Root>>();

let editEngine: (() => void) | undefined;
let clearEngineSelection: (() => void) | undefined;

function EngineCard({ text }: Readonly<{ text: string }>) {
    const { dispatch, selectedItem, appState } = useEngine((state) => state);
    useLayoutEffect(() => {
        const clear = () => dispatch({ type: 'setUi', ui: { itemSelector: null }, recordHistory: false });
        const edit = () => dispatch({
            type: 'replace', destinationIndex: 0, destinationZone: 'root:default-zone',
            data: { type: 'Card', props: { id: 'card', text: 'Engine edit' } },
        });
        clearEngineSelection = clear;
        editEngine = edit;
        return () => {
            if (clearEngineSelection === clear) clearEngineSelection = undefined;
            if (editEngine === edit) editEngine = undefined;
        };
    }, [dispatch]);
    return (
        <Card>
            <Card.Body>{text}</Card.Body>
            <output aria-label="Selected component">{selectedItem?.props.id ?? 'root'}</output>
            <output aria-label="Content owner">{appState.data.root.props?.owner}</output>
            <output aria-label="Zone identifiers">{Object.keys(appState.data.zones ?? {}).join(', ')}</output>
        </Card>
    );
}
const config: Config<Components, Root> = {
    components: { Card: { render: EngineCard } },
};
function document(text = 'Content'): Data<Components, Root> {
    return {
        root: { props: { title: 'A page', owner: 'page-owner' } },
        content: [{ type: 'Card', props: { id: 'card', text } }],
    };
}
afterEach(cleanup);

it('edits a React Bootstrap page without lesson data and applies external history and selection', async () => {
    const change = vi.fn(), select = vi.fn();
    const view = render(<ContentEditor config={config} data={document()} selectedId="card" onChange={change} onSelect={select} />);
    await waitFor(() => expect(screen.getByLabelText('Selected component')).toHaveTextContent('card'));
    expect(screen.getByLabelText('Content owner')).toHaveTextContent('page-owner');
    view.rerender(<ContentEditor config={config} data={document('Restored by undo')} selectedId="" onChange={change} onSelect={select} />);
    await screen.findByText('Restored by undo');
    await waitFor(() => expect(screen.getByLabelText('Selected component')).toHaveTextContent('root'));
    expect(screen.getByLabelText('Content owner')).toHaveTextContent('page-owner');
    expect(select).not.toHaveBeenCalled();
});

it('restores the authoritative data after a rejected engine edit without clearing an external selection', async () => {
    const change = vi.fn(), select = vi.fn();
    const data = document();
    const view = render(<ContentEditor config={config} data={data} selectedId={null} onChange={change} onSelect={select} />);
    await screen.findByText('Content', { selector: '.card-body' });
    act(() => {
        if (!editEngine) throw new Error('Missing engine test boundary');
        editEngine();
    });
    await screen.findByText('Engine edit', { selector: '.card-body' });
    await waitFor(() => expect(change).toHaveBeenCalled());
    view.rerender(<ContentEditor config={config} data={data} selectedId={null} onChange={change} onSelect={select} rejectionRevision={1} />);
    await screen.findByText('Content', { selector: '.card-body' });
    expect(screen.getByLabelText('Content owner')).toHaveTextContent('page-owner');
    expect(select).not.toHaveBeenCalled();
});

it('keeps inline editor and portalled toolbar focus from replacing the authored selection', async () => {
    for (const className of ['content-inline-editor', 'mdxeditor-popup-container']) {
        const select = vi.fn();
        const view = render(<ContentEditor config={config} data={document()} selectedId="card" onChange={vi.fn()} onSelect={select} />);
        await waitFor(() => expect(screen.getByLabelText('Selected component')).toHaveTextContent('card'));
        const portal = globalThis.document.createElement('div');
        portal.className = className;
        const button = globalThis.document.createElement('button');
        portal.append(button); globalThis.document.body.append(portal); button.focus();
        act(() => { if (!clearEngineSelection) throw new Error('Missing selection test boundary'); clearEngineSelection(); });
        await waitFor(() => expect(screen.getByLabelText('Selected component')).toHaveTextContent('card'));
        expect(select).not.toHaveBeenCalled();
        portal.remove(); view.unmount();
    }
});

it('preserves configured object fields and nested dense arrays through the real engine', async () => {
    type NestedComponents = { List: { details: { label: string; rows: { text: string }[] } } };
    const nestedConfig: Config<NestedComponents> = {
        components: {
            List: {
                fields: {
                    details: {
                        type: 'object',
                        objectFields: {
                            label: { type: 'text' },
                            rows: { type: 'array', arrayFields: { text: { type: 'text' } } },
                        },
                    },
                },
                render: ({ details }) => <div>{details.label}: {details.rows.map(row => row.text).join(', ')}</div>,
            },
        },
    };
    const data: Data<NestedComponents> = {
        root: { props: {} },
        content: [{ type: 'List', props: { id: 'list', details: { label: 'Rows', rows: [{ text: 'First' }, { text: 'Second' }] } } }],
    };
    const before = JSON.stringify(data);
    const view = render(<ContentEditor config={nestedConfig} data={data} selectedId="list" onChange={vi.fn()} onSelect={vi.fn()} />);
    await screen.findByText('Rows: First, Second');
    view.rerender(<ContentEditor config={nestedConfig} data={{ ...data, content: [{ type: 'List', props: { id: 'list', details: { label: 'Rows', rows: [{ text: 'Restored' }] } } }] }} selectedId="list" onChange={vi.fn()} onSelect={vi.fn()} />);
    await screen.findByText('Rows: Restored');
    expect(JSON.stringify(data)).toBe(before);
});

it('preserves punctuation in opaque zone identifiers through the real engine', async () => {
    const data: Data<Components, Root> = {
        ...document(),
        zones: { 'card.extra[2]:zone': [{ type: 'Card', props: { id: 'zone-child', text: 'Zone content' } }] },
    };
    render(<ContentEditor config={config} data={data} selectedId="card" onChange={vi.fn()} onSelect={vi.fn()} />);
    await waitFor(() => expect(screen.getByLabelText('Zone identifiers')).toHaveTextContent('card.extra[2]:zone'));
});

it('preserves canonical numeric fields at root and configured slot-child property roots', async () => {
    type SlotComponents = { Item: { '1': string } };
    type SlotRoot = { '1': string; body: Slot<SlotComponents> };
    const slotConfig: Config<SlotComponents, SlotRoot> = {
        root: {
            fields: { '1': { type: 'text' }, body: { type: 'slot' } },
            render: ({ body: Body, ...props }) => <div>{props['1']}<Body /></div>,
        },
        components: { Item: { fields: { '1': { type: 'text' } }, render: props => <p>{props['1']}</p> } },
    };
    const data: Data<SlotComponents, SlotRoot> = {
        root: { props: { '1': 'Root numeric field', body: [{ type: 'Item', props: { id: 'child', '1': 'Child numeric field' } }] } },
        content: [],
    };
    render(<ContentEditor config={slotConfig} data={data} selectedId="child" onChange={vi.fn()} onSelect={vi.fn()} />);
    expect(await screen.findByText('Root numeric field')).toBeInTheDocument();
    expect(await screen.findByText('Child numeric field')).toBeInTheDocument();
});
