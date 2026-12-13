import { type ReactNode } from 'react';
import {
    Badge,
    ListGroup
} from 'react-bootstrap';
import type { BootstrapBlock } from '.././bootstrapRegistry';
import type { BlockSurface, TableBlockProps } from './contracts';
import { renderListGroupBlock } from './Structure';
export function renderIndicatorBlock({
    block,
    children,
    className,
    shared: surface,
}: Readonly<{
    block: Extract<BootstrapBlock, { type: 'Indicator' | 'Badge' | 'ListGroup' | 'ListGroupItem' }>;
    children: ReactNode;
    shared: BlockSurface;
    className: string;
}>) {
    const { onClick, ...attributes } = surface;
    const shared = { ...attributes, ...(onClick === undefined ? {} : { onClick }) };
    switch (block.type) {
        case 'Indicator':
            return renderBadgeBlock({ block, children, shared, className });
        case 'Badge':
            return renderBadgeBlock({ block, children, shared, className });
        case 'ListGroup':
            return renderListGroupBlock({ block, children, shared, className });
        case 'ListGroupItem':
            return (
                <ListGroup.Item
                    as="li"
                    {...shared}
                    {...(block.props.variant == null ? {} : { variant: block.props.variant })}
                    {...(block.props.active === undefined ? {} : { active: block.props.active })}
                    {...(block.props.disabled === undefined
                        ? {}
                        : { disabled: block.props.disabled })}
                >
                    {children}
                </ListGroup.Item>
            );
    }
}

export function renderBadgeBlock({
    block,
    shared,
}: TableBlockProps<Extract<BootstrapBlock, { type: 'Indicator' | 'Badge' }>>) {
    switch (block.type) {
        case 'Indicator':
            return (
                <Badge
                    {...shared}
                    role="status"
                    {...(block.props.element === undefined ? {} : { as: block.props.element })}
                    {...(block.props.variant === undefined ? {} : { bg: block.props.variant })}
                    {...(block.props.pill === undefined ? {} : { pill: block.props.pill })}
                >
                    {block.props.text}
                </Badge>
            );
        case 'Badge':
            return (
                <Badge
                    {...shared}
                    {...(block.props.element === undefined ? {} : { as: block.props.element })}
                    {...(block.props.variant === undefined ? {} : { bg: block.props.variant })}
                    {...(block.props.pill === undefined ? {} : { pill: block.props.pill })}
                >
                    {block.props.text}
                </Badge>
            );
    }
}
