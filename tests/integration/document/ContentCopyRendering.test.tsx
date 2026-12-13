import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { createBootstrapFamily } from "../../../src/blocks/bootstrap/bootstrapFamilies";
import type { BootstrapBlockType } from "../../../src/blocks/bootstrap/bootstrapRegistry";
import { IMAGE_DEFAULT_PROPS } from "../../../src/blocks/bootstrap/ContentImage";
import { copyContentFamily } from "../../../src/document/commands/contentCopy";
import type { ContentBlock } from "../../../src/document/contentModel";
import { layoutParent } from "../../../src/document/tree/layout";
import { ContentCanvasRenderingProvider, ReadOnlyContentBlock } from "../../../src/editor/canvas/ContentCanvasRendering";
import { ContentInteractionProvider } from "../../../src/runtime/ContentInteractionProvider";
function family(type: BootstrapBlockType) {
    return createBootstrapFamily(type, undefined, (id, parentId) => ({ type: 'Image', props: { ...IMAGE_DEFAULT_PROPS, id, parentId } })).additions;
}
function copiedChild(source: ContentBlock[], type: ContentBlock['type']) {
    const child = source.find(block => block.type === type);
    if (!child) throw new Error('Missing source child');
    const before = structuredClone(source);
    const result = copyContentFamily(source, [], child.props.id, { maxBlocks: 100 });
    if (!result) throw new Error('Copy unexpectedly rejected');
    expect(source).toEqual(before);
    return result;
}
function show(blocks: ContentBlock[]) {
    return render(<ContentInteractionProvider blocks={blocks}><ContentCanvasRenderingProvider value={{ blocks, timeMs: 0, editing: false }}>{blocks.filter(block => !layoutParent(block)).map(block => <ReadOnlyContentBlock key={block.props.id} block={block} />)}</ContentCanvasRenderingProvider></ContentInteractionProvider>);
}
function finishTransition(node: Element | null) {
    if (!node) throw new Error('Missing copied transition element');
    fireEvent.transitionEnd(node);
}
it('copies TabPane with a functioning selected TabContainer and matching navigation without modifying the source', () => {
    const copied = copiedChild(family('TabContainer'), 'TabPane');
    const { container } = show(copied);
    expect(screen.getByRole('tab')).toHaveAttribute('aria-selected', 'true');
    expect(container.querySelector('.tab-pane')).toHaveClass('active');
    expect(screen.getByRole('tabpanel')).not.toHaveAttribute('hidden');
});
it('copies Tab with a selected and visible tab body', () => {
    const copied = copiedChild(family('Tabs'), 'Tab');
    show(copied);
    expect(screen.getByRole('tab')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).not.toHaveAttribute('hidden');
});
it('copies AccordionItem into an initially expanded owner and retains working collapse interaction', () => {
    const copied = copiedChild(family('Accordion'), 'AccordionItem');
    const { container } = show(copied);
    const toggle = screen.getByRole('button');
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    finishTransition(container.querySelector('.accordion-collapse'));
    expect(container.querySelector('.accordion-collapse')).toHaveClass('collapse');
    expect(container.querySelector('.accordion-collapse')).not.toHaveClass('show');
});
it.each(['NavbarCollapse', 'NavbarToggle'] as const)('copies %s with a corresponding functional navbar counterpart', type => {
    const copied = copiedChild(family('Navbar'), type);
    const { container } = show(copied);
    const toggle = screen.getByRole('button', { name: 'Toggle navigation' });
    expect(toggle).toHaveClass('collapsed');
    fireEvent.click(toggle);
    expect(toggle).not.toHaveClass('collapsed');
    finishTransition(container.querySelector('.navbar-collapse'));
    expect(container.querySelector('.navbar-collapse')).toHaveClass('collapse', 'show');
});

it('copies TabContent with working navigation for every copied pane', () => {
    const copied = copiedChild(family('TabContainer'), 'TabContent');
    const { container } = show(copied);
    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(2);
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(tabs[1]);
    expect(tabs[1]).toHaveAttribute('aria-selected', 'true');
    for (const pane of container.querySelectorAll('.tab-pane.fade')) finishTransition(pane);
    expect(container.querySelectorAll('.tab-pane.active')).toHaveLength(1);
    expect(container.querySelectorAll('.tab-pane.active.show')).toHaveLength(1);
});
