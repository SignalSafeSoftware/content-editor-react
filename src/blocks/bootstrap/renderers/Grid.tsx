import { type HTMLAttributes, type ReactNode } from 'react';
import {
    Col,
    Row
} from 'react-bootstrap';
import {
    columnLayoutStyle,
    rowLayoutClassName,
    rowLayoutStyle
} from '../../../document/appearance/responsiveLayout';
import { slideAppearance, spacingStyles } from '../../../document/appearance/slideAppearance';
import { useContentRuntime } from '../../../runtime/ContentRuntime';
import type { BootstrapBlock } from '.././bootstrapRegistry';

export function renderGridBlock({block, children, surfaceProps, elementRef, runtime}: Readonly<{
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
