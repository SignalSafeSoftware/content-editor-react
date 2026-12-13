import { createBootstrapBlock } from '@signalsafe/content-editor-react/bootstrapRegistry';
import { useContentRuntime } from '@signalsafe/content-editor-react/ContentRuntime';
import { InteractiveBootstrapBlock } from '@signalsafe/content-editor-react/InteractiveBootstrapBlocks';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ContentInteractionProvider } from "../../../../src/runtime/ContentInteractionProvider";

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
});

it('keeps captioned raw carousel drafts usable without media queries, autoplay or navigation controls', () => {
    vi.stubGlobal('matchMedia', undefined);
    render(
        <ContentInteractionProvider>
            <InteractiveBootstrapBlock
                block={{
                    type: 'Carousel',
                    props: { id: 'carousel', controls: false, indicators: false },
                }}
                shared={{}}
            >
                <InteractiveBootstrapBlock
                    block={{
                        type: 'CarouselItem',
                        props: {
                            id: 'item',
                            parentId: 'carousel',
                            eventKey: 'one',
                            title: 'One',
                            caption: 'Saved caption',
                        },
                    }}
                    shared={{}}
                >
                    Slide content
                </InteractiveBootstrapBlock>
            </InteractiveBootstrapBlock>
        </ContentInteractionProvider>,
    );
    expect(screen.getByText('Saved caption')).toBeVisible();
    expect(screen.getByRole('group', { name: 'Carousel navigation' })).toBeEmptyDOMElement();
    expect(screen.queryByRole('button', { name: 'Pause slideshow' })).not.toBeInTheDocument();
});

it('deduplicates identical unfinished tab keys and retains the empty-key draft when selected', async () => {
    render(
        <ContentInteractionProvider authoring>
            <InteractiveBootstrapBlock block={createBootstrapBlock('Tabs', 'tabs')} shared={{}}>
                {['First draft', 'Second draft'].map((title, index) => (
                    <InteractiveBootstrapBlock
                        key={title}
                        block={{
                            type: 'Tab',
                            props: { id: `tab-${index}`, parentId: 'tabs', eventKey: '', title },
                        }}
                        shared={{}}
                    >
                        {title} panel
                    </InteractiveBootstrapBlock>
                ))}
            </InteractiveBootstrapBlock>
        </ContentInteractionProvider>,
    );
    await waitFor(() => expect(screen.getAllByRole('tab')).toHaveLength(1));
    fireEvent.click(screen.getByRole('tab', { name: 'First draft' }));
    expect(screen.getByRole('tab', { name: 'First draft' })).toHaveAttribute(
        'aria-selected',
        'true',
    );
    expect(screen.getByText('Second draft panel')).toBeVisible();
});

it('preserves fallback grouping, outlined links and reveal state through the public renderer', () => {
    const link = createBootstrapBlock('Button', 'link');
    Object.assign(link.props, {
        text: 'External reference',
        action: 'link',
        href: 'https://example.test/reference',
        newWindow: true,
        outline: true,
    });
    const toggle = createBootstrapBlock('Button', 'toggle');
    Object.assign(toggle.props, { text: 'Show details', action: 'toggle', targetId: 'details' });
    render(
        <ContentInteractionProvider>
            <InteractiveBootstrapBlock
                block={{ type: 'Group', props: { id: 'group' } }}
                shared={{}}
            >
                Group content
            </InteractiveBootstrapBlock>
            <InteractiveBootstrapBlock
                block={{ type: 'ButtonGroup', props: { id: 'buttons' } }}
                shared={{}}
            />
            <InteractiveBootstrapBlock block={link} shared={{}} />
            <InteractiveBootstrapBlock
                block={{
                    type: 'Button',
                    props: { id: 'missing-link', text: 'Unfinished link', action: 'link' },
                }}
                shared={{}}
            />
            <InteractiveBootstrapBlock block={toggle} shared={{}} />
            <InteractiveBootstrapBlock
                block={{ type: 'Reveal', props: { id: 'details' } }}
                shared={{}}
            >
                Hidden details
            </InteractiveBootstrapBlock>
        </ContentInteractionProvider>,
    );
    expect(screen.getByText('Group content').tagName).toBe('DIV');
    const anchor = screen.getByText('External reference');
    expect(anchor).toHaveAttribute('href', 'https://example.test/reference');
    expect(anchor).toHaveAttribute('target', '_blank');
    expect(anchor).toHaveAttribute('rel', 'noopener noreferrer');
    expect(anchor).toHaveClass('btn-outline-primary');
    expect(screen.getByRole('button', { name: 'Unfinished link' })).not.toHaveAttribute('href');
    const button = screen.getByRole('button', { name: 'Show details' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('Hidden details')).not.toBeVisible();
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Hidden details')).toBeVisible();
});

it('opens a start-placed tooltip and a title-free popover with an accessible fallback trigger', async () => {
    const tooltip = createBootstrapBlock('Tooltip', 'tooltip');
    tooltip.props.placement = 'start';
    tooltip.props.text = 'Start placement explanation';
    const view = render(
        <ContentInteractionProvider>
            <InteractiveBootstrapBlock block={tooltip} shared={{}} />
        </ContentInteractionProvider>,
    );
    fireEvent.focus(screen.getByRole('button', { name: 'More information' }));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Start placement explanation');
    view.unmount();
    render(
        <ContentInteractionProvider>
            <InteractiveBootstrapBlock
                block={{
                    type: 'Popover',
                    props: { id: 'popover', text: 'Title-free details', title: '' },
                }}
                shared={{}}
            />
        </ContentInteractionProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'More information' }));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Title-free details');
});

