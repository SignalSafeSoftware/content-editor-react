import { ContentImage } from './ContentImage';
import { BootstrapNavigationBlock, isNavigationBlock } from './BootstrapNavigationBlocks';
import {
    responsiveContainerClassName,
    stackLayoutStyle,
    rowLayoutClassName,
    rowLayoutStyle,
    columnLayoutStyle,
} from './responsiveLayout';
import { useContentRuntime } from './ContentRuntime';
import { InteractiveBootstrapBlock, isInteractiveBlock } from './InteractiveBootstrapBlocks';
import { slideAppearance, spacingStyles } from './slideAppearance';
import { createElement, type HTMLAttributes, type ReactNode } from 'react';
import {
    Alert,
    Row,
    Col,
    Spinner,
    CloseButton,
    Placeholder,
    Stack,
    Badge,
    Card,
    CardGroup,
    Container,
    Figure,
    ListGroup,
    Table,
} from 'react-bootstrap';
import { BootstrapInlineText, safeBootstrapUrl } from './BootstrapInlineText';
import type { BootstrapBlock } from './bootstrapRegistry';

export type BootstrapBlockRendererProps = Readonly<{
    block: BootstrapBlock;
    children?: ReactNode;
    surfaceProps?: HTMLAttributes<HTMLElement>;
    elementRef?: (node: HTMLElement | null) => void;
}>;
/** Bootstrap owns presentation; the host supplies editable child slots and root interaction props. */
export function BootstrapBlockRenderer({
    block,
    children,
    surfaceProps,
    elementRef,
}: BootstrapBlockRendererProps) {
    const runtime = useContentRuntime();
    if (block.type === 'Image')
        return (
            <ContentImage
                {...block.props}
                surfaceProps={{ ...surfaceProps, id: `${runtime.scopeId}-${block.props.id}` }}
                {...(elementRef === undefined ? {} : { elementRef: elementRef })}
            />
        );
    if (block.type === 'Row' || block.type === 'Column') return renderGridBlock({block, children, surfaceProps, elementRef, runtime});
    const data = block.props;
    const className = blockClassName(data, surfaceProps);
    const shared = {
        ...surfaceProps,
        id: `${runtime.scopeId}-${data.id}`,
        'aria-label': data.ariaLabel ?? surfaceProps?.['aria-label'],
        className,
        'data-bs-theme': data.colorMode ?? undefined,
        ...(elementRef === undefined ? {} : { ref: elementRef }),
        style: { ...surfaceProps?.style, ...spacingStyles(data) },
    };
    if (isNavigationBlock(block))
        return (
            <BootstrapNavigationBlock block={block} shared={shared}>
                {children}
            </BootstrapNavigationBlock>
        );
    if (isInteractiveBlock(block))
        return (
            <InteractiveBootstrapBlock block={block} shared={shared}>
                {children}
            </InteractiveBootstrapBlock>
        );
    switch (block.type) {
        case 'CloseButton':
            return renderUtilityCloseButton({block, shared, runtime});
        case 'Placeholder':
            return renderUtilityPlaceholder({block, shared, runtime, className});
        case 'PlaceholderButton':
            return renderUtilityPlaceholderButton({block, shared, runtime, className});
        case 'Spinner':
            return renderUtilitySpinner({block, shared, runtime});
        case 'Stack':
        case 'Divider':
        case 'Alert':
        case 'ContentList':
        case 'ContentListItem':
        case 'DescriptionList':
        case 'DescriptionTerm':
        case 'DescriptionDetails':
            return renderContentBlock({ block, children, shared, className, runtime });
        case 'Container':
        case 'Text':
        case 'Figure':
        case 'Blockquote':
        case 'Figcaption':
        case 'Cite':
            return renderLayoutBlock({
                block,
                children,
                shared,
                className,
                authoring: runtime.authoring,
            });
        case 'Table':
        case 'TableHead':
        case 'TableBody':
        case 'TableFoot':
        case 'TableRow':
        case 'TableHeader':
        case 'TableCell':
        case 'TableCaption':
            return renderTableBlock({ block, children, shared, className });
        case 'Indicator':
        case 'Badge':
        case 'ListGroup':
        case 'ListGroupItem':
            return renderIndicatorBlock({ block, children, shared, className });
        case 'Card':
        case 'CardHeader':
        case 'CardBody':
        case 'CardFooter':
        case 'CardTitle':
        case 'CardSubtitle':
        case 'CardText':
        case 'CardLink':
        case 'CardImage':
        case 'CardImageOverlay':
        case 'CardGroup':
            return renderCardBlock({
                block,
                children,
                shared,
                className,
                authoring: runtime.authoring,
            });
    }
}
function renderGridBlock({block, children, surfaceProps, elementRef, runtime}: Readonly<{
    block: Extract<BootstrapBlock, {type: 'Row' | 'Column'}>;
    children: ReactNode;
    surfaceProps: HTMLAttributes<HTMLElement> | undefined;
    elementRef: ((node: HTMLElement | null) => void) | undefined;
    runtime: ReturnType<typeof useContentRuntime>;
}>) {
        const shared = {
            ...surfaceProps,
            id: `${runtime.scopeId}-${block.props.id}`,
            'aria-label': block.props.ariaLabel ?? surfaceProps?.['aria-label'],
            'data-bs-theme': block.props.colorMode ?? undefined,
            ...(elementRef === undefined ? {} : { ref: elementRef }),
            className: [
                block.type === 'Row' ? rowLayoutClassName(block.props) : 'lesson-layout-column',
                slideAppearance(block.props),
                block.props.cssClasses,
                surfaceProps?.className,
            ]
                .filter(Boolean)
                .join(' '),
            style: {
                ...surfaceProps?.style,
                ...spacingStyles(block.props),
                ...(block.type === 'Row'
                    ? rowLayoutStyle(block.props)
                    : columnLayoutStyle(block.props)),
            },
        };
        return block.type === 'Row' ? (
            <Row {...shared}>{children}</Row>
        ) : (
            <Col {...shared}>{children}</Col>
        );

}

