import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode
} from 'react';
import {
    Button,
    ButtonGroup,
    Nav
} from 'react-bootstrap';
import { useContentRuntime } from '../../../runtime/ContentRuntime';
import type { BlockSurface, Compound, CompoundNavigationProps, InteractiveBlock, Item } from './contracts';

export const CompoundContext = createContext<Compound>({
    selected: '',
    register: () => () => undefined,
});

export function useItem(id: string, eventKey: string, title: string, disabled = false) {
    const parent = useContext(CompoundContext);
    const register = parent.register;
    useEffect(
        () => register({ id, key: eventKey, title, disabled }),
        [id, eventKey, title, disabled, register],
    );
    return parent;
}

export function appendUniqueItem(items: readonly Item[], item: Item): readonly Item[] {
    if (items.some((existing) => existing.key === item.key)) return items;
    return [...items, item];
}

export function selectedItemKey(items: readonly Item[], requestedKey: string | undefined): string {
    const requested = items.find((item) => item.key === requestedKey);
    return requested?.key ?? items[0]?.key ?? '';
}

export function carouselClassName(fade: boolean | undefined): string {
    if (fade) return 'carousel carousel-inner carousel-fade';
    return 'carousel carousel-inner';
}

export function useReducedMotion(): boolean {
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

export function CompoundBlock({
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

export function CompoundItem({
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
                <h3 className="h6" data-content-edit-guide>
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

export function renderTabNavigation({ block, runtime, selected, items, select }: CompoundNavigationProps) {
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

export function renderCarouselNavigation({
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