function ToastState() {
    const runtime = useContentRuntime();
    return (
        <output aria-label="Toast state">
            {runtime.state.toast?.open === false ? 'closed' : 'open'}
        </output>
    );
}

function MissingCarouselSelection() {
    const runtime = useContentRuntime();
    return (
        <button
            onClick={() =>
                runtime.execute({
                    action: 'select-tab',
                    targetId: 'carousel',
                    targetKey: 'removed-item',
                })
            }
        >
            Restore missing saved item
        </button>
    );
}

it('falls back from a removed requested carousel item and keeps controls and captured timers bounded', () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    const parent = createBootstrapBlock('Carousel', 'carousel');
    parent.props.interval = 1000;
    const view = render(
        <ContentInteractionProvider playbackActive>
            <MissingCarouselSelection />
            <InteractiveBootstrapBlock block={parent} shared={{}}>
                {['first', 'second'].map((key) => (
                    <InteractiveBootstrapBlock
                        key={key}
                        block={{
                            type: 'CarouselItem',
                            props: { id: key, parentId: 'carousel', eventKey: key, title: key },
                        }}
                        shared={{}}
                    >
                        {key} panel
                    </InteractiveBootstrapBlock>
                ))}
            </InteractiveBootstrapBlock>
        </ContentInteractionProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Restore missing saved item' }));
    expect(screen.getByText('first panel').closest('.carousel-item')).toHaveClass('active');
    fireEvent.click(screen.getByRole('button', { name: 'Previous slide' }));
    expect(screen.getByText('second panel').closest('.carousel-item')).toHaveClass('active');
    fireEvent.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(screen.getByText('first panel').closest('.carousel-item')).toHaveClass('active');
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByText('second panel').closest('.carousel-item')).toHaveClass('active');
    view.unmount();
    expect(vi.getTimerCount()).toBe(0);
});

it('autohides a learner toast only while playback is active', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const toast = createBootstrapBlock('Toast', 'toast');
    Object.assign(toast.props, {
        title: 'Timed notice',
        defaultOpen: true,
        autohide: true,
        delay: 1000,
    });
    const view = render(
        <ContentInteractionProvider playbackActive={false}>
            <InteractiveBootstrapBlock block={toast} shared={{}}>
                Notice content
            </InteractiveBootstrapBlock>
            <ToastState />
        </ContentInteractionProvider>,
    );
    act(() => vi.advanceTimersByTime(1500));
    expect(screen.getByRole('status', { name: 'Toast state' })).toHaveTextContent('open');
    view.rerender(
        <ContentInteractionProvider playbackActive>
            <InteractiveBootstrapBlock block={toast} shared={{}}>
                Notice content
            </InteractiveBootstrapBlock>
            <ToastState />
        </ContentInteractionProvider>,
    );
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByRole('status', { name: 'Toast state' })).toHaveTextContent('closed');
});

it('keeps learner dropdown toggling and resize positioning attached to its real canvas ancestors', async () => {
    const notify: (() => void)[] = [];
    const observe = vi.fn(),
        disconnect = vi.fn();
    class Observer implements ResizeObserver {
        constructor(callback: ResizeObserverCallback) {
            notify.push(() => callback([], this));
        }
        observe = observe;
        unobserve = vi.fn();
        disconnect = disconnect;
    }
    vi.stubGlobal('ResizeObserver', Observer);
    const dropdown = createBootstrapBlock('Dropdown', 'dropdown');
    dropdown.props.text = 'Choices';
    const view = render(
        <div className="editor-canvas-scroll">
            <div className="content-authoring-canvas">
                <ContentInteractionProvider>
                    <InteractiveBootstrapBlock block={dropdown} shared={{}}>
                        <span>Menu content</span>
                    </InteractiveBootstrapBlock>
                </ContentInteractionProvider>
            </div>
        </div>,
    );
    const toggle = screen.getByRole('button', { name: 'Choices' });
    fireEvent.pointerDown(toggle);
    fireEvent.click(toggle);
    await waitFor(() => expect(view.container.querySelector('.dropdown-menu')).toHaveClass('show'));
    await waitFor(() => expect(notify.length).toBeGreaterThan(0));
    await act(async () => {
        notify.forEach((callback) => callback());
    });
    expect(observe).toHaveBeenCalledWith(view.container.querySelector('.content-authoring-canvas'));
    expect(observe).toHaveBeenCalledWith(view.container.querySelector('.editor-canvas-scroll'));
    fireEvent.click(toggle);
    await waitFor(() =>
        expect(view.container.querySelector('.dropdown-menu')).not.toHaveClass('show'),
    );
    view.unmount();
    expect(disconnect).toHaveBeenCalled();
});
it('opens authored dropdown guides with Enter without leaking pointer selection', async () => {
    const dropdown = createBootstrapBlock('Dropdown', 'guide');
    dropdown.props.text = 'Guide';
    const pointer = vi.fn();
    const view = render(
        <div onPointerDown={pointer}>
            <ContentInteractionProvider authoring>
                <InteractiveBootstrapBlock block={dropdown} shared={{}}>
                    <span>Guide content</span>
                </InteractiveBootstrapBlock>
            </ContentInteractionProvider>
        </div>,
    );
    const toggle = screen.getByRole('button', { name: 'Guide' });
    fireEvent.pointerDown(toggle);
    expect(pointer).not.toHaveBeenCalled();
    fireEvent.keyDown(toggle, { key: 'Enter' });
    await waitFor(() => expect(view.container.querySelector('.dropdown-menu')).toHaveClass('show'));
});

