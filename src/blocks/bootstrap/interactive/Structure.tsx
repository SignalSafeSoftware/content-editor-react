import {
    createElement,
    useState,
    type ReactNode
} from 'react';
import {
    Accordion,
    Ratio
} from 'react-bootstrap';
import { useContentRuntime } from '../../../runtime/ContentRuntime';
import { CompoundBlock, CompoundItem } from './Compound';
import type { BlockSurface, InteractiveBlock, InteractiveRuntime } from './contracts';
export function AccordionStructure({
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

export function accordionKeys(current: string | string[] | null | undefined): string[] {
    if (Array.isArray(current)) return current;
    return current ? [current] : [];
}

export function renderStructureBlock({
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
