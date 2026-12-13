import { createElement, type ReactNode } from 'react';
import {
    Container,
    Figure
} from 'react-bootstrap';
import {
    responsiveContainerClassName
} from '../../../document/appearance/responsiveLayout';
import { BootstrapInlineText } from '../../../rich-text/BootstrapInlineText';
import type { BootstrapBlock } from '.././bootstrapRegistry';
import type { BlockSurface } from './contracts';
import { authoringTextSurface } from './Text';
export function renderLayoutBlock({
    block,
    children,
    shared,
    className,
    authoring,
}: Readonly<{
    block: Extract<
        BootstrapBlock,
        { type: 'Container' | 'Text' | 'Figure' | 'Blockquote' | 'Figcaption' | 'Cite' }
    >;
    children: ReactNode;
    shared: BlockSurface;
    className: string;
    authoring: boolean;
}>) {
    switch (block.type) {
        case 'Container':
            return (
                <Container
                    {...shared}
                    {...(block.props.fluid === undefined ? {} : { fluid: block.props.fluid })}
                    className={[
                        className,
                        responsiveContainerClassName(block.props.fluid),
                        `p-${block.props.padding ?? 3}`,
                    ]
                        .filter(Boolean)
                        .join(' ')}
                >
                    {children}
                </Container>
            );
        case 'Text': {
            const element = block.props.element === 'lead' ? 'p' : block.props.element;
            const textShared = authoringTextSurface(shared, block.props.element, authoring);
            return createElement(
                authoring ? 'div' : element,
                {
                    ...textShared,
                    className: [textShared.className, block.props.element === 'lead' ? 'lead' : '']
                        .filter(Boolean)
                        .join(' '),
                },
                children ?? (
                    <BootstrapInlineText text={block.props.text} format={block.props.format} />
                ),
            );
        }
        case 'Figure':
            return <Figure {...shared}>{children}</Figure>;
        case 'Blockquote':
            return (
                <blockquote
                    {...shared}
                    className={[className, 'blockquote'].filter(Boolean).join(' ')}
                >
                    {children}
                </blockquote>
            );
        case 'Figcaption':
            return <Figure.Caption {...shared}>{children}</Figure.Caption>;
        case 'Cite':
            return <cite {...shared}>{children}</cite>;
    }
}