function blockClassName(data: Exclude<BootstrapBlock, {type: 'Image' | 'Row' | 'Column'}>['props'], surfaceProps: HTMLAttributes<HTMLElement> | undefined): string {
    return [
        slideAppearance(data),
        data.cssClasses,
        data.alignment ? `text-${data.alignment}` : '',
        data.spacing ? { compact: 'p-1', normal: 'p-3', relaxed: 'p-5' }[data.spacing] : '',
        data.background ? `bg-${data.background}` : '',
        surfaceProps?.className ?? '',
    ]
        .filter(Boolean)
        .join(' ');
}

function renderUtilityCloseButton({block, shared, runtime}: Readonly<{block: Extract<BootstrapBlock, {type: 'CloseButton'}>; shared: BlockSurface; runtime: ReturnType<typeof useContentRuntime>}>) {
    return (
                <CloseButton
                    {...shared}
                    aria-label={block.props.ariaLabel ?? block.props.label}
                    disabled={block.props.disabled}
                    onClick={() => {
                        if (!runtime.authoring && block.props.parentId)
                            runtime.update(block.props.parentId, { open: false });
                    }}
                />
            );
}

function renderUtilityPlaceholder({block, shared, runtime, className}: Readonly<{block: Extract<BootstrapBlock, {type: 'Placeholder'}>; shared: BlockSurface; runtime: ReturnType<typeof useContentRuntime>; className: string}>) {
    return (
                <div
                    {...shared}
                    data-content-edit-guide-root={runtime.authoring || undefined}
                    className={[
                        className,
                        block.props.animation ? `placeholder-${block.props.animation}` : '',
                    ]
                        .filter(Boolean)
                        .join(' ')}
                >
                    <Placeholder
                        data-content-edit-guide={runtime.authoring || undefined}
                        data-content-edit-static={runtime.authoring || undefined}
                        aria-hidden="true"
                        xs={block.props.xs}
                        sm={block.props.sm ?? undefined}
                        md={block.props.md ?? undefined}
                        lg={block.props.lg ?? undefined}
                        xl={block.props.xl ?? undefined}
                        xxl={block.props.xxl ?? undefined}
                        {...(block.props.variant === undefined ? {} : { bg: block.props.variant })}
                        {...(block.props.size == null ? {} : { size: block.props.size })}
                    >
                        &nbsp;
                    </Placeholder>
                </div>
            );
}

