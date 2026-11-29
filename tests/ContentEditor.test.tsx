import { useLayoutEffect } from 'react';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { createUsePuck, type Config, type Data } from '@puckeditor/core';
import { Card } from 'react-bootstrap';
import { afterEach, expect, it, vi } from 'vitest';
import { ContentEditor } from '../src/ContentEditor';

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
