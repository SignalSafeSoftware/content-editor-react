import {
    type ReactNode
} from 'react';
import {
    Button,
    OverlayTrigger,
    Popover,
    Tooltip,
    type OverlayTriggerProps
} from 'react-bootstrap';
import { BootstrapProgressBlock } from '.././BootstrapProgressGroup';
import type { BlockSurface, InteractiveBlock, InteractiveRuntime } from './contracts';
import { CANVAS_OVERLAY_POSITION, useOverlayPalette } from './Palette';
export function renderHintBlock({
    block,
    children,
    shared,
    runtime,
    controlId,
    palette,
    container,
}: Readonly<{
    block: Extract<InteractiveBlock, { type: 'Tooltip' | 'Popover' | 'Progress' }>;
    children: ReactNode;
    shared: BlockSurface;
    runtime: InteractiveRuntime;
    controlId: string;
    palette: Omit<ReturnType<typeof useOverlayPalette>, 'container'>;
    container: HTMLElement | null;
}>) {
    switch (block.type) {
        case 'Tooltip':
        case 'Popover': {
            const placement = overlayPlacement(block.props.placement);
            const overlay = hintOverlay(block, palette, controlId);
            if (block.props.triggerText)
                return (
                    <OverlayTrigger
                        popperConfig={CANVAS_OVERLAY_POSITION}
                        container={container}
                        trigger={hintTrigger(block.type)}
                        {...(placement === undefined ? {} : { placement: placement })}
                        overlay={overlay}
                        rootClose
                    >
                        <Button
                            {...shared}
                            data-puck-overlay-portal={runtime.authoring || undefined}
                            variant="secondary"
                        >
                            {block.props.triggerText}
                        </Button>
                    </OverlayTrigger>
                );
            if (runtime.authoring)
                return (
                    <div {...shared}>
                        {children}
                        <small data-content-edit-guide>{block.props.text}</small>
                    </div>
                );
            return (
                <div {...shared}>
                    {children}
                    <OverlayTrigger
                        key={runtime.revision}
                        container={container}
                        popperConfig={CANVAS_OVERLAY_POSITION}
                        trigger={hintTrigger(block.type)}
                        rootClose
                        {...(placement === undefined ? {} : { placement: placement })}
                        overlay={overlay}
                    >
                        <Button variant="link">
                            {block.type === 'Popover'
                                ? block.props.title || 'More information'
                                : 'More information'}
                        </Button>
                    </OverlayTrigger>
                </div>
            );
        }
        case 'Progress':
            return <BootstrapProgressBlock block={block} shared={shared} />;
    }
}

export function overlayPlacement(placement: 'top' | 'bottom' | 'start' | 'end' | undefined) {
    if (placement === 'start') return 'left';
    if (placement === 'end') return 'right';
    return placement;
}

export function hintOverlay(
    block: Extract<InteractiveBlock, { type: 'Tooltip' | 'Popover' }>,
    palette: Omit<ReturnType<typeof useOverlayPalette>, 'container'>,
    controlId: string,
) {
    return block.type === 'Tooltip' ? (
        <Tooltip {...palette} id={`${controlId}-hint`}>
            {block.props.text}
        </Tooltip>
    ) : (
        <Popover {...palette} id={`${controlId}-hint`}>
            <Popover.Header>{block.props.title}</Popover.Header>
            <Popover.Body>{block.props.text}</Popover.Body>
        </Popover>
    );
}

export function hintTrigger(type: 'Tooltip' | 'Popover'): NonNullable<OverlayTriggerProps['trigger']> {
    return type === 'Tooltip' ? ['hover', 'focus'] : ['click'];
}
