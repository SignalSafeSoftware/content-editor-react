import {
    type ReactNode
} from 'react';
import {
    Button,
    ButtonGroup,
    Dropdown
} from 'react-bootstrap';
import { safeBootstrapUrl } from '../../../rich-text/BootstrapInlineText';
import type { BlockSurface, InteractiveBlock, InteractiveRuntime } from './contracts';

export function blockActionProps(
    props: Extract<InteractiveBlock, { type: 'Button' | 'DropdownItem' }>['props'],
    runtime: InteractiveRuntime,
) {
    const href =
        !runtime.authoring && props.action === 'link'
            ? safeBootstrapUrl(props.href ?? '')
            : undefined;
    return {
        disabled: props.disabled || runtime.canExecute?.(props) === false,
        onClick: () => runtime.execute(props),
        'aria-controls': props.targetId ? `${runtime.scopeId}-${props.targetId}` : undefined,
        'aria-expanded':
            props.targetId && ['toggle', 'show', 'hide'].includes(props.action ?? 'none')
                ? (runtime.state[props.targetId]?.open ?? false)
                : undefined,
        ...(href === undefined ? {} : { href }),
        target: props.newWindow ? '_blank' : undefined,
        rel: props.newWindow ? 'noopener noreferrer' : undefined,
    };
}

export function renderActionBlock({
    block,
    children,
    shared,
    runtime,
    open,
}: Readonly<{
    block: Extract<
        InteractiveBlock,
        { type: 'Button' | 'DropdownItem' | 'ButtonGroup' | 'Reveal' }
    >;
    children: ReactNode;
    shared: BlockSurface;
    runtime: InteractiveRuntime;
    open: boolean | undefined;
}>) {
    switch (block.type) {
        case 'Button':
        case 'DropdownItem': {
            const props = block.props;
            const actionProps = blockActionProps(props, runtime);
            if (block.type === 'DropdownItem')
                return (
                    <Dropdown.Item
                        {...shared}
                        {...actionProps}
                        {...(block.type === 'DropdownItem' && block.props.eventKey != null
                            ? { eventKey: block.props.eventKey }
                            : {})}
                    >
                        {props.text}
                    </Dropdown.Item>
                );
            return (
                <Button
                    {...shared}
                    {...actionProps}
                    variant={`${props.outline ? 'outline-' : ''}${props.variant}`}
                    {...(props.size == null ? {} : { size: props.size })}
                    active={props.active ?? false}
                >
                    {props.text}
                </Button>
            );
        }
        case 'ButtonGroup':
            return (
                <ButtonGroup
                    {...shared}
                    {...(block.props.vertical === undefined
                        ? {}
                        : { vertical: block.props.vertical })}
                    {...(block.props.size == null ? {} : { size: block.props.size })}
                    aria-label={block.props.ariaLabel ?? undefined}
                >
                    {children}
                </ButtonGroup>
            );
        case 'Reveal':
            return (
                <div {...shared} hidden={!runtime.authoring && !open}>
                    {children}
                </div>
            );
    }
}
