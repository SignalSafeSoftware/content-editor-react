import { type HTMLAttributes, type ReactNode } from 'react';
import { spacingStyles } from '../../document/appearance/slideAppearance';
import { useContentRuntime } from '../../runtime/ContentRuntime';
import { BootstrapNavigationBlock, isNavigationBlock } from './BootstrapNavigationBlocks';
import type { BootstrapBlock } from './bootstrapRegistry';
import { ContentImage } from './ContentImage';
import { InteractiveBootstrapBlock, isInteractiveBlock } from './InteractiveBootstrapBlocks';
import { renderCardBlock } from './renderers/Cards';
import { renderGridBlock } from './renderers/Grid';
import { renderIndicatorBlock } from './renderers/Indicators';
import { renderLayoutBlock } from './renderers/Layout';
import { blockClassName } from './renderers/Surface';
import { renderTableBlock } from './renderers/Table';
import { renderContentBlock } from './renderers/Text';
import { renderUtilityCloseButton, renderUtilityPlaceholder, renderUtilityPlaceholderButton, renderUtilitySpinner } from './renderers/Utilities';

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
