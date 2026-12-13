import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { BootstrapBlockRenderer } from "../../../../src/blocks/bootstrap/BootstrapBlockRenderer";
import type { BootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";
import { ContentInteractionProvider } from "../../../../src/runtime/ContentInteractionProvider";
beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
afterEach(async () => {
    cleanup();
    // Bootstrap's transition-end fallback must finish before jsdom is torn down.
    await act(() => vi.runOnlyPendingTimersAsync());
    vi.useRealTimers();
});
function Tree({ blocks, selectedId }: Readonly<{ blocks: readonly BootstrapBlock[]; selectedId?: string }>) {
    const children = (parentId?: string): ReactNode => blocks.filter(block => block.props.parentId === parentId).map(block =>
        <BootstrapBlockRenderer key={block.props.id} block={block}>{blocks.some(child => child.props.parentId === block.props.id) ? children(block.props.id) : undefined}</BootstrapBlockRenderer>);
    return <ContentInteractionProvider authoring blocks={blocks} {...(selectedId === undefined ? {} : {selectedId})}>{children()}</ContentInteractionProvider>;
}
it('shows one native tab and reveals a selected descendant without changing the document', async () => {
    const blocks: BootstrapBlock[] = [
        { type: 'TabContainer', props: { id: 'tabs', defaultActiveKey: 'one' } },
        { type: 'Nav', props: { id: 'nav', parentId: 'tabs', variant: 'tabs' } },
        { type: 'NavLink', props: { id: 'link-one', parentId: 'nav', eventKey: 'one', text: 'First' } },
        { type: 'NavLink', props: { id: 'link-two', parentId: 'nav', eventKey: 'two', text: 'Second' } },
        { type: 'TabContent', props: { id: 'content', parentId: 'tabs' } },
        { type: 'TabPane', props: { id: 'one', parentId: 'content', eventKey: 'one' } },
        { type: 'Text', props: {element: "p", format: "plain",  id: 'one-text', parentId: 'one', text: 'First content' } },
        { type: 'TabPane', props: { id: 'two', parentId: 'content', eventKey: 'two' } },
        { type: 'Text', props: {element: "p", format: "plain",  id: 'two-text', parentId: 'two', text: 'Second content' } },
    ];
    const before = JSON.stringify(blocks);
    const view = render(<Tree blocks={blocks} />);
    expect(view.container.querySelectorAll('.tab-pane.active')).toHaveLength(1);
    fireEvent.click(screen.getByRole('tab', { name: 'Second' }));
    await waitFor(() => expect(view.container.querySelector('.tab-pane.active')).toHaveTextContent('Second content'));
    view.rerender(<Tree blocks={blocks} selectedId="one-text" />);
    await waitFor(() => expect(view.container.querySelector('.tab-pane.active')).toHaveTextContent('First content'));
    expect(view.container.querySelectorAll('.tab-pane.active')).toHaveLength(1);
    expect(JSON.stringify(blocks)).toBe(before);
});
it('keeps accordion bodies collapsed and reveals only the selected item', async () => {
    const blocks: BootstrapBlock[] = [
        { type: 'Accordion', props: { id: 'accordion', defaultActiveKey: 'one' } },
        { type: 'AccordionItem', props: { id: 'one', parentId: 'accordion', eventKey: 'one', title: 'First section' } },
        { type: 'Text', props: {element: "p", format: "plain",  id: 'first-text', parentId: 'one', text: 'First content' } },
        { type: 'AccordionItem', props: { id: 'two', parentId: 'accordion', eventKey: 'two', title: 'Second section' } },
        { type: 'Text', props: {element: "p", format: "plain",  id: 'second-text', parentId: 'two', text: 'Second content' } },
    ];
    const view = render(<Tree blocks={blocks} />);
    expect(screen.getByRole('button', { name: 'Second section' })).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(screen.getByRole('button', { name: 'Second section' }));
    expect(screen.getByRole('button', { name: 'Second section' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'First section' })).toHaveAttribute('aria-expanded', 'false');
    view.rerender(<Tree blocks={blocks} selectedId="first-text" />);
    await waitFor(() => expect(screen.getByRole('button', { name: 'First section' })).toHaveAttribute('aria-expanded', 'true'));
    expect(screen.getByRole('button', { name: 'Second section' })).toHaveAttribute('aria-expanded', 'false');
});

it('preserves other open accordion items when alwaysOpen is enabled', () => {
    const blocks: BootstrapBlock[] = [
        { type: 'Accordion', props: { id: 'accordion', defaultActiveKey: 'one', alwaysOpen: true } },
        { type: 'AccordionItem', props: { id: 'one', parentId: 'accordion', eventKey: 'one', title: 'First section' } },
        { type: 'AccordionItem', props: { id: 'two', parentId: 'accordion', eventKey: 'two', title: 'Second section' } },
    ];
    render(<Tree blocks={blocks} />);
    fireEvent.click(screen.getByRole('button', { name: 'Second section' }));
    expect(screen.getByRole('button', { name: 'First section' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Second section' })).toHaveAttribute('aria-expanded', 'true');
});
