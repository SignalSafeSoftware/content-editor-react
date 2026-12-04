import { createExternalSnapshot } from './externalSnapshot';
import { ReadableDropdownToggle } from './ReadableDropdownToggle';
import { ReadableDropdownSurface } from './ReadableDropdownSurface';
import { BootstrapProgressBlock } from './BootstrapProgressGroup';
import { PracticeInputBlock } from './PracticeInputBlock';
import {
    createContext,
    createElement,
    useContext,
    useCallback,
    useMemo,
    useEffect,
    useId,
    useRef,
    useState,
    useSyncExternalStore,
    type HTMLAttributes,
    type ReactNode,
} from 'react';
import {
    Accordion,
    Breadcrumb,
    Button,
    ButtonGroup,
    Dropdown,
    Form,
    Modal,
    Nav,
    Offcanvas,
    OverlayTrigger,
    type OverlayTriggerProps,
    Popover,
    Ratio,
    Toast,
    Tooltip,
} from 'react-bootstrap';
import type { BootstrapBlock } from './bootstrapRegistry';
import { safeBootstrapUrl } from './BootstrapInlineText';
import { useContentRuntime } from './ContentRuntime';
import { useCanvasThemeAttributes } from './CanvasTheme';
const DEFAULT_EMBED_WIDTH = 300;
const DEFAULT_EMBED_HEIGHT = 150;

type BlockSurface = HTMLAttributes<HTMLElement> &
    Readonly<{ ref?: (node: HTMLElement | null) => void }>;