function renderUtilityPlaceholderButton({block, shared, runtime, className}: Readonly<{block: Extract<BootstrapBlock, {type: 'PlaceholderButton'}>; shared: BlockSurface; runtime: ReturnType<typeof useContentRuntime>; className: string}>) {
    return (
                <div
                    {...shared}
                    data-content-edit-guide-root={runtime.authoring || undefined}
                    className={[
                        className,
                        block.props.animation ? `placeholder-${block.props.animation}` : '',
                    ]
                        .filter(Boolean)
                        .join(' ')}
                >
                    <Placeholder.Button
                        data-content-edit-guide={runtime.authoring || undefined}
                        data-content-edit-static={runtime.authoring || undefined}
                        aria-hidden="true"
                        tabIndex={-1}
                        disabled
                        xs={block.props.xs}
                        sm={block.props.sm ?? undefined}
                        md={block.props.md ?? undefined}
                        lg={block.props.lg ?? undefined}
                        xl={block.props.xl ?? undefined}
                        xxl={block.props.xxl ?? undefined}
                        {...(block.props.variant === undefined
                            ? {}
                            : { variant: block.props.variant })}
                        {...(block.props.size == null ? {} : { size: block.props.size })}
                    />
                </div>
            );
}

function renderUtilitySpinner({block, shared, runtime}: Readonly<{block: Extract<BootstrapBlock, {type: 'Spinner'}>; shared: BlockSurface; runtime: ReturnType<typeof useContentRuntime>}>) {
    return (
                <Spinner
                    {...shared}
                    data-content-edit-static={runtime.authoring || undefined}
                    {...(block.props.animation === undefined
                        ? {}
                        : { animation: block.props.animation })}
                    {...(block.props.variant === undefined ? {} : { variant: block.props.variant })}
                    {...(block.props.size == null ? {} : { size: block.props.size })}
                    role="status"
                >
                    <span className="visually-hidden">{block.props.label}</span>
                </Spinner>
            );
}

type BlockSurface = HTMLAttributes<HTMLElement> &
    Readonly<{ ref?: (node: HTMLElement | null) => void }>;
