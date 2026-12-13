import { createBootstrapBlock } from '@signalsafe/content-editor-react/bootstrapRegistry';
import {
    InteractiveBootstrapBlock,
    type InteractiveBlock,
} from '@signalsafe/content-editor-react/InteractiveBootstrapBlocks';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ContentInteractionProvider } from "../../../../src/runtime/ContentInteractionProvider";
afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});
it('renders authoring hints and overlays inline without learner-only dialogs', async () => {
    const blocks: InteractiveBlock[] = [
        { type: 'Tooltip', props: { id: 'tooltip', text: 'Tooltip explanation' } },
        {
            type: 'Popover',
            props: { id: 'popover', text: 'Popover explanation', title: 'Popover title' },
        },
        { type: 'Modal', props: { id: 'modal', title: 'Modal authoring' } },
        { type: 'Offcanvas', props: { id: 'offcanvas', title: 'Offcanvas authoring' } },
        { type: 'Dropdown', props: { id: 'dropdown', text: 'Dropdown authoring' } },
        { type: 'Toast', props: { id: 'toast', title: 'Toast authoring' } },
    ];
    await act(async () => { render(
        <ContentInteractionProvider authoring>
            {blocks.map((block) => (
                <InteractiveBootstrapBlock key={block.props.id} block={block} shared={{}}>
                    <p>{block.props.id} child</p>
                </InteractiveBootstrapBlock>
            ))}
        </ContentInteractionProvider>,
    ); });
    expect(screen.getByText('Tooltip explanation')).toBeVisible();
    expect(screen.getByText('Popover explanation')).toBeVisible();
    for (const title of ['Modal authoring', 'Offcanvas authoring'])
        expect(screen.getByRole('heading', { name: title })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Dropdown authoring' })).toBeVisible();
    expect(screen.getByText('Toast authoring')).toBeVisible();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
it('retains optional raw media sources, native textarea controls and authoring link restrictions', () => {
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    const blocks: InteractiveBlock[] = [
        { type: 'Video', props: { id: 'video' } },
        { type: 'Audio', props: { id: 'audio' } },
        { type: 'Embed', props: { id: 'embed', title: 'Empty embed' } },
        {
            type: 'PracticeInput',
            props: { id: 'input', label: 'Write response', type: 'textarea' },
        },
        { type: 'BreadcrumbItem', props: { id: 'breadcrumb', text: 'Current location' } },
        { type: 'Button', props: { id: 'button', text: 'Reveal details', targetId: 'details' } },
    ];
    const view = render(
        <ContentInteractionProvider authoring>
            {blocks.map((block) => (
                <InteractiveBootstrapBlock key={block.props.id} block={block} shared={{}} />
            ))}
        </ContentInteractionProvider>,
    );
    expect(screen.getByRole('textbox', { name: 'Write response' }).tagName).toBe('TEXTAREA');
    expect(view.container.querySelector('video')).not.toHaveAttribute('src');
    expect(view.container.querySelector('audio')).not.toHaveAttribute('src');
    expect(screen.getByTitle('Empty embed')).not.toHaveAttribute('src');
    expect(screen.getByRole('button', { name: 'Reveal details' })).not.toHaveAttribute(
        'aria-expanded',
    );
    expect(screen.getByText('Current location')).toHaveAttribute('href', '#');
});
it('selects an explicitly requested compound tab and renders title-free authoring items safely', async () => {
    const tabs = createBootstrapBlock('Tabs', 'tabs');
    tabs.props.defaultActiveKey = 'second';
    render(
        <ContentInteractionProvider authoring>
            <InteractiveBootstrapBlock block={tabs} shared={{}}>
                <InteractiveBootstrapBlock
                    block={{
                        type: 'Tab',
                        props: { id: 'first', parentId: 'tabs', eventKey: 'first' },
                    }}
                    shared={{}}
                >
                    First panel
                </InteractiveBootstrapBlock>
                <InteractiveBootstrapBlock
                    block={{
                        type: 'Tab',
                        props: {
                            id: 'second',
                            parentId: 'tabs',
                            eventKey: 'second',
                            title: 'Second',
                        },
                    }}
                    shared={{}}
                >
                    Second panel
                </InteractiveBootstrapBlock>
            </InteractiveBootstrapBlock>
        </ContentInteractionProvider>,
    );
    await waitFor(() =>
        expect(screen.getByRole('tab', { name: 'Second' })).toHaveAttribute(
            'aria-selected',
            'true',
        ),
    );
    expect(screen.getByText('First panel')).not.toBeVisible();
    expect(screen.getByText('Second panel')).toBeVisible();
});
it('keeps a learner fullscreen dialog and offcanvas usable without host class names', async () => {
    const modal = createBootstrapBlock('Modal', 'modal');
    modal.props.defaultOpen = true;
    modal.props.size = 'fullscreen';
    modal.props.title = 'Fullscreen details';
    const offcanvas = createBootstrapBlock('Offcanvas', 'offcanvas');
    offcanvas.props.defaultOpen = true;
    offcanvas.props.title = 'Side details';
    const view = render(
        <ContentInteractionProvider>
            <InteractiveBootstrapBlock block={modal} shared={{}}>
                Modal content
            </InteractiveBootstrapBlock>
        </ContentInteractionProvider>,
    );
    expect(await screen.findByRole('dialog', { name: 'Fullscreen details' })).toHaveClass('modal');
    expect(screen.getByText('Modal content').closest('.modal-content')?.parentElement).toHaveClass(
        'modal-fullscreen',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    view.rerender(
        <ContentInteractionProvider resetKey="offcanvas">
            <InteractiveBootstrapBlock block={offcanvas} shared={{}}>
                Offcanvas content
            </InteractiveBootstrapBlock>
        </ContentInteractionProvider>,
    );
    expect(await screen.findByRole('dialog', { name: 'Side details' })).toBeVisible();
    expect(screen.getByText('Offcanvas content')).toHaveClass('lesson-slide');
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
});
it.each([{}, { nav: true }, { split: true }])('uses native dropdown state for authoring selection and toggle-close: %j', async (variant) => {
    const block = { ...createBootstrapBlock('Dropdown', 'menu'), props: { ...createBootstrapBlock('Dropdown', 'menu').props, ...variant, text: 'Options' } };
    const item = createBootstrapBlock('DropdownItem', 'item', 'menu');
    const blocks = [block, item];
    const puckSelect = vi.fn();
    const surface = (selectedId?: string) => <ContentInteractionProvider authoring blocks={[...blocks]} {...(selectedId === undefined ? {} : {selectedId})}>
        <InteractiveBootstrapBlock block={block} shared={{ onClick: puckSelect }}><InteractiveBootstrapBlock block={item} shared={{}} /></InteractiveBootstrapBlock>
    </ContentInteractionProvider>;
    const view = render(surface());
    const toggle = view.container.querySelector('.dropdown-toggle');
    if (!(toggle instanceof HTMLElement)) throw new Error('Missing dropdown toggle');
    // Puck selects through a native listener, before React's delegated bubble handler.
    toggle.parentElement?.addEventListener('click', puckSelect);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(puckSelect).not.toHaveBeenCalled();
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    view.rerender(surface('item'));
    await waitFor(() => expect(toggle).toHaveAttribute('aria-expanded', 'true'));
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    view.rerender(surface('item'));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    view.rerender(surface('elsewhere'));
    view.rerender(surface('item'));
    await waitFor(() => expect(toggle).toHaveAttribute('aria-expanded', 'true'));
    view.rerender(surface('elsewhere'));
    await waitFor(() => expect(toggle).toHaveAttribute('aria-expanded', 'false'));
});
