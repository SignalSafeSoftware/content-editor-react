import { createElement as h } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { InteractiveBootstrapBlock } from "../../../../src/blocks/bootstrap/InteractiveBootstrapBlocks";
import { ContentInteractionProvider } from "../../../../src/runtime/ContentInteractionProvider";
import { PracticeInputBlock } from "../../../../src/blocks/bootstrap/PracticeInputBlock";
import { createBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";
import { BootstrapCanvasBlock, ContentCanvasRenderingProvider } from "../../../../src/editor/canvas/ContentCanvasRendering";

const node = (type, props = {}, children, shared = {}) => h(InteractiveBootstrapBlock, { block: { type, props: { id: type, ...props } }, shared }, children);
const surface = (child, props = {}) => h(ContentInteractionProvider, props, child);
afterEach(async () => { cleanup(); await act(async () => { await Promise.resolve(); }); vi.restoreAllMocks(); });

it.each([false, true])('reveals disabled tab content only for selected authoring=%s', async authoring => {
    const blocks = [{ type: 'Tabs', props: { id: 'Tabs' } }, { type: 'Tab', props: { id: 'disabled', parentId: 'Tabs', eventKey: 'disabled' } }];
    render(surface(node('Tabs', {}, node('Tab', { id: 'disabled', parentId: 'Tabs', title: 'Disabled tab', eventKey: 'disabled', disabled: true }, 'Restricted content')), { authoring, blocks, selectedId: 'disabled' }));
    await act(async () => { await Promise.resolve(); });
    expect(screen.getByRole('tab', { name: 'Disabled tab' })).toBeDisabled();
    expect(screen.getByText('Restricted content').closest('[hidden]') !== null).toBe(!authoring);
});

it('keeps learner media idle when automatic playback is disabled', () => {
    const play = vi.spyOn(globalThis.HTMLMediaElement.prototype, 'play').mockResolvedValue();
    render(surface(node('Audio', { src: '/audio.mp3', autoPlay: false }), { playbackActive: true }));
    expect(play).not.toHaveBeenCalled();
});

it('updates accordion mode without inventing an authoring selection', async () => {
    const view = render(surface(node('Accordion', { alwaysOpen: false }, node('AccordionItem', { eventKey: 'one', title: 'First' }, 'Body'))));
    view.rerender(surface(node('Accordion', { alwaysOpen: true }, node('AccordionItem', { eventKey: 'one', title: 'First' }, 'Body'))));
    fireEvent.click(screen.getByRole('button', { name: 'First' }));
    expect(screen.getByRole('button', { name: 'First' })).toHaveAttribute('aria-expanded', 'true');
    await act(async () => { await Promise.resolve(); });
});

it('lets the overlay library choose tooltip placement when the optional value is absent', async () => {
    render(surface(node('Tooltip', { text: 'Hint', triggerText: 'Help' })));
    fireEvent.focus(screen.getByRole('button', { name: 'Help' }));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Hint');
});

it('omits optional breadcrumb activity instead of forcing an active item', () => {
    render(surface(node('Breadcrumb', {}, node('BreadcrumbItem', { text: 'Guide', href: '/guide' }))));
    expect(screen.getByRole('link', { name: 'Guide' })).toHaveAttribute('href', '/guide');
    expect(screen.getByText('Guide').closest('li')).not.toHaveClass('active');
});

it('uses default learner overlay, dropdown and toast options without authored overrides', async () => {
    render(surface(h('div', null, node('Modal', { title: 'Default dialog', defaultOpen: undefined }, 'Modal body'), node('Offcanvas', { title: 'Default panel', defaultOpen: true }, 'Panel body'), node('Dropdown', { text: 'Options', defaultOpen: undefined }, node('DropdownItem', { text: 'Choice' })), node('Toast', { title: 'Default toast', defaultOpen: undefined }, 'Toast body')), { playbackActive: true }));
    expect(screen.queryByRole('dialog', { name: 'Default dialog' })).toBeNull();
    expect(await screen.findByText('Panel body')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Options' }));
    expect(await screen.findByText('Choice')).toBeVisible();
    expect(screen.queryByText('Toast body')).toBeNull();
});

it('retains explicitly open learner modal content when optional dialog flags are absent', async () => {
    render(surface(node('Modal', { title: 'Dialog', defaultOpen: true }, 'Dialog body')));
    expect(await screen.findByRole('dialog', { name: 'Dialog' })).toBeInTheDocument();
    expect(screen.getByText('Dialog body')).toBeVisible();
});

it('forwards direct input changes and applies optional size to standalone fields', () => {
    const changed = vi.fn();
    const block = createBootstrapBlock('FormControl', 'field'); block.props.size = 'sm';
    render(h(PracticeInputBlock, { block, shared: { onChange: changed }, controlId: 'field' }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Answer' } });
    expect(changed).toHaveBeenCalledOnce();
    expect(screen.getByRole('textbox')).toHaveClass('form-control-sm');
});

it('marks editable text blocks as introductory narration in the canvas adapter', () => {
    const text = createBootstrapBlock('Text', 'text');
    render(h(ContentCanvasRenderingProvider, { value: { blocks: [text], editing: false, timeMs: 0 } }, h(BootstrapCanvasBlock, { id: 'text', puck: { dragRef: vi.fn() } })));
    expect(globalThis.document.querySelector('[data-block-id="text"]')).toHaveAttribute('data-narration-segment', 'intro');
});


it('renders an unstyled inline dialog and respects an authored hint placement', async () => {
    render(surface(h('div', null, node('Modal', { title: 'Inline dialog', inline: true }, 'Inline body'), node('Tooltip', { text: 'Below hint', triggerText: 'Placed help', placement: 'bottom' }))));
    expect(screen.getByText('Inline body').closest('.modal-static')).toBeInTheDocument();
    fireEvent.focus(screen.getByRole('button', { name: 'Placed help' }));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Below hint');
});