type TextSurfaceElement = Extract<BootstrapBlock, { type: 'Text' }>['props']['element'];
type CardTextElement = NonNullable<Extract<BootstrapBlock, { type: 'CardTitle' }>['props']['element']>;
function cardTextElement(authoring: boolean, element: CardTextElement | undefined): { as?: CardTextElement | 'div' } {
    if (authoring) return { as: 'div' };
    return element === undefined ? {} : { as: element };
}
function authoringTextSurface(
    shared: BlockSurface,
    element: TextSurfaceElement,
    authoring: boolean,
): BlockSurface {
    if (!authoring) return shared;
    const headingLevel = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].indexOf(element) + 1;
    let typography = element === 'p' || element === 'lead' ? 'lesson-bootstrap-paragraph' : '';
    if (headingLevel > 0) typography = element;
    return {
        ...shared,
        className: [shared.className, typography].filter(Boolean).join(' '),
        role: headingLevel > 0 ? 'heading' : shared.role,
        'aria-level': headingLevel > 0 ? headingLevel : shared['aria-level'],
    };
}
function renderContentBlock({
    block,
    children,
    shared,
    className,
    runtime,
}: Readonly<{
    block: Extract<
        BootstrapBlock,
        {
            type:
                | 'Stack'
                | 'Divider'
                | 'Alert'
                | 'ContentList'
                | 'ContentListItem'
                | 'DescriptionList'
                | 'DescriptionTerm'
                | 'DescriptionDetails';
        }
    >;
    children: ReactNode;
    shared: BlockSurface;
    className: string;
    runtime: ReturnType<typeof useContentRuntime>;
}>) {
    switch (block.type) {
        case 'Stack':
            return (
                <Stack
                    {...shared}
                    {...(block.props.direction === undefined
                        ? {}
                        : { direction: block.props.direction })}
                    {...(block.props.gap === undefined ? {} : { gap: block.props.gap })}
                    style={{
                        ...shared.style,
                        ...stackLayoutStyle(block.props),
                    }}
                    className={`${className} lesson-responsive-stack justify-content-${block.props.justify} align-items-${block.props.align} ${block.props.wrap ? 'flex-wrap' : 'flex-nowrap'}`}
                >
                    {children}
                </Stack>
            );
        case 'Divider':
            return renderContentStructure({ block, children, shared, className, runtime });
        case 'Alert':
            return (
                <Alert
                    {...shared}
                    {...(block.props.variant === undefined ? {} : { variant: block.props.variant })}
                    dismissible={!runtime.authoring && (block.props.dismissible ?? false)}
                    show={runtime.authoring || (runtime.state[block.props.id]?.open ?? true)}
                    onClose={() => runtime.update(block.props.id, { open: false })}
                >
                    {children}
                </Alert>
            );
        case 'ContentList':
            return renderContentStructure({ block, children, shared, className, runtime });
        case 'ContentListItem':
            return renderContentStructure({ block, children, shared, className, runtime });
        case 'DescriptionList':
            return renderContentStructure({ block, children, shared, className, runtime });
        case 'DescriptionTerm':
            return renderContentStructure({ block, children, shared, className, runtime });
        case 'DescriptionDetails':
            return renderContentStructure({ block, children, shared, className, runtime });
    }
}
function renderLayoutBlock({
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
function renderTableBlock({
    block,
    children,
    shared,
    className,
}: Readonly<{
    block: Extract<
        BootstrapBlock,
        {
            type:
                | 'Table'
                | 'TableHead'
                | 'TableBody'
                | 'TableFoot'
                | 'TableRow'
                | 'TableHeader'
                | 'TableCell'
                | 'TableCaption';
        }
    >;
    children: ReactNode;
    shared: BlockSurface;
    className: string;
}>) {
    switch (block.type) {
        case 'Table':
            return renderTableElement({ block, children, shared, className });
        case 'TableHead':
            return <thead {...shared}>{children}</thead>;
        case 'TableBody':
            return <tbody {...shared}>{children}</tbody>;
        case 'TableFoot':
            return <tfoot {...shared}>{children}</tfoot>;
        case 'TableRow':
            return <tr {...shared}>{children}</tr>;
        case 'TableHeader':
            return (
                <th
                    {...shared}
                    scope={block.props.scope}
                    colSpan={block.props.colSpan}
                    rowSpan={block.props.rowSpan}
                >
                    {children}
                </th>
            );
        case 'TableCell':
            return (
                <td {...shared} colSpan={block.props.colSpan} rowSpan={block.props.rowSpan}>
                    {children}
                </td>
            );
        case 'TableCaption':
            return <caption {...shared}>{children}</caption>;
    }
}
function renderIndicatorBlock({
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
function renderCardBlock({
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

function imageFitClass(
    fit: Extract<BootstrapBlock, { type: 'CardImage' }>['props']['objectFit'],
): string {
    return fit ? `object-fit-${fit}` : '';
}

type RenderBlockProps<Block extends BootstrapBlock> = Readonly<{
    block: Block;
    children: ReactNode;
    shared: BlockSurface;
    className: string;
    runtime: ReturnType<typeof useContentRuntime>;
}>;

function renderContentStructure({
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

type TableBlockProps<Block extends BootstrapBlock> = Readonly<{
    block: Block;
    children: ReactNode;
    shared: BlockSurface;
    className: string;
}>;

function renderTableElement({
    block,
    children,
    shared,
    className,
}: TableBlockProps<Extract<BootstrapBlock, { type: 'Table' }>>) {
    return (
        <Table
            {...shared}
            striped={block.props.stripedColumns ? 'columns' : (block.props.striped ?? false)}
            {...(block.props.compact ? { size: 'sm' } : {})}
            {...(block.props.borderless == null ? {} : { borderless: block.props.borderless })}
            {...(block.props.variant == null ? {} : { variant: block.props.variant })}
            className={`${className} ${block.props.captionTop ? 'caption-top' : ''}`}
            {...(block.props.bordered === undefined ? {} : { bordered: block.props.bordered })}
            {...(block.props.hover === undefined ? {} : { hover: block.props.hover })}
            responsive={block.props.responsive ? (block.props.responsiveBreakpoint ?? true) : false}
        >
            {children}
        </Table>
    );
}

function renderBadgeBlock({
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

function renderListGroupBlock({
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
