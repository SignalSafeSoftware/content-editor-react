import {
    CloseButton,
    Placeholder,
    Spinner
} from 'react-bootstrap';
import { useContentRuntime } from '../../../runtime/ContentRuntime';
import type { BootstrapBlock } from '.././bootstrapRegistry';
import type { BlockSurface } from './contracts';

export function renderUtilityCloseButton({block, shared, runtime}: Readonly<{block: Extract<BootstrapBlock, {type: 'CloseButton'}>; shared: BlockSurface; runtime: ReturnType<typeof useContentRuntime>}>) {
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

export function renderUtilityPlaceholder({block, shared, runtime, className}: Readonly<{block: Extract<BootstrapBlock, {type: 'Placeholder'}>; shared: BlockSurface; runtime: ReturnType<typeof useContentRuntime>; className: string}>) {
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

export function renderUtilityPlaceholderButton({block, shared, runtime, className}: Readonly<{block: Extract<BootstrapBlock, {type: 'PlaceholderButton'}>; shared: BlockSurface; runtime: ReturnType<typeof useContentRuntime>; className: string}>) {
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

export function renderUtilitySpinner({block, shared, runtime}: Readonly<{block: Extract<BootstrapBlock, {type: 'Spinner'}>; shared: BlockSurface; runtime: ReturnType<typeof useContentRuntime>}>) {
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
