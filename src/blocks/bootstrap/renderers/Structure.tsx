import { createElement } from 'react';
import {
    ListGroup
} from 'react-bootstrap';
import type { BootstrapBlock } from '.././bootstrapRegistry';
import type { RenderBlockProps, TableBlockProps } from './contracts';

export function renderContentStructure({
    block,
    children,
    shared,
    className,
}: RenderBlockProps<
    Extract<
        BootstrapBlock,
        {
            type:
                | 'Divider'
                | 'ContentList'
                | 'ContentListItem'
                | 'DescriptionList'
                | 'DescriptionTerm'
                | 'DescriptionDetails';
        }
    >
>) {
    switch (block.type) {
        case 'Divider':
            return block.props.direction === 'vertical' ? (
                <hr
                    {...shared}
                    className={`${className} vr`}
                    style={{ border: 0, margin: 0, ...shared.style }}
                    aria-orientation="vertical"
                />
            ) : (
                <hr {...shared} />
            );
        case 'ContentList':
            return createElement(
                block.props.ordered ? 'ol' : 'ul',
                {
                    ...shared,
                    className: `${className} ${block.props.unstyled ? 'list-unstyled' : ''} ${block.props.inline ? 'list-inline' : ''}`,
                },
                children,
            );
        case 'ContentListItem':
            return <li {...shared}>{children}</li>;
        case 'DescriptionList':
            return <dl {...shared}>{children}</dl>;
        case 'DescriptionTerm':
            return <dt {...shared}>{children}</dt>;
        case 'DescriptionDetails':
            return <dd {...shared}>{children}</dd>;
    }
}

export function renderListGroupBlock({
    block,
    children,
    shared,
}: TableBlockProps<Extract<BootstrapBlock, { type: 'ListGroup' }>>) {
    const { onSelect: _onSelect, ...groupSurface } = shared;
    const horizontal = block.props.horizontalBreakpoint ?? block.props.horizontal;
    return (
        <ListGroup
            {...groupSurface}
            {...(horizontal === undefined ? {} : { horizontal })}
            {...(block.props.numbered === undefined ? {} : { numbered: block.props.numbered })}
            as={block.props.numbered ? 'ol' : 'ul'}

            {...(block.props.flush && !block.props.horizontal && !block.props.horizontalBreakpoint
                ? { variant: 'flush' }
                : {})}
        >
            {children}
        </ListGroup>
    );
}