export const INTERACTIVE_BLOCK_TYPES = [
    'Group',
    'Ratio',
    'Accordion',
    'AccordionItem',
    'Tabs',
    'Tab',
    'Button',
    'ButtonGroup',
    'Reveal',
    'Tooltip',
    'Popover',
    'Carousel',
    'CarouselItem',
    'Progress',
    'Modal',
    'Offcanvas',
    'Dropdown',
    'DropdownItem',
    'Toast',
    'FormControl',
    'FormSelect',
    'FormRange',
    'PracticeInput',
    'PracticeSelect',
    'PracticeCheck',
    'PracticeRange',
    'Breadcrumb',
    'BreadcrumbItem',
    'Video',
    'Audio',
    'Embed',
] as const;
type InteractiveType = (typeof INTERACTIVE_BLOCK_TYPES)[number];
export type InteractiveBlock = Extract<BootstrapBlock, { type: InteractiveType }>;
export function isInteractiveBlock(block: BootstrapBlock): block is InteractiveBlock {
    const types: readonly BootstrapBlock['type'][] = INTERACTIVE_BLOCK_TYPES;
    return types.includes(block.type);
}
type Item = Readonly<{
    id: string;
    key: string;
    title: string;
    disabled: boolean;
}>;
type Compound = Readonly<{
    selected: string;
    register: (item: Item) => () => void;
}>;
const CompoundContext = createContext<Compound>({
    selected: '',
    register: () => () => undefined,
});
function useItem(id: string, eventKey: string, title: string, disabled = false) {
    const parent = useContext(CompoundContext);
    const register = parent.register;
    useEffect(
        () => register({ id, key: eventKey, title, disabled }),
        [id, eventKey, title, disabled, register],
    );
    return parent;
}
function appendUniqueItem(items: readonly Item[], item: Item): readonly Item[] {
    if (items.some((existing) => existing.key === item.key)) return items;
    return [...items, item];
}
function selectedItemKey(items: readonly Item[], requestedKey: string | undefined): string {
    const requested = items.find((item) => item.key === requestedKey);
    return requested?.key ?? items[0]?.key ?? '';
}
function carouselClassName(fade: boolean | undefined): string {
    if (fade) return 'carousel carousel-inner carousel-fade';
    return 'carousel carousel-inner';
}
function useReducedMotion(): boolean {
    const [reducedMotion, setReducedMotion] = useState(
        () =>
            typeof matchMedia === 'function' &&
            matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
    useEffect(() => {
        if (typeof matchMedia !== 'function') return;
        const query = matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => setReducedMotion(query.matches);
        query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
    }, []);
    return reducedMotion;
}
function CompoundBlock({
    block,
    children,
    shared,
}: Readonly<{
    block: Extract<InteractiveBlock, { type: 'Tabs' | 'Carousel' }>;
    children: ReactNode;
    shared: BlockSurface;
}>) {
    const runtime = useContentRuntime();
    const [registeredItems, setRegisteredItems] = useState<readonly Item[]>([]);
    const items = useMemo(
        () =>
            [...registeredItems].sort(
                (left, right) =>
                    runtime.blockOrder.indexOf(left.id) - runtime.blockOrder.indexOf(right.id),
            ),
        [registeredItems, runtime.blockOrder],
    );
    const [paused, setPaused] = useState(false);
    const [previousRevision, setPreviousRevision] = useState(runtime.revision);
    if (!Object.is(previousRevision, runtime.revision)) {
        setPreviousRevision(runtime.revision);
        setPaused(false);
    }
    const reducedMotion = useReducedMotion();
    const register = useCallback((item: Item) => {
        setRegisteredItems((current) => appendUniqueItem(current, item));
        return () =>
            setRegisteredItems((current) =>
                current.filter((existing) => existing.key !== item.key),
            );
    }, []);
    const availableItems =
        block.type === 'Tabs'
            ? items.filter(
                  (item) =>
                      !item.disabled ||
                      (runtime.authoring && runtime.state[block.props.id]?.selected === item.key),
              )
            : items;
    const requestedKey = runtime.state[block.props.id]?.selected ?? block.props.defaultActiveKey;
    const selected = selectedItemKey(availableItems, requestedKey);
    const compound = useMemo(() => ({ selected, register }), [selected, register]);
    const select = (key: string) => runtime.update(block.props.id, { selected: key });
    const move = (offset: number) => {
        const index = items.findIndex((item) => item.key === selected);
        const next = items[(index + offset + items.length) % items.length];
        // Enabled controls require two items; registration produces a dense array.
        select(next.key);
    };
    useEffect(() => {
        if (
            block.type !== 'Carousel' ||
            runtime.authoring ||
            !runtime.playbackActive ||
            paused ||
            reducedMotion ||
            !block.props.interval ||
            items.length < 2
        )
            return;
        const timer = setInterval(() => {
            const index = items.findIndex((item) => item.key === selected);
            const next = items[(index + 1) % items.length];
            // The timer captures the dense array only after its two-item guard.
            runtime.update(block.props.id, { selected: next.key });
        }, block.props.interval);
        return () => clearInterval(timer);
    }, [block, items, runtime, selected, paused, reducedMotion]);
    return (
        <CompoundContext.Provider value={compound}>
            <div {...shared}>
                {renderTabNavigation({ block, runtime, selected, items, select })}
                <div
                    className={
                        block.type === 'Carousel'
                            ? carouselClassName(block.props.fade)
                            : 'tab-content'
                    }
                >
                    {children}
                </div>
                {renderCarouselNavigation({
                    block,
                    runtime,
                    selected,
                    items,
                    select,
                    paused,
                    move,
                    onTogglePause: () => setPaused((value) => !value),
                })}
            </div>
        </CompoundContext.Provider>
    );
}
function CompoundItem({
    block,
    children,
    shared,
}: Readonly<{
    block: Extract<InteractiveBlock, { type: 'Tab' | 'CarouselItem' }>;
    children: ReactNode;
    shared: BlockSurface;
}>) {
    const parent = useItem(
        block.props.id,
        block.props.eventKey,
        block.props.title ?? '',
        block.type === 'Tab' && block.props.disabled,
    );
    const runtime = useContentRuntime();
    const active = parent.selected === block.props.eventKey;
    const visible = active || (runtime.authoring && block.type === 'CarouselItem');
    const attributes: BlockSurface = {
        ...shared,
        id: `${runtime.scopeId}-${block.props.parentId}-${block.props.eventKey}`,
        hidden: !visible,
        'aria-label': block.props.title,
        className: `${shared.className ?? ''} ${block.type === 'Tab' ? 'tab-pane' : 'carousel-item'} ${visible ? 'active show' : ''}`,
    };
    const content = (
        <>
            {runtime.authoring && block.props.title ? (
                <h3 className="h6" data-content-edit-guide={runtime.authoring || undefined}>
                    {block.props.title}
                </h3>
            ) : null}
            {children}
            {block.type === 'CarouselItem' && block.props.caption ? (
                <p data-content-edit-guide={runtime.authoring || undefined}>
                    {block.props.caption}
                </p>
            ) : null}
        </>
    );
    if (block.type === 'Tab')
        return (
            <div
                {...attributes}
                role="tabpanel"
                tabIndex={0}
                aria-labelledby={`${runtime.scopeId}-${block.props.parentId}-${block.props.eventKey}-tab`}
            >
                {content}
            </div>
        );
    return <fieldset {...attributes}>{content}</fieldset>;
}
// An authored trigger can be wider than the visible canvas. Keep its overlay
// reachable even when tethering to the trigger's off-screen edge is impossible.
const CANVAS_OVERLAY_POSITION: NonNullable<OverlayTriggerProps['popperConfig']> = {
    modifiers: [
        {
            name: 'preventOverflow',
            options: { rootBoundary: 'viewport', altAxis: true, tether: false, padding: 8 },
        },
        {
            name: 'canvasResize',
            enabled: true,
            phase: 'afterWrite',
            fn: () => undefined,
            effect: ({ state, instance }) => {
                const reference = state.elements.reference;
                if (typeof ResizeObserver === 'undefined' || !(reference instanceof Element))
                    return;
                // Canvas presets and responsive containers can reflow a trigger
                // without a browser-window resize or a scroll event.
                const observer = new ResizeObserver(() => {
                    void instance.update();
                });
                for (const element of [
                    reference,
                    reference.closest('.content-authoring-canvas'),
                    reference.closest('.editor-canvas-scroll'),
                ]) {
                    if (element) observer.observe(element);
                }
                return () => observer.disconnect();
            },
        },
    ],
};
function useOverlayPalette(enabled: boolean) {
    const attributes = useCanvasThemeAttributes();
    const theme = attributes['data-canvas-theme'];
    const colorScheme = attributes['data-editor-color-scheme'];
    const colorMode = attributes['data-bs-theme'];
    const scoped = enabled && Boolean(theme);
    const [portal] = useState(() => createExternalSnapshot<HTMLDivElement | null>(null));
    const container = useSyncExternalStore(
        portal.subscribe,
        portal.getSnapshot,
        portal.getSnapshot,
    );
    useEffect(() => {
        if (!scoped) return;
        const element = document.createElement('div');
        document.body.appendChild(element);
        portal.set(element);
        return () => {
            element.remove();
            portal.set(null);
        };
    }, [scoped, portal]);
    useEffect(() => {
        if (!container || !theme) return;
        applyOverlayTheme(container, theme, colorMode, colorScheme);
    }, [container, theme, colorScheme, colorMode]);
    return { ...attributes, className: 'content-canvas-overlay', container };
}
export function InteractiveBootstrapBlock({
    block,
    children,
    shared,
}: Readonly<{
    block: InteractiveBlock;
    children?: ReactNode;
    shared: BlockSurface;
}>) {
    const runtime = useContentRuntime();
    const { container, ...palette } = useOverlayPalette(
        ['Tooltip', 'Popover', 'Modal', 'Offcanvas'].includes(block.type),
    );
    const controlId = useId();
    const data = block.props;
    const media = useRef<HTMLMediaElement | null>(null);
    const attachMedia = useCallback((node: HTMLMediaElement | null) => {
        media.current = node;
    }, []);
    const autoPlay = 'autoPlay' in data && data.autoPlay === true;
    useEffect(() => {
        const element = media.current;
        if (!element || runtime.authoring) return;
        if (!runtime.playbackActive) element.pause();
        else if (autoPlay) void element.play().catch(() => undefined);
    }, [runtime.authoring, runtime.playbackActive, autoPlay]);
    const open = runtime.state[data.id]?.open ?? ('defaultOpen' in data ? data.defaultOpen : false);
    const close = () => runtime.update(data.id, { open: false });
    switch (block.type) {
        case 'Group':
        case 'Ratio':
        case 'Accordion':
        case 'AccordionItem':
        case 'Tabs':
        case 'Carousel':
        case 'Tab':
        case 'CarouselItem':
            return renderStructureBlock({ block, children, shared, runtime });
        case 'Button':
        case 'DropdownItem':
        case 'ButtonGroup':
        case 'Reveal':
            return renderActionBlock({ block, children, shared, runtime, open });
        case 'Tooltip':
        case 'Popover':
        case 'Progress':
            return renderHintBlock({
                block,
                children,
                shared,
                runtime,
                controlId,
                palette,
                container,
            });
        case 'Modal':
        case 'Offcanvas':
        case 'Dropdown':
        case 'Toast':
            return renderOverlayBlock({
                block,
                children,
                shared,
                runtime,
                controlId,
                open,
                close,
                palette,
                container,
            });
        case 'FormControl':
        case 'FormSelect':
        case 'FormRange':
        case 'PracticeInput':
        case 'PracticeSelect':
        case 'PracticeCheck':
        case 'PracticeRange':
            return renderPracticeBlock({ block, children, shared, runtime, controlId });
        case 'Breadcrumb':
        case 'BreadcrumbItem':
        case 'Video':
        case 'Audio':
        case 'Embed':
            return (
                <ContentBlock
                    block={block}
                    shared={shared}
                    runtime={runtime}
                    attachMedia={attachMedia}
                >
                    {children}
                </ContentBlock>
            );
    }
}

type InteractiveRuntime = ReturnType<typeof useContentRuntime>;
function AccordionStructure({
    block,
    children,
    shared,
}: Readonly<{
    block: Extract<InteractiveBlock, { type: 'Accordion' }>;
    children: ReactNode;
    shared: BlockSurface;
}>) {
    const runtime = useContentRuntime();
    const [active, setActive] = useState<string | string[] | null | undefined>(() =>
        block.props.alwaysOpen && block.props.defaultActiveKey
            ? [block.props.defaultActiveKey]
            : block.props.defaultActiveKey,
    );
    const revealed = runtime.authoring ? runtime.state[block.props.id]?.selected : undefined;
    const [previousReveal, setPreviousReveal] = useState<{
        revealed: string | undefined;
        alwaysOpen: boolean | undefined;
    }>({ revealed: undefined, alwaysOpen: block.props.alwaysOpen });
    if (
        previousReveal.revealed !== revealed ||
        previousReveal.alwaysOpen !== block.props.alwaysOpen
    ) {
        setPreviousReveal({ revealed, alwaysOpen: block.props.alwaysOpen });
        if (revealed !== undefined)
            setActive((current) =>
                block.props.alwaysOpen
                    ? [...new Set([...accordionKeys(current), revealed])]
                    : revealed,
            );
    }
    return (
        <Accordion
            {...shared}
            {...(block.props.alwaysOpen === undefined
                ? {}
                : { alwaysOpen: block.props.alwaysOpen })}
            {...(block.props.flush === undefined ? {} : { flush: block.props.flush })}
            activeKey={active}
            onSelect={(key) => setActive(key)}
        >
            {children}
        </Accordion>
    );
}
function renderStructureBlock({
    block,
    children,
    shared,
    runtime,
}: Readonly<{
    block: Extract<
        InteractiveBlock,
        {
            type:
                | 'Group'
                | 'Ratio'
                | 'Accordion'
                | 'AccordionItem'
                | 'Tabs'
                | 'Carousel'
                | 'Tab'
                | 'CarouselItem';
        }
    >;
    children: ReactNode;
    shared: BlockSurface;
    runtime: InteractiveRuntime;
}>) {
    switch (block.type) {
        case 'Group':
            return createElement(block.props.element ?? 'div', shared, children);
        case 'Ratio':
            return (
                <Ratio
                    {...shared}
                    {...(block.props.aspectRatio === undefined
                        ? {}
                        : { aspectRatio: block.props.aspectRatio })}
                >
                    {<div>{children}</div>}
                </Ratio>
            );
        case 'Accordion':
            return (
                <AccordionStructure key={runtime.revision} block={block} shared={shared}>
                    {children}
                </AccordionStructure>
            );
        case 'AccordionItem':
            return (
                <Accordion.Item {...shared} eventKey={block.props.eventKey}>
                    <Accordion.Header
                        data-puck-overlay-portal={runtime.authoring || undefined}
                        data-content-edit-guide={runtime.authoring || undefined}
                    >
                        {block.props.title}
                    </Accordion.Header>
                    <Accordion.Body>{children}</Accordion.Body>
                </Accordion.Item>
            );
        case 'Tabs':
        case 'Carousel':
            return (
                <CompoundBlock block={block} shared={shared}>
                    {children}
                </CompoundBlock>
            );
        case 'Tab':
        case 'CarouselItem':
            return (
                <CompoundItem block={block} shared={shared}>
                    {children}
                </CompoundItem>
            );
    }
}
function blockActionProps(
    props: Extract<InteractiveBlock, { type: 'Button' | 'DropdownItem' }>['props'],
    runtime: InteractiveRuntime,
) {
    const href =
        !runtime.authoring && props.action === 'link'
            ? safeBootstrapUrl(props.href ?? '')
            : undefined;
    return {
        disabled: props.disabled || runtime.canExecute?.(props) === false,
        onClick: () => runtime.execute(props),
        'aria-controls': props.targetId ? `${runtime.scopeId}-${props.targetId}` : undefined,
        'aria-expanded':
            props.targetId && ['toggle', 'show', 'hide'].includes(props.action ?? 'none')
                ? (runtime.state[props.targetId]?.open ?? false)
                : undefined,
        ...(href === undefined ? {} : { href }),
        target: props.newWindow ? '_blank' : undefined,
        rel: props.newWindow ? 'noopener noreferrer' : undefined,
    };
}
function renderActionBlock({
    block,
    children,
    shared,
    runtime,
    open,
}: Readonly<{
    block: Extract<
        InteractiveBlock,
        { type: 'Button' | 'DropdownItem' | 'ButtonGroup' | 'Reveal' }
    >;
    children: ReactNode;
    shared: BlockSurface;
    runtime: InteractiveRuntime;
    open: boolean | undefined;
}>) {
    switch (block.type) {
        case 'Button':
        case 'DropdownItem': {
            const props = block.props;
            const actionProps = blockActionProps(props, runtime);
            if (block.type === 'DropdownItem')
                return (
                    <Dropdown.Item
                        {...shared}
                        {...actionProps}
                        {...(block.type === 'DropdownItem' && block.props.eventKey != null
                            ? { eventKey: block.props.eventKey }
                            : {})}
                    >
                        {props.text}
                    </Dropdown.Item>
                );
            return (
                <Button
                    {...shared}
                    {...actionProps}
                    variant={`${props.outline ? 'outline-' : ''}${props.variant}`}
                    {...(props.size == null ? {} : { size: props.size })}
                    active={props.active ?? false}
                >
                    {props.text}
                </Button>
            );
        }
        case 'ButtonGroup':
            return (
                <ButtonGroup
                    {...shared}
                    {...(block.props.vertical === undefined
                        ? {}
                        : { vertical: block.props.vertical })}
                    {...(block.props.size == null ? {} : { size: block.props.size })}
                    aria-label={block.props.ariaLabel ?? undefined}
                >
                    {children}
                </ButtonGroup>
            );
        case 'Reveal':
            return (
                <div {...shared} hidden={!runtime.authoring && !open}>
                    {children}
                </div>
            );
    }
}
function renderHintBlock({
    block,
    children,
    shared,
    runtime,
    controlId,
    palette,
    container,
}: Readonly<{
    block: Extract<InteractiveBlock, { type: 'Tooltip' | 'Popover' | 'Progress' }>;
    children: ReactNode;
    shared: BlockSurface;
    runtime: InteractiveRuntime;
    controlId: string;
    palette: Omit<ReturnType<typeof useOverlayPalette>, 'container'>;
    container: HTMLElement | null;
}>) {
    switch (block.type) {
        case 'Tooltip':
        case 'Popover': {
            const placement = overlayPlacement(block.props.placement);
            const overlay = hintOverlay(block, palette, controlId);
            if (block.props.triggerText)
                return (
                    <OverlayTrigger
                        popperConfig={CANVAS_OVERLAY_POSITION}
                        container={container}
                        trigger={hintTrigger(block.type)}
                        {...(placement === undefined ? {} : { placement: placement })}
                        overlay={overlay}
                        rootClose
                    >
                        <Button
                            {...shared}
                            data-puck-overlay-portal={runtime.authoring || undefined}
                            variant="secondary"
                        >
                            {block.props.triggerText}
                        </Button>
                    </OverlayTrigger>
                );
            if (runtime.authoring)
                return (
                    <div {...shared}>
                        {children}
                        <small data-content-edit-guide>{block.props.text}</small>
                    </div>
                );
            return (
                <div {...shared}>
                    {children}
                    <OverlayTrigger
                        key={runtime.revision}
                        container={container}
                        popperConfig={CANVAS_OVERLAY_POSITION}
                        trigger={hintTrigger(block.type)}
                        rootClose
                        {...(placement === undefined ? {} : { placement: placement })}
                        overlay={overlay}
                    >
                        <Button variant="link">
                            {block.type === 'Popover'
                                ? block.props.title || 'More information'
                                : 'More information'}
                        </Button>
                    </OverlayTrigger>
                </div>
            );
        }
        case 'Progress':
            return <BootstrapProgressBlock block={block} shared={shared} />;
    }
}
function renderOverlayBlock({
    block,
    children,
    shared: surface,
    runtime,
    controlId,
    open,
    close,
    palette,
    container,
}: Readonly<{
    block: Extract<InteractiveBlock, { type: 'Modal' | 'Offcanvas' | 'Dropdown' | 'Toast' }>;
    children: ReactNode;
    shared: BlockSurface;
    runtime: InteractiveRuntime;
    controlId: string;
    palette: Omit<ReturnType<typeof useOverlayPalette>, 'container'>;
    container: HTMLElement | null;
    open: boolean | undefined;
    close: () => void;
}>) {
    const { onSelect: _onSelect, ...shared } = surface;
    switch (block.type) {
        case 'Modal':
            return renderModalBlock({
                block,
                children,
                shared,
                runtime,
                controlId,
                open,
                close,
                palette,
                container,
            });
        case 'Offcanvas':
            return renderOffcanvasBlock({
                block,
                children,
                shared,
                runtime,
                controlId,
                open,
                close,
                palette,
                container,
            });
        case 'Dropdown':
            return renderDropdownBlock({
                block,
                children,
                shared,
                runtime,
                controlId,
                open,
                close,
                palette,
                container,
            });
        case 'Toast':
            return renderToastBlock({
                block,
                children,
                shared,
                runtime,
                controlId,
                open,
                close,
                palette,
                container,
            });
    }
}
function renderPracticeBlock({
    block,
    children,
    shared,
    runtime,
    controlId,
}: Readonly<{
    block: Extract<
        InteractiveBlock,
        {
            type:
                | 'FormControl'
                | 'FormSelect'
                | 'FormRange'
                | 'PracticeInput'
                | 'PracticeSelect'
                | 'PracticeCheck'
                | 'PracticeRange';
        }
    >;
    children: ReactNode;
    shared: BlockSurface;
    runtime: InteractiveRuntime;
    controlId: string;
}>) {
    switch (block.type) {
        case 'FormControl':
        case 'PracticeInput':
            return (
                <PracticeInputBlock
                    block={block}
                    shared={shared}
                    controlId={controlId}
                    {...(runtime.revision === undefined ? {} : { revision: runtime.revision })}
                />
            );
        case 'FormSelect':
            return renderPracticeSelect({ block, children, shared, runtime, controlId });
        case 'FormRange':
            return (
                <Form.Range
                    {...shared}
                    id={controlId}
                    min={block.props.min}
                    max={block.props.max}
                    step={block.props.step}
                    defaultValue={block.props.defaultValue}
                    disabled={block.props.disabled}
                    aria-label={block.props.ariaLabel || block.props.label || 'Range'}
                />
            );
        case 'PracticeSelect':
            return renderPracticeSelect({ block, children, shared, runtime, controlId });
        case 'PracticeCheck':
            return renderPracticeCheck({ block, children, shared, runtime, controlId });
        case 'PracticeRange':
            return (
                <Form.Group
                    key={runtime.revision}
                    {...shared}
                    data-content-edit-guide={runtime.authoring || undefined}
                    controlId={controlId}
                >
                    <Form.Label>{block.props.label}</Form.Label>
                    <Form.Range
                        min={block.props.min}
                        max={block.props.max}
                        step={block.props.step}
                        defaultValue={block.props.defaultValue}
                        disabled={block.props.disabled}
                    />
                </Form.Group>
            );
    }
}
function ContentBlock({
    block,
    children,
    shared,
    runtime,
    attachMedia,
}: Readonly<{
    block: Extract<
        InteractiveBlock,
        { type: 'Breadcrumb' | 'BreadcrumbItem' | 'Video' | 'Audio' | 'Embed' }
    >;
    children: ReactNode;
    shared: BlockSurface;
    runtime: InteractiveRuntime;
    attachMedia: (node: HTMLMediaElement | null) => void;
}>) {
    switch (block.type) {
        case 'Breadcrumb':
            return (
                <Breadcrumb
                    {...shared}
                    className={shared.className
                        ?.split(/\s+/)
                        .filter((name) => name !== 'breadcrumb')
                        .join(' ')}
                >
                    {children}
                </Breadcrumb>
            );
        case 'BreadcrumbItem': {
            const href = runtime.authoring ? undefined : safeBootstrapUrl(block.props.href ?? '');
            return (
                <Breadcrumb.Item
                    {...shared}
                    {...(href === undefined ? {} : { href })}
                    {...(block.props.active === undefined ? {} : { active: block.props.active })}
                >
                    {block.props.text}
                </Breadcrumb.Item>
            );
        }
        case 'Video':
        case 'Audio': {
            const MediaElement = block.type === 'Video' ? 'video' : 'audio';
            return (
                <MediaElement
                    key={runtime.revision}
                    {...shared}
                    className={`${shared.className ?? ''} lesson-slide-${MediaElement}`}
                    ref={(node) => {
                        attachMedia(node);
                        shared.ref?.(node);
                    }}
                    src={safeBootstrapUrl(block.props.src ?? '', false)}
                    poster={
                        block.type === 'Video'
                            ? safeBootstrapUrl(block.props.poster ?? '', false)
                            : undefined
                    }
                    controls={block.props.controls}
                    autoPlay={!runtime.authoring && runtime.playbackActive && block.props.autoPlay}
                    muted={block.props.muted}
                    loop={block.props.loop}
                    preload="metadata"
                    aria-label={block.props.ariaLabel || block.type}
                >
                    <track
                        kind="captions"
                        src={safeBootstrapUrl(block.props.captionsSrc ?? '', false)}
                        srcLang={block.props.captionsLanguage}
                        label={block.props.captionsLabel}
                    />
                </MediaElement>
            );
        }
        case 'Embed': {
            const embedUrl = safeEmbedUrl(block.props.src ?? '');
            if (!embedUrl)
                return (
                    <div
                        {...shared}
                        className={`${shared.className ?? ''} border`}
                        title={block.props.title}
                        role={shared.role ?? 'img'}
                        aria-label={shared['aria-label'] ?? block.props.title}
                        style={{
                            display: 'inline-block',
                            width: DEFAULT_EMBED_WIDTH,
                            height: DEFAULT_EMBED_HEIGHT,
                            maxWidth: '100%',
                            ...shared.style,
                        }}
                    />
                );
            return (
                <iframe
                    {...shared}
                    src={embedUrl}
                    title={block.props.title}
                    allowFullScreen={block.props.allowFullScreen}
                    sandbox="allow-scripts allow-same-origin allow-presentation"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                />
            );
        }
    }
}

function overlayPlacement(placement: 'top' | 'bottom' | 'start' | 'end' | undefined) {
    if (placement === 'start') return 'left';
    if (placement === 'end') return 'right';
    return placement;
}
function safeEmbedUrl(value: string): string | undefined {
    try {
        const url = new URL(value);
        if (
            !url.username &&
            !url.password &&
            !url.port &&
            !url.hash &&
            url.protocol === 'https:' &&
            ((url.hostname === 'www.youtube-nocookie.com' && url.pathname.startsWith('/embed/')) ||
                (url.hostname === 'player.vimeo.com' && url.pathname.startsWith('/video/')))
        )
            return url.href;
        return undefined;
    } catch {
        return undefined;
    }
}

type OverlayBlockProps<Block extends InteractiveBlock> = Readonly<{
    block: Block;
    children: ReactNode;
    shared: Omit<BlockSurface, 'onSelect'>;
    runtime: InteractiveRuntime;
    controlId: string;
    palette: Omit<ReturnType<typeof useOverlayPalette>, 'container'>;
    container: HTMLElement | null;
    open: boolean | undefined;
    close: () => void;
}>;

type PracticeBlockProps<Block extends InteractiveBlock> = Readonly<{
    block: Block;
    children: ReactNode;
    shared: BlockSurface;
    runtime: InteractiveRuntime;
    controlId: string;
}>;

function renderModalBlock({
    block,
    children,
    shared,
    runtime,
    controlId,
    open,
    close,
    palette,
    container,
}: OverlayBlockProps<Extract<InteractiveBlock, { type: 'Modal' }>>) {
    if (block.props.inline)
        return (
            <div {...shared} className={`${shared.className ?? ''} modal-static`}>
                <Modal.Dialog>
                    <Modal.Header
                        {...(block.props.closeButton === undefined
                            ? {}
                            : { closeButton: block.props.closeButton })}
                        data-content-edit-guide={runtime.authoring || undefined}
                    >
                        <Modal.Title as="h5">{block.props.title}</Modal.Title>
                    </Modal.Header>
                    {children}
                </Modal.Dialog>
            </div>
        );
    if (runtime.authoring)
        return (
            <section {...shared} aria-label={block.props.title}>
                <h3 className="h6" data-content-edit-guide={runtime.authoring || undefined}>
                    {block.props.title}
                </h3>
                {children}
            </section>
        );
    return (
        <Modal
            container={container}
            {...palette}
            className={`lesson-slides ${palette.className}`}
            {...(open === undefined ? {} : { show: open })}
            onHide={close}
            {...(block.props.size && block.props.size !== 'fullscreen'
                ? { size: block.props.size }
                : {})}
            {...(block.props.size === 'fullscreen' ? { fullscreen: true as const } : {})}
            {...(block.props.centered === undefined ? {} : { centered: block.props.centered })}
            {...(block.props.scrollable === undefined
                ? {}
                : { scrollable: block.props.scrollable })}
            aria-labelledby={`${controlId}-title`}
        >
            <Modal.Header
                {...(block.props.closeButton === undefined
                    ? {}
                    : { closeButton: block.props.closeButton })}
                data-content-edit-guide={runtime.authoring || undefined}
            >
                <Modal.Title id={`${controlId}-title`}>{block.props.title}</Modal.Title>
            </Modal.Header>
            <Modal.Body {...shared} className={`${shared.className ?? ''} lesson-slide`}>
                {children}
            </Modal.Body>
        </Modal>
    );
}

function renderOffcanvasBlock({
    block,
    children,
    shared,
    runtime,
    controlId,
    open,
    close,
    palette,
    container,
}: OverlayBlockProps<Extract<InteractiveBlock, { type: 'Offcanvas' }>>) {
    if (runtime.authoring)
        return (
            <section {...shared} aria-label={block.props.title}>
                <h3 className="h6" data-content-edit-guide={runtime.authoring || undefined}>
                    {block.props.title}
                </h3>
                {children}
            </section>
        );
    return (
        <Offcanvas
            container={container}
            {...palette}
            className={`lesson-slides ${palette.className}`}
            show={open}
            onHide={close}
            {...(block.props.placement === undefined ? {} : { placement: block.props.placement })}
            backdrop={block.props.backdrop}
            aria-labelledby={`${controlId}-title`}
        >
            <Offcanvas.Header
                {...(block.props.closeButton === undefined
                    ? {}
                    : { closeButton: block.props.closeButton })}
            >
                <Offcanvas.Title id={`${controlId}-title`}>{block.props.title}</Offcanvas.Title>
            </Offcanvas.Header>
            <Offcanvas.Body {...shared} className={`${shared.className ?? ''} lesson-slide`}>
                {children}
            </Offcanvas.Body>
        </Offcanvas>
    );
}

function renderDropdownBlock({
    block,
    children,
    shared,
    runtime,
    controlId,
    open,
}: OverlayBlockProps<Extract<InteractiveBlock, { type: 'Dropdown' }>>) {
    return (
        <Dropdown
            key={runtime.revision}
            {...shared}
            data-content-edit-guide-root={runtime.authoring || undefined}
            as={block.props.split ? ButtonGroup : 'div'}
            className={`${shared.className ?? ''}${block.props.nav ? ' nav-item' : ''}`}

            {...(open === undefined ? {} : { show: open })}
            onToggle={(show) => runtime.update(block.props.id, { open: show })}
        >
            {block.props.split && (
                <Button
                    data-content-edit-guide={runtime.authoring || undefined}
                    {...(block.props.variant === undefined ? {} : { variant: block.props.variant })}
                    {...(block.props.size == null ? {} : { size: block.props.size })}
                >
                    {block.props.text}
                </Button>
            )}
            <Dropdown.Toggle
                as={block.props.nav ? Nav.Link : ReadableDropdownToggle}
                id={controlId}
                {...(block.props.split == null ? {} : { split: block.props.split })}
                {...(block.props.variant === undefined ? {} : { variant: block.props.variant })}
                {...(block.props.size == null ? {} : { size: block.props.size })}
                aria-label={
                    block.props.split ? 'Toggle dropdown' : block.props.text || 'Toggle options'
                }
                data-puck-overlay-portal={runtime.authoring || undefined}
                data-content-edit-guide={runtime.authoring || undefined}
                onClickCapture={(event) => {
                    if (runtime.authoring) {
                        event.preventDefault();
                        event.stopPropagation();
                        runtime.update(block.props.id, { open: !open });
                    }
                }}
                onPointerDownCapture={(event) => {
                    if (runtime.authoring) event.stopPropagation();
                }}
                onKeyDownCapture={(event) => {
                    if (runtime.authoring && (event.key === ' ' || event.key === 'Enter')) {
                        event.preventDefault();
                        event.stopPropagation();
                        runtime.update(block.props.id, { open: !open });
                    }
                }}
            >
                {block.props.split ? (
                    <span className="visually-hidden">Toggle dropdown</span>
                ) : (
                    block.props.text
                )}
            </Dropdown.Toggle>
            <Dropdown.Menu
                as={ReadableDropdownSurface}
                renderOnMount
                popperConfig={CANVAS_OVERLAY_POSITION}
            >
                {children}
            </Dropdown.Menu>
        </Dropdown>
    );
}

function renderToastBlock({
    block,
    children,
    shared,
    runtime,
    open,
    close,
}: OverlayBlockProps<Extract<InteractiveBlock, { type: 'Toast' }>>) {
    return (
        <Toast
            {...shared}
            show={runtime.authoring || (open ?? false)}
            onClose={close}
            autohide={
                !runtime.authoring && runtime.playbackActive && (block.props.autohide ?? false)
            }
            {...(block.props.delay === undefined ? {} : { delay: block.props.delay })}
        >
            <Toast.Header
                closeButton={!runtime.authoring}
                data-content-edit-guide={runtime.authoring || undefined}
            >
                <strong className="me-auto">{block.props.title}</strong>
                {block.props.subtitle && <small>{block.props.subtitle}</small>}
            </Toast.Header>
            <Toast.Body>{children}</Toast.Body>
        </Toast>
    );
}

function renderPracticeCheck({
    block,
    shared,
    runtime,
    controlId,
}: PracticeBlockProps<Extract<InteractiveBlock, { type: 'PracticeCheck' }>>) {
    if (block.props.cssClasses?.split(' ').includes('btn-check'))
        return (
            <>
                <input
                    className="btn-check"
                    id={controlId}
                    type={block.props.type === 'radio' ? 'radio' : 'checkbox'}
                    name={`${runtime.scopeId}-${block.props.name || block.props.id}`}
                    defaultChecked={block.props.defaultChecked}
                    disabled={block.props.disabled}
                    autoComplete="off"
                />
                <label
                    {...shared}
                    className={block.props.cssClasses
                        .split(' ')
                        .filter((name) => name !== 'btn-check')
                        .join(' ')}
                    htmlFor={controlId}
                >
                    {block.props.label}
                </label>
            </>
        );
    return (
        <div
            {...shared}
            key={runtime.revision}
            tabIndex={-1}
            data-content-edit-guide={runtime.authoring || undefined}
            className={[
                'form-check',
                block.props.type === 'switch' ? 'form-switch' : '',
                shared.className,
            ]
                .filter(Boolean)
                .join(' ')}
        >
            <Form.Check.Input
                id={controlId}
                type={block.props.type === 'radio' ? 'radio' : 'checkbox'}
                role={block.props.type === 'switch' ? 'switch' : undefined}
                tabIndex={shared.tabIndex}
                aria-label={shared['aria-label']}
                defaultChecked={block.props.defaultChecked}
                disabled={block.props.disabled}
                name={`${runtime.scopeId}-${block.props.name || block.props.id}`}
            />
            <Form.Check.Label htmlFor={controlId}>{block.props.label}</Form.Check.Label>
        </div>
    );
}

function renderPracticeSelect({
    block,
    shared,
    runtime,
    controlId,
}: PracticeBlockProps<Extract<InteractiveBlock, { type: 'FormSelect' | 'PracticeSelect' }>>) {
    switch (block.type) {
        case 'FormSelect':
            return (
                <Form.Select
                    {...shared}
                    id={controlId}
                    multiple={block.props.multiple ?? false}
                    {...(block.props.size == null ? {} : { size: block.props.size })}
                    defaultValue={
                        block.props.multiple
                            ? [block.props.defaultValue ?? '']
                            : block.props.defaultValue
                    }
                    disabled={block.props.disabled}
                    required={block.props.required}
                    aria-label={block.props.ariaLabel || block.props.label || 'Select'}
                >
                    {block.props.options?.map((option) => (
                        <option key={option.value} value={option.value} disabled={option.disabled}>
                            {option.label}
                        </option>
                    ))}
                </Form.Select>
            );
        case 'PracticeSelect':
            return (
                <Form.Group
                    key={runtime.revision}
                    {...shared}
                    data-content-edit-guide={runtime.authoring || undefined}
                    controlId={controlId}
                >
                    <Form.Label>{block.props.label}</Form.Label>
                    <Form.Select
                        defaultValue={
                            block.props.multiple
                                ? [block.props.defaultValue ?? '']
                                : block.props.defaultValue
                        }
                        multiple={block.props.multiple ?? false}
                        {...(block.props.size == null ? {} : { size: block.props.size })}
                        required={block.props.required}
                        disabled={block.props.disabled}
                    >
                        {(block.props.options ?? []).map((option) => (
                            <option
                                key={option.value}
                                value={option.value}
                                disabled={option.disabled}
                            >
                                {option.label}
                            </option>
                        ))}
                    </Form.Select>
                </Form.Group>
            );
    }
}

type CompoundNavigationProps = Readonly<{
    block: Extract<InteractiveBlock, { type: 'Tabs' | 'Carousel' }>;
    runtime: InteractiveRuntime;
    selected: string;
    items: readonly Item[];
    select: (key: string) => void;
}>;

function renderTabNavigation({ block, runtime, selected, items, select }: CompoundNavigationProps) {
    if (block.type !== 'Tabs') return null;
    return (
        <Nav
            activeKey={selected}
            aria-label={block.props.ariaLabel || 'Tabs'}
            {...(block.props.variant === undefined ? {} : { variant: block.props.variant })}
            {...(block.props.fill === undefined ? {} : { fill: block.props.fill })}
            {...(block.props.justify === undefined ? {} : { justify: block.props.justify })}
            role="tablist"
            onSelect={(key) => {
                if (key) select(key);
            }}
        >
            {items.map((item) => (
                <Nav.Item key={item.key}>
                    <Nav.Link
                        as="button"
                        type="button"
                        id={`${runtime.scopeId}-${block.props.id}-${item.key}-tab`}
                        eventKey={item.key}
                        role="tab"
                        data-puck-overlay-portal={runtime.authoring || undefined}
                        data-content-edit-guide={runtime.authoring || undefined}
                        aria-selected={selected === item.key}
                        aria-controls={`${runtime.scopeId}-${block.props.id}-${item.key}`}
                        disabled={item.disabled}
                        active={selected === item.key}
                        onClick={() => select(item.key)}
                    >
                        {item.title}
                    </Nav.Link>
                </Nav.Item>
            ))}
        </Nav>
    );
}

function renderCarouselNavigation({
    block,
    runtime,
    selected,
    items,
    select,
    paused,
    move,
    onTogglePause,
}: CompoundNavigationProps &
    Readonly<{ paused: boolean; move: (offset: number) => void; onTogglePause: () => void }>) {
    if (block.type !== 'Carousel' || runtime.authoring) return null;
    return (
        <ButtonGroup aria-label="Carousel navigation">
            {(block.props.interval ?? 0) > 0 ? (
                <Button aria-pressed={paused} onClick={onTogglePause}>
                    {paused ? 'Resume slideshow' : 'Pause slideshow'}
                </Button>
            ) : null}
            {block.props.controls ? (
                <>
                    <Button
                        onClick={() => move(-1)}
                        disabled={items.length < 2}
                        aria-label="Previous slide"
                    >
                        Previous
                    </Button>
                    <Button
                        onClick={() => move(1)}
                        disabled={items.length < 2}
                        aria-label="Next slide"
                    >
                        Next
                    </Button>
                </>
            ) : null}
            {block.props.indicators
                ? items.map((item, index) => (
                      <Button
                          key={item.key}
                          aria-label={`Show slide ${index + 1}`}
                          aria-pressed={item.key === selected}
                          onClick={() => select(item.key)}
                      >
                          {index + 1}
                      </Button>
                  ))
                : null}
        </ButtonGroup>
    );
}

function accordionKeys(current: string | string[] | null | undefined): string[] {
    if (Array.isArray(current)) return current;
    return current ? [current] : [];
}

function hintOverlay(
    block: Extract<InteractiveBlock, { type: 'Tooltip' | 'Popover' }>,
    palette: Omit<ReturnType<typeof useOverlayPalette>, 'container'>,
    controlId: string,
) {
    return block.type === 'Tooltip' ? (
        <Tooltip {...palette} id={`${controlId}-hint`}>
            {block.props.text}
        </Tooltip>
    ) : (
        <Popover {...palette} id={`${controlId}-hint`}>
            <Popover.Header>{block.props.title}</Popover.Header>
            <Popover.Body>{block.props.text}</Popover.Body>
        </Popover>
    );
}
function hintTrigger(type: 'Tooltip' | 'Popover'): NonNullable<OverlayTriggerProps['trigger']> {
    return type === 'Tooltip' ? ['hover', 'focus'] : ['click'];
}

/** Apply presentation to the external DOM portal, outside React-owned state. */
function applyOverlayTheme(container: HTMLElement, theme: string, colorMode: string | undefined, colorScheme: string | undefined) {
    container.className = `content-canvas-portal canvas-palette-${theme}`;
    container.dataset.canvasTheme = theme;
    container.dataset.bsTheme = colorMode ?? 'light';
    container.dataset.editorColorScheme = String(colorScheme);
}
