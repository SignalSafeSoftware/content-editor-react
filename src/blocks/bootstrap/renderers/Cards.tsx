import { type ReactNode } from 'react';
import {
    Card,
    CardGroup
} from 'react-bootstrap';
import { spacingStyles } from '../../../document/appearance/slideAppearance';
import { BootstrapInlineText, safeBootstrapUrl } from '../../../rich-text/BootstrapInlineText';
import type { BootstrapBlock } from '.././bootstrapRegistry';
import type { BlockSurface } from './contracts';
import { authoringTextSurface, cardTextElement } from './Text';
export function renderCardBlock({
    block,
    children,
    shared,
    className,
    authoring,
}: Readonly<{
    block: Extract<
        BootstrapBlock,
        {
            type:
                | 'Card'
                | 'CardHeader'
                | 'CardBody'
                | 'CardFooter'
                | 'CardTitle'
                | 'CardSubtitle'
                | 'CardText'
                | 'CardLink'
                | 'CardImage'
                | 'CardImageOverlay'
                | 'CardGroup';
        }
    >;
    children: ReactNode;
    shared: BlockSurface;
    className: string;
    authoring: boolean;
}>) {
    switch (block.type) {
        case 'Card':
            return <Card {...shared}>{children}</Card>;
        case 'CardHeader':
            return <Card.Header {...shared}>{children}</Card.Header>;
        case 'CardBody':
            return <Card.Body {...shared}>{children}</Card.Body>;
        case 'CardFooter':
            return <Card.Footer {...shared}>{children}</Card.Footer>;
        case 'CardTitle':
            return (
                <Card.Title
                    {...authoringTextSurface(shared, block.props.element ?? 'h5', authoring)}
                    {...cardTextElement(authoring, block.props.element)}
                >
                    {children ?? (
                        <BootstrapInlineText text={block.props.text} format={block.props.format} />
                    )}
                </Card.Title>
            );
        case 'CardSubtitle':
            return (
                <Card.Subtitle
                    {...authoringTextSurface(shared, block.props.element ?? 'h6', authoring)}
                    {...cardTextElement(authoring, block.props.element)}
                >
                    {children ?? (
                        <BootstrapInlineText text={block.props.text} format={block.props.format} />
                    )}
                </Card.Subtitle>
            );
        case 'CardText':
            return (
                <Card.Text {...shared} as={authoring ? 'div' : 'p'}>
                    {children ?? (
                        <BootstrapInlineText text={block.props.text} format={block.props.format} />
                    )}
                </Card.Text>
            );
        case 'CardLink':
            return (
                <Card.Link {...shared} href={safeBootstrapUrl(block.props.href)}>
                    {block.props.text}
                </Card.Link>
            );
        case 'CardImage':
            return (
                <Card.Img
                    {...shared}
                    src={
                        block.props.src.startsWith('#')
                            ? undefined
                            : safeBootstrapUrl(block.props.src, false)
                    }
                    alt={block.props.alt}
                    className={`${className} ${block.props.thumbnail ? 'img-thumbnail' : ''} ${imageFitClass(block.props.objectFit)}`}
                    style={
                        block.props.aspectRatio
                            ? {
                                  ...spacingStyles(block.props),
                                  aspectRatio: block.props.aspectRatio.replace('x', ' / '),
                                  objectFit: block.props.objectFit ?? 'cover',
                              }
                            : spacingStyles(block.props)
                    }
                    {...(block.props.position === undefined
                        ? {}
                        : { variant: block.props.position })}
                />
            );
        case 'CardImageOverlay':
            return <Card.ImgOverlay {...shared}>{children}</Card.ImgOverlay>;
        case 'CardGroup':
            return <CardGroup {...shared}>{children}</CardGroup>;
    }
}

export function imageFitClass(
    fit: Extract<BootstrapBlock, { type: 'CardImage' }>['props']['objectFit'],
): string {
    return fit ? `object-fit-${fit}` : '';
}
