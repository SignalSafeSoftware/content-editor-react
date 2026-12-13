import { type ReactNode } from 'react';
import {
    Alert,
    Stack
} from 'react-bootstrap';
import {
    stackLayoutStyle
} from '../../../document/appearance/responsiveLayout';
import { useContentRuntime } from '../../../runtime/ContentRuntime';
import type { BootstrapBlock } from '.././bootstrapRegistry';
import type { BlockSurface, CardTextElement, TextSurfaceElement } from './contracts';
import { renderContentStructure } from './Structure';
export function authoringTextSurface(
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

export function cardTextElement(authoring: boolean, element: CardTextElement | undefined): { as?: CardTextElement | 'div' } {
    if (authoring) return { as: 'div' };
    return element === undefined ? {} : { as: element };
}

export function renderContentBlock({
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