it('preserves authored native select options and their disabled state', () => {
    const select = createBootstrapBlock('FormSelect', 'workflow-select');
    select.props.ariaLabel = 'Workflow status';
    select.props.defaultValue = 'ready';
    select.props.options = [
        { value: 'ready', label: 'Ready' },
        { value: 'locked', label: 'Locked', disabled: true },
    ];
    render(
        <ContentInteractionProvider>
            <InteractiveBootstrapBlock block={select} shared={{}} />
        </ContentInteractionProvider>,
    );
    expect(screen.getByRole('combobox', { name: 'Workflow status' })).toHaveValue('ready');
    expect(screen.getByRole('option', { name: 'Ready' })).toBeEnabled();
    expect(screen.getByRole('option', { name: 'Locked' })).toBeDisabled();
});

it('keeps button-style checks associated with a styled label and a native check input', () => {
    const check = createBootstrapBlock('PracticeCheck', 'button-check');
    check.props.label = 'Accept choice';
    check.props.cssClasses = 'btn-check btn btn-primary';
    render(
        <ContentInteractionProvider>
            <InteractiveBootstrapBlock block={check} shared={{}} />
        </ContentInteractionProvider>,
    );
    const input = screen.getByRole('checkbox', { name: 'Accept choice' });
    const label = screen.getByText('Accept choice');
    expect(input).toHaveClass('btn-check');
    expect(label).toHaveAttribute('for', input.id);
    expect(label).toHaveClass('btn', 'btn-primary');
    expect(label).not.toHaveClass('btn-check');
    fireEvent.click(label);
    expect(input).toBeChecked();
});

it.each([undefined, 'first'])(
    'reveals selected accordion children without closing other open items: %s',
    async (defaultActiveKey) => {
        const first = {
            type: 'AccordionItem',
            props: {
                id: 'first-item',
                parentId: 'accordion',
                eventKey: 'first',
                title: 'First section',
            },
        } as const;
        const second = {
            type: 'AccordionItem',
            props: {
                id: 'second-item',
                parentId: 'accordion',
                eventKey: 'second',
                title: 'Second section',
            },
        } as const;
        const surface = (selectedId: string, alwaysOpen = true) => {
            const accordion = {
                type: 'Accordion',
                props: {
                    id: 'accordion',
                    alwaysOpen,
                    ...(defaultActiveKey === undefined ? {} : { defaultActiveKey }),
                },
            } as const;
            return (
                <ContentInteractionProvider
                    authoring
                    blocks={[accordion, first, second]}
                    selectedId={selectedId}
                >
                    <InteractiveBootstrapBlock block={accordion} shared={{}}>
                        <InteractiveBootstrapBlock block={first} shared={{}}>
                            First content
                        </InteractiveBootstrapBlock>
                        <InteractiveBootstrapBlock block={second} shared={{}}>
                            Second content
                        </InteractiveBootstrapBlock>
                    </InteractiveBootstrapBlock>
                </ContentInteractionProvider>
            );
        };
        const view = render(surface('first-item'));
        await waitFor(() =>
            expect(screen.getByRole('button', { name: 'First section' })).toHaveAttribute(
                'aria-expanded',
                'true',
            ),
        );
        view.rerender(surface('second-item'));
        await waitFor(() =>
            expect(screen.getByRole('button', { name: 'Second section' })).toHaveAttribute(
                'aria-expanded',
                'true',
            ),
        );
        expect(screen.getByRole('button', { name: 'First section' })).toHaveAttribute(
            'aria-expanded',
            'true',
        );
        view.rerender(surface('second-item', false));
        await waitFor(() =>
            expect(screen.getByRole('button', { name: 'First section' })).toHaveAttribute(
                'aria-expanded',
                'false',
            ),
        );
        expect(screen.getByRole('button', { name: 'Second section' })).toHaveAttribute(
            'aria-expanded',
            'true',
        );
        view.rerender(surface('first-item'));
        await waitFor(() =>
            expect(screen.getByRole('button', { name: 'First section' })).toHaveAttribute(
                'aria-expanded',
                'true',
            ),
        );
        expect(screen.getByRole('button', { name: 'Second section' })).toHaveAttribute(
            'aria-expanded',
            'true',
        );
    },
);
