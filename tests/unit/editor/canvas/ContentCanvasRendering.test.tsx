import type { PuckContext, SlotComponent } from '@puckeditor/core';
import { fireEvent, render, screen } from '@testing-library/react';
import { createRef, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { createBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";
import type { ContentBlock } from "../../../../src/document/contentModel";
import { BootstrapCanvasBlock, BootstrapSurface, CanvasColumn, CanvasText, columnFields, ContentCanvasRenderingProvider, ReadOnlyContentBlock, rowFields, textAppearance, TimedCallout } from "../../../../src/editor/canvas/ContentCanvasRendering";
vi.mock("../../../../src/rich-text/InlineCanvasEditor", () => ({ InlineCanvasEditor: ({ text, onChange, onClose }: { text: string; onChange: (text: string) => void; onClose: () => void }) => <><input aria-label="Inline text" value={text} onChange={event => onChange(event.target.value)} /><button onClick={onClose}>Close inline</button></> }));
vi.mock("../../../../src/rich-text/BootstrapInlineCanvasEditor", async importOriginal => ({ ...await importOriginal<typeof import("../../../../src/rich-text/BootstrapInlineCanvasEditor")>(), BootstrapInlineCanvasEditor: ({ text, onChange, onClose }: { text: string; onChange: (text: string) => void; onClose: () => void }) => <><input aria-label="Bootstrap text" value={text} onChange={event => onChange(event.target.value)} /><button onClick={onClose}>Close bootstrap</button></> }));
function provider(children: ReactNode, blocks: readonly ContentBlock[] = [], editing = true, timeMs = 0) {
    return <ContentCanvasRenderingProvider value={{ blocks, editing, timeMs }}>{children}</ContentCanvasRenderingProvider>;
}
const puck: PuckContext = { isEditing: true, dragRef: vi.fn(), metadata: {}, renderDropZone: () => null };
const slot: SlotComponent = (input) => { if (!input) return null; const { as: Component = 'div', ...props } = input; return <Component {...props} />; }
it('requires a provider and renders empty text hints only while editing', () => {
    expect(() => renderToString(<CanvasText id="text" text="" type="Paragraph">Content</CanvasText>)).toThrow(/Provider/);
    const { rerender } = render(provider(<CanvasText id="text" text="" type="Paragraph">Content</CanvasText>));
    expect(screen.getByText('Add paragraph text')).toBeVisible();
    rerender(provider(<CanvasText id="text" text="" type="Paragraph">Content</CanvasText>, [], false));
    expect(screen.getByText('Content')).toBeVisible();
    expect(textAppearance({ alignment: 'center', spacing: 'relaxed' })).toContain('text-center');
    expect(rowFields.gap.type).toBe('number'); expect(columnFields.width.type).toBe('number');
});
it('binds portable inline text changes and close callbacks', () => {
    const change = vi.fn(); const close = vi.fn();
    render(<ContentCanvasRenderingProvider value={{ blocks: [], editing: true, timeMs: 0, inline: { id: 'text', change, close } }}><CanvasText id="text" text="Old" type="Heading" headingLevel={2}>Unused</CanvasText></ContentCanvasRenderingProvider>);
    fireEvent.change(screen.getByLabelText('Inline text'), { target: { value: 'New' } });
    expect(change).toHaveBeenCalledWith('text', 'New');
    fireEvent.click(screen.getByText('Close inline')); expect(close).toHaveBeenCalled();
});
it('renders timed callouts at the precise playback interval while retaining editable text', () => {
    const callout = <TimedCallout id="callout" text="Notice" showAfterSeconds={1} hideAfterSeconds={2} editing={false} selectedId="" variant="info" />;
    const { container, rerender } = render(provider(callout, [], false, 999));
    expect(container.querySelector('aside')).toHaveAttribute('hidden');
    rerender(provider(callout, [], false, 1000)); expect(container.querySelector('aside')).not.toHaveAttribute('hidden');
    rerender(provider(callout, [], false, 2000)); expect(container.querySelector('aside')).toHaveAttribute('hidden');
    rerender(provider(<TimedCallout id="callout" text="" showAfterSeconds={1} hideAfterSeconds={2} editing selectedId="callout" />, [], true, 0));
    expect(container.querySelector('aside')).toHaveAttribute('data-selected', 'true');
    expect(screen.getByText('Add callout text')).toBeVisible();
});
it('composes native Bootstrap surfaces, forwarded refs and empty-container insertion', () => {
    const block = createBootstrapBlock('Group', 'group'); const onAdd = vi.fn(); const drag = vi.fn(); const ref = createRef<HTMLElement>();
    const { rerender } = render(<ContentCanvasRenderingProvider value={{ blocks: [block], editing: true, timeMs: 0, onAdd }}><BootstrapSurface block={block} canvasDragRef={drag} ref={ref} /></ContentCanvasRenderingProvider>);
    expect(ref.current).not.toBeNull(); expect(drag).toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Add content to Group' })); expect(onAdd).toHaveBeenCalledWith('group');
    const callback = vi.fn();
    rerender(provider(<BootstrapSurface block={block} ref={callback}>Body</BootstrapSurface>, [block], false));
    expect(callback).toHaveBeenCalled(); expect(screen.getByText('Body')).toBeVisible();
});
it('binds Bootstrap inline edits and empty text hints', () => {
    const block = createBootstrapBlock('Text', 'text');
    if (block.type !== 'Text') throw new Error('Missing Text fixture');
    block.props.text = 'Old';
    const change = vi.fn(); const close = vi.fn();
    const { rerender } = render(<ContentCanvasRenderingProvider value={{ blocks: [block], editing: true, timeMs: 0, inline: { id: 'text', change, close } }}><BootstrapSurface block={block} /></ContentCanvasRenderingProvider>);
    fireEvent.change(screen.getByLabelText('Bootstrap text'), { target: { value: 'New' } }); expect(change).toHaveBeenCalledWith('text', 'New');
    fireEvent.click(screen.getByText('Close bootstrap')); expect(close).toHaveBeenCalled();
    const empty = { ...block, props: { ...block.props, text: '' } };
    rerender(<ContentCanvasRenderingProvider value={{ blocks: [empty], editing: true, timeMs: 0, inline: { id: 'other', change, close } }}><BootstrapSurface block={empty} /></ContentCanvasRenderingProvider>);
    expect(screen.getByText('Add text')).toBeVisible();
});
it('adapts Puck slots and column controls while omitting unknown blocks', () => {
    const group = createBootstrapBlock('Group', 'group'); const onAdd = vi.fn(); const renderColumnTools = vi.fn(() => <span>Column tools</span>);
    const { rerender } = render(<ContentCanvasRenderingProvider value={{ blocks: [group], editing: true, timeMs: 0, selectedId: 'group', onAdd }}><BootstrapCanvasBlock id="group" puck={puck} childBlocks={slot} /></ContentCanvasRenderingProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Add content to Group' })); expect(onAdd).toHaveBeenCalledWith('group');
    rerender(provider(<BootstrapCanvasBlock id="group" puck={puck} />, [group], false));
    rerender(provider(<BootstrapCanvasBlock id="unknown" puck={puck} />, [group]));
    rerender(provider(<BootstrapCanvasBlock id="heading" puck={puck} />, [{ type: 'Heading', props: { id: 'heading', text: 'Title' } }]));
    rerender(<ContentCanvasRenderingProvider value={{ blocks: [], editing: true, timeMs: 0, selectedId: 'col', onAdd, renderColumnTools }}><CanvasColumn id="col" parentId="row" width={6} mobileWidth={12} puck={puck} childBlocks={slot} /></ContentCanvasRenderingProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Add content to Column' })); expect(onAdd).toHaveBeenCalledWith('col'); expect(renderColumnTools).toHaveBeenCalledWith('col');
    rerender(<ContentCanvasRenderingProvider value={{ blocks: [group, { type: 'Heading', props: { id: 'child', parentId: 'col', text: 'Child' } }], editing: false, timeMs: 0 }}><CanvasColumn id="col" parentId="row" width={6} mobileWidth={12} puck={puck} childBlocks={slot} /></ContentCanvasRenderingProvider>);
    expect(screen.queryByRole('button', { name: 'Add content to Column' })).toBeNull();
});
it('renders nested read-only trees and core heading, paragraph and callout extensions', () => {
    const blocks: ContentBlock[] = [
        createBootstrapBlock('Group', 'group'),
        { type: 'Heading', props: { id: 'heading', parentId: 'group', text: 'Heading', level: 3 } },
        { type: 'Paragraph', props: { id: 'paragraph', parentId: 'group', text: 'Paragraph' } },
        { type: 'Callout', props: { id: 'callout', parentId: 'group', text: 'Timed', showAfterSeconds: 0, hideAfterSeconds: 2 } },
    ];
    render(provider(<ReadOnlyContentBlock block={blocks[0]} />, blocks, false, 1000));
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Heading'); expect(screen.getByText('Paragraph')).toBeVisible(); expect(screen.getByText('Timed')).toBeVisible();
});

it.each<Extract<ContentBlock, { type: 'Heading' | 'Paragraph' }>>([
    { type: 'Heading', props: { id: 'heading', text: 'Heading' } },
    { type: 'Paragraph', props: { id: 'paragraph', text: 'Paragraph' } },
])('uses the shared inline lifecycle for a $type canvas block', block => {
    const change = vi.fn(); const close = vi.fn();
    const { rerender } = render(<ContentCanvasRenderingProvider value={{ blocks: [block], editing: true, timeMs: 0, inline: { id: block.props.id, change, close } }}><ReadOnlyContentBlock block={block} /></ContentCanvasRenderingProvider>);
    fireEvent.change(screen.getByLabelText('Inline text'), { target: { value: 'Edited' } });
    expect(change).toHaveBeenCalledWith(block.props.id, 'Edited');
    fireEvent.click(screen.getByText('Close inline')); expect(close).toHaveBeenCalledOnce();
    rerender(provider(<ReadOnlyContentBlock block={block} />, [block], false));
    expect(screen.queryByLabelText('Inline text')).toBeNull();
    expect(screen.getByText(block.props.text)).toBeVisible();
});

it('keeps authored callouts visible and selected while preserving playback timing', () => {
    const block: ContentBlock = { type: 'Callout', props: { id: 'callout', text: 'Later', showAfterSeconds: 5, hideAfterSeconds: 8 } };
    const { container, rerender } = render(<ContentCanvasRenderingProvider value={{ blocks: [block], editing: true, timeMs: 0, selectedId: 'callout' }}><ReadOnlyContentBlock block={block} /></ContentCanvasRenderingProvider>);
    expect(container.querySelector('aside')).not.toHaveAttribute('hidden');
    expect(container.querySelector('aside')).toHaveAttribute('data-selected', 'true');
    rerender(provider(<ReadOnlyContentBlock block={block} />, [block], false, 0));
    expect(container.querySelector('aside')).toHaveAttribute('hidden');
});
