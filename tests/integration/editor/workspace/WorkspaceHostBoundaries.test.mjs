import { createElement } from 'react';
import { createPortal } from 'react-dom';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ContentAuthoringWorkspace } from "../../../../src/editor/workspace/ContentAuthoringWorkspace";
import { createComponentPolicy } from "../../../../src/document/validation/componentPolicy";
import { BOOTSTRAP_BLOCK_TYPES, createBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";

const targets = [];
afterEach(() => { cleanup(); targets.splice(0).forEach(target => target.remove()); vi.restoreAllMocks(); });
function target() { const node = globalThis.document.createElement('div'); globalThis.document.body.append(node); targets.push(node); return node; }
function options(extra = {}) {
    return { data: { root: { props: { container: { fluid: 'md' } } }, content: [createBootstrapBlock('Text', 'first')] },
        addOpen: false, onCloseAdd: vi.fn(), slideId: 'slide', onChange: vi.fn(), children: createElement('p', null, 'Playback'),
        inspectorTarget: null, treeTarget: null, settings: null, editing: true, slideSelectionKey: 'slide',
        validate: () => ({ success: true }), parse: data => ({ success: true, data }),
        policy: createComponentPolicy({ types: ['Paragraph', ...BOOTSTRAP_BLOCK_TYPES] }), coreTypes: ['Paragraph'],
        createBlock: vi.fn(() => undefined), paletteLabel: 'Core', actions: ['none', 'link'],
        renderCanvas: () => null, settingsTitle: 'Host settings', maxBlocks: 100, titleField: { type: 'text', label: 'Title' },
        viewport: { defaultValue: 'full', width: () => undefined, control: (value, onChange) => createElement('select', {
            'aria-label': 'Host width', value, onChange: event => onChange(event.target.value),
        }, createElement('option', { value: 'full' }, 'Full'), createElement('option', { value: 'mobile' }, 'Mobile')) }, ...extra };
}

it('keeps host inline parsing authoritative and consumes native disclosure and authored-link selection correctly', async () => {
    let current;
    const props = options({ renderCanvas: state => {
        current = state;
        return createElement('div', null,
            createElement('a', { href: '/guide', 'data-block-id': 'first' }, 'Authored link'),
            createElement('div', { role: 'tablist', 'data-block-id': 'tabs' }, createElement('button', { role: 'tab' }, 'Native tab')),
            createElement('div', { className: 'accordion', 'data-block-id': 'accordion' }, createElement('button', { className: 'accordion-button' }, 'Native section')),
            createElement('button', { className: 'dropdown-toggle', 'data-block-id': 'menu' }, 'Native menu'),
        );
    } });
    const view = render(createElement(ContentAuthoringWorkspace, props));
    expect(fireEvent.click(screen.getByText('Authored link'))).toBe(false);
    expect(current.inline.id).toBe('first');
    fireEvent.click(screen.getByRole('tab', { name: 'Native tab' })); expect(current.selectedId).toBe('tabs');
    fireEvent.click(screen.getByText('Native section')); expect(current.selectedId).toBe('accordion');
    fireEvent.click(screen.getByText('Native menu')); expect(current.selectedId).toBe('accordion');
    fireEvent.doubleClick(screen.getByText('Native menu')); expect(current.inline.id).toBe('');
    fireEvent.doubleClick(screen.getByText('Authored link')); expect(current.inline.id).toBe('first');
    fireEvent.keyDown(screen.getByText('Native tab'), { key: 'Delete' });
    fireEvent.keyDown(screen.getByText('Native menu'), { key: 'Delete' });
    expect(props.onChange).not.toHaveBeenCalled();
    act(() => current.inline.change('first', 'Accepted text'));
    expect(props.onChange).toHaveBeenCalledWith(expect.objectContaining({ content: [expect.objectContaining({ props: expect.objectContaining({ text: 'Accepted text', format: 'html' }) })] }), 'Text edited', 'first:text');
    props.onChange.mockClear();
    view.rerender(createElement(ContentAuthoringWorkspace, { ...props, parse: () => ({ success: false, message: 'Rejected' }) }));
    act(() => current.inline.change('first', 'Invalid text'));
    expect(props.onChange).not.toHaveBeenCalled();
    await act(async () => { await Promise.resolve(); });
});

it('lets a host decline a core component without changing the document', async () => {
    const props = options({ addOpen: true });
    render(createElement(ContentAuthoringWorkspace, props));
    await screen.findByRole('dialog');
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Paragraph' })));
    expect(props.createBlock).toHaveBeenCalledOnce();
    expect(props.onChange).not.toHaveBeenCalled();
    expect(props.onCloseAdd).toHaveBeenCalled();
});

it('reports compound component limits and rejected documents before insertion', async () => {
    const props = options({ addOpen: true, maxBlocks: 2 });
    const view = render(createElement(ContentAuthoringWorkspace, props));
    await screen.findByRole('dialog');
    const category = props.policy.groups.find(group => group.types.includes('Navbar'));
    fireEvent.click(screen.getByRole('tab', { name: category.label }));
    await act(async () => fireEvent.click(screen.getByRole('button', { name: props.policy.definition('Navbar').label })));
    expect(screen.getByRole('alert', { hidden: true })).toHaveTextContent('A slide supports up to 2 components.');
    expect(props.onChange).not.toHaveBeenCalled();
    view.unmount();
});

it('enables host extensions and fences their latest property changes after editing ends', async () => {
    let change;
    const inspector = target();
    const extension = { id: 'extension', label: 'Special content', visible: true, enable: vi.fn(), remove: vi.fn(),
        properties: callback => { change = callback; return createElement('p', null, 'Extension properties'); }, outline: () => null,
    };
    const props = options({ addOpen: true, inspectorTarget: inspector, extension });
    const view = render(createElement(ContentAuthoringWorkspace, props));
    await screen.findByRole('dialog');
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Special content' })));
    expect(extension.enable).toHaveBeenCalledOnce();
    await screen.findByText('Extension properties');
    view.rerender(createElement(ContentAuthoringWorkspace, { ...props, addOpen: false, editing: false }));
    act(() => expect(change(props.data)).toBe(false));
    expect(props.onChange).not.toHaveBeenCalled();
});

it('honors controlled viewport fallback and preview width without changing the local default', async () => {
    const changed = vi.fn();
    const props = options({ onViewportChange: changed, previewViewport: undefined });
    const view = render(createElement(ContentAuthoringWorkspace, props));
    expect(screen.getByLabelText('Slide canvas')).toHaveAttribute('data-viewport', 'full');
    view.rerender(createElement(ContentAuthoringWorkspace, { ...props, previewViewport: 'mobile' }));
    expect(screen.getByLabelText('Slide canvas')).toHaveAttribute('data-viewport', 'mobile');
    view.rerender(createElement(ContentAuthoringWorkspace, { ...props, onViewportChange: undefined, editing: false, previewViewport: 'mobile' }));
    expect(screen.getByLabelText('Slide canvas')).toHaveAttribute('data-viewport', 'mobile');
    await waitFor(() => expect(screen.getByText('Playback')).toBeInTheDocument());
});

it('labels unknown palette entries safely and ignores insertion until their type is supported', async () => {
    const props=options({addOpen:true});
    props.policy={...props.policy,canContain:()=>true,groups:[{label:'External',types:['FutureBlock']}]};
    render(createElement(ContentAuthoringWorkspace,props));
    await screen.findByRole('dialog');
    fireEvent.click(screen.getByRole('tab',{name:'External'}));
    const entry = screen.getByRole('button',{name:'FutureBlock'});
    expect(entry).toBeEnabled();
    fireEvent.click(entry);
    expect(props.createBlock).not.toHaveBeenCalled();
    expect(props.onChange).not.toHaveBeenCalled();
});


it('reports a rejected host canvas change using the host validation message', () => {
    let current;
    const props = options({ validate: () => ({ success: false, message: 'Host validation rejected this edit' }), renderCanvas: state => { current = state; return null; } });
    render(createElement(ContentAuthoringWorkspace, props));
    act(() => expect(current.change(props.data)).toBe(false));
    expect(screen.getByRole('alert')).toHaveTextContent('Host validation rejected this edit');
    expect(props.onChange).not.toHaveBeenCalled();
});

it('rejects a compound palette insertion without selecting or closing its modal', async () => {
    const props = options({ addOpen: true, validate: () => ({ success: false, message: 'Unavailable document' }) });
    render(createElement(ContentAuthoringWorkspace, props));
    await screen.findByRole('dialog');
    const category = props.policy.groups.find(group => group.types.includes('Navbar'));
    fireEvent.click(screen.getByRole('tab', { name: category.label }));
    await act(async () => fireEvent.click(screen.getByRole('button', { name: props.policy.definition('Navbar').label })));
    expect(screen.getByRole('alert', { hidden: true })).toHaveTextContent('Unavailable document');
    expect(props.onChange).not.toHaveBeenCalled();
    expect(props.onCloseAdd).not.toHaveBeenCalled();
});

it('forwards issue field focus to the host and supports clearing optional core presentation values', () => {
    const inspector = target();
    const focusIssueField = vi.fn(() => null);
    const heading = { type: 'Heading', props: { id: 'heading', text: 'Heading' } };
    const props = options({ data: { root: { props: {} }, content: [heading] }, inspectorTarget: inspector,
        issueTarget: { id: 'heading', revision: 1, field: 'alignment' }, focusIssueField });
    render(createElement(ContentAuthoringWorkspace, props));
    expect(focusIssueField).toHaveBeenCalledWith(inspector, 'alignment');
    expect(screen.getByLabelText('Text alignment')).toHaveValue('');
    fireEvent.change(screen.getByLabelText('Text alignment'), { target: { value: 'center' } });
    fireEvent.change(screen.getByLabelText('Text alignment'), { target: { value: '' } });
    expect(props.onChange).toHaveBeenLastCalledWith(expect.objectContaining({ content: [expect.objectContaining({ props: expect.objectContaining({ alignment: null }) })] }), 'Properties edited', 'heading:alignment');
    fireEvent.change(screen.getByLabelText('Spacing after'), { target: { value: 'compact' } });
    fireEvent.change(screen.getByLabelText('Spacing after'), { target: { value: '' } });
    expect(props.onChange).toHaveBeenLastCalledWith(expect.objectContaining({ content: [expect.objectContaining({ props: expect.objectContaining({ spacing: null }) })] }), 'Properties edited', 'heading:spacing');
});

it('uses optional root defaults and clears the callout variant without inventing a new style', () => {
    let state;
    const inspector = target();
    const callout = { type: 'Callout', props: { id: 'callout', text: 'Notice', showAfterSeconds: 0, hideAfterSeconds: 2 } };
    const props = options({ data: { root: { props: {} }, content: [callout] }, inspectorTarget: inspector,
        renderCanvas: value => { state = value; return createElement('div', { 'data-block-id': 'callout' }, 'Callout canvas'); } });
    render(createElement(ContentAuthoringWorkspace, props));
    expect(screen.getByLabelText('Title')).toHaveValue('');
    act(() => state.selectBlock('callout'));
    fireEvent.change(screen.getByLabelText('Callout style'), { target: { value: 'info' } });
    fireEvent.change(screen.getByLabelText('Callout style'), { target: { value: '' } });
    expect(props.onChange).toHaveBeenLastCalledWith(expect.objectContaining({ content: [expect.objectContaining({ props: expect.objectContaining({ variant: null }) })] }), 'Properties edited', 'callout:variant');
});

it('ignores canvas gestures outside authored block identities and unowned native tabs', () => {
    let state;
    const props = options({ renderCanvas: value => { state = value; return createElement('div', null,
        createElement('p', null, 'Canvas whitespace'), createElement('button', { role: 'tab' }, 'Unowned tab')); } });
    render(createElement(ContentAuthoringWorkspace, props));
    const empty = screen.getByText('Canvas whitespace');
    fireEvent.doubleClick(empty);
    fireEvent.keyDown(empty, { key: 'Delete' });
    fireEvent.click(screen.getByRole('tab', { name: 'Unowned tab' }));
    expect(state.selectedId).toBe('');
    expect(props.onChange).not.toHaveBeenCalled();
});

it('mounts host timing controls in the inspector and closes the palette when its workspace becomes inactive', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
        const props = options({ inspectorTarget: target(), settings: createElement('p', null, 'Host timing controls'), addOpen: true });
        const view = render(createElement(ContentAuthoringWorkspace, props));
        expect(screen.getByText('Host timing controls')).toBeInTheDocument();
        await act(async () => vi.advanceTimersByTimeAsync(400));
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        view.rerender(createElement(ContentAuthoringWorkspace, { ...props, active: false }));
        await act(async () => vi.advanceTimersByTimeAsync(400));
        expect(globalThis.document.querySelector('.modal')).toBeNull();
        expect(props.onChange).not.toHaveBeenCalled();
    } finally {
        vi.useRealTimers();
    }
});


it('ignores foreign-realm canvas event targets without changing the host document', () => {
    const frame = globalThis.document.createElement('iframe');
    globalThis.document.body.append(frame); targets.push(frame);
    const foreignDocument = frame.contentDocument;
    let state;
    const props = options({ renderCanvas: current => {
        state = current;
        return createElement('div', { 'data-block-id': 'first' }, 'Foreign canvas content');
    } });
    render(createPortal(createElement(ContentAuthoringWorkspace, props), foreignDocument.body));
    const block = foreignDocument.querySelector('[data-block-id="first"]');
    expect(block).toBeInstanceOf(frame.contentWindow.Element);
    expect(block).not.toBeInstanceOf(globalThis.Element);
    fireEvent.click(block);
    fireEvent.doubleClick(block);
    fireEvent.keyDown(block, { key: 'Delete' });
    expect(state.selectedId).toBe('');
    expect(state.inline.id).toBe('');
    expect(props.onChange).not.toHaveBeenCalled();
});
