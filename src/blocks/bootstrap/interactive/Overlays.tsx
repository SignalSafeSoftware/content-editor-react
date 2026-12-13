import {
    type ReactNode
} from 'react';
import {
    Button,
    ButtonGroup,
    Dropdown,
    Modal,
    Nav,
    Offcanvas,
    Toast
} from 'react-bootstrap';
import { ReadableDropdownSurface } from '../../../appearance/contrast/ReadableDropdownSurface';
import { ReadableDropdownToggle } from '../../../appearance/contrast/ReadableDropdownToggle';
import type { BlockSurface, InteractiveBlock, InteractiveRuntime, OverlayBlockProps } from './contracts';
import { CANVAS_OVERLAY_POSITION, useOverlayPalette } from './Palette';
export function renderOverlayBlock({
    block,
    children,
    shared: surface,
    runtime,
    controlId,
    open,
    close,
    palette,
    container,
}: Readonly<{
    block: Extract<InteractiveBlock, { type: 'Modal' | 'Offcanvas' | 'Dropdown' | 'Toast' }>;
    children: ReactNode;
    shared: BlockSurface;
    runtime: InteractiveRuntime;
    controlId: string;
    palette: Omit<ReturnType<typeof useOverlayPalette>, 'container'>;
    container: HTMLElement | null;
    open: boolean | undefined;
    close: () => void;
}>) {
    const { onSelect: _onSelect, ...shared } = surface;
    switch (block.type) {
        case 'Modal':
            return renderModalBlock({
                block,
                children,
                shared,
                runtime,
                controlId,
                open,
                close,
                palette,
                container,
            });
        case 'Offcanvas':
            return renderOffcanvasBlock({
                block,
                children,
                shared,
                runtime,
                controlId,
                open,
                close,
                palette,
                container,
            });
        case 'Dropdown':
            return renderDropdownBlock({
                block,
                children,
                shared,
                runtime,
                controlId,
                open,
                close,
                palette,
                container,
            });
        case 'Toast':
            return renderToastBlock({
                block,
                children,
                shared,
                runtime,
                controlId,
                open,
                close,
                palette,
                container,
            });
    }
}

export function renderModalBlock({
    block,
    children,
    shared,
    runtime,
    controlId,
    open,
    close,
    palette,
    container,
}: OverlayBlockProps<Extract<InteractiveBlock, { type: 'Modal' }>>) {
    if (block.props.inline)
        return (
            <div {...shared} className={`${shared.className ?? ''} modal-static`}>
                <Modal.Dialog>
                    <Modal.Header
                        {...(block.props.closeButton === undefined
                            ? {}
                            : { closeButton: block.props.closeButton })}
                        data-content-edit-guide={runtime.authoring || undefined}
                    >
                        <Modal.Title as="h5">{block.props.title}</Modal.Title>
                    </Modal.Header>
                    {children}
                </Modal.Dialog>
            </div>
        );
    if (runtime.authoring)
        return (
            <section {...shared} aria-label={block.props.title}>
                <h3 className="h6" data-content-edit-guide>
                    {block.props.title}
                </h3>
                {children}
            </section>
        );
    return (
        <Modal
            container={container}
            {...palette}
            className={`lesson-slides ${palette.className}`}
            {...(open === undefined ? {} : { show: open })}
            onHide={close}
            {...(block.props.size && block.props.size !== 'fullscreen'
                ? { size: block.props.size }
                : {})}
            {...(block.props.size === 'fullscreen' ? { fullscreen: true as const } : {})}
            {...(block.props.centered === undefined ? {} : { centered: block.props.centered })}
            {...(block.props.scrollable === undefined
                ? {}
                : { scrollable: block.props.scrollable })}
            aria-labelledby={`${controlId}-title`}
        >
            <Modal.Header
                {...(block.props.closeButton === undefined
                    ? {}
                    : { closeButton: block.props.closeButton })}
                data-content-edit-guide={runtime.authoring || undefined}
            >
                <Modal.Title id={`${controlId}-title`}>{block.props.title}</Modal.Title>
            </Modal.Header>
            <Modal.Body {...shared} className={`${shared.className ?? ''} lesson-slide`}>
                {children}
            </Modal.Body>
        </Modal>
    );
}

export function renderOffcanvasBlock({
    block,
    children,
    shared,
    runtime,
    controlId,
    open,
    close,
    palette,
    container,
}: OverlayBlockProps<Extract<InteractiveBlock, { type: 'Offcanvas' }>>) {
    if (runtime.authoring)
        return (
            <section {...shared} aria-label={block.props.title}>
                <h3 className="h6" data-content-edit-guide>
                    {block.props.title}
                </h3>
                {children}
            </section>
        );
    return (
        <Offcanvas
            container={container}
            {...palette}
            className={`lesson-slides ${palette.className}`}
            show={open}
            onHide={close}
            {...(block.props.placement === undefined ? {} : { placement: block.props.placement })}
            backdrop={block.props.backdrop}
            aria-labelledby={`${controlId}-title`}
        >
            <Offcanvas.Header
                {...(block.props.closeButton === undefined
                    ? {}
                    : { closeButton: block.props.closeButton })}
            >
                <Offcanvas.Title id={`${controlId}-title`}>{block.props.title}</Offcanvas.Title>
            </Offcanvas.Header>
            <Offcanvas.Body {...shared} className={`${shared.className ?? ''} lesson-slide`}>
                {children}
            </Offcanvas.Body>
        </Offcanvas>
    );
}

export function renderDropdownBlock({
    block,
    children,
    shared,
    runtime,
    controlId,
    open,
}: OverlayBlockProps<Extract<InteractiveBlock, { type: 'Dropdown' }>>) {
    return (
        <Dropdown
            key={runtime.revision}
            {...shared}
            data-content-edit-guide-root={runtime.authoring || undefined}
            as={block.props.split ? ButtonGroup : 'div'}
            className={`${shared.className ?? ''}${block.props.nav ? ' nav-item' : ''}`}

            {...(open === undefined ? {} : { show: open })}
            onToggle={(show) => runtime.update(block.props.id, { open: show })}
        >
            {block.props.split && (
                <Button
                    data-content-edit-guide={runtime.authoring || undefined}
                    {...(block.props.variant === undefined ? {} : { variant: block.props.variant })}
                    {...(block.props.size == null ? {} : { size: block.props.size })}
                >
                    {block.props.text}
                </Button>
            )}
            <Dropdown.Toggle
                as={block.props.nav ? Nav.Link : ReadableDropdownToggle}
                id={controlId}
                {...(block.props.split == null ? {} : { split: block.props.split })}
                {...(block.props.variant === undefined ? {} : { variant: block.props.variant })}
                {...(block.props.size == null ? {} : { size: block.props.size })}
                aria-label={
                    block.props.split ? 'Toggle dropdown' : block.props.text || 'Toggle options'
                }
                data-puck-overlay-portal={runtime.authoring || undefined}
                data-content-edit-guide={runtime.authoring || undefined}
                onClickCapture={(event) => {
                    if (runtime.authoring) {
                        event.preventDefault();
                        event.stopPropagation();
                        runtime.update(block.props.id, { open: !open });
                    }
                }}
                onPointerDownCapture={(event) => {
                    if (runtime.authoring) event.stopPropagation();
                }}
                onKeyDownCapture={(event) => {
                    if (runtime.authoring && (event.key === ' ' || event.key === 'Enter')) {
                        event.preventDefault();
                        event.stopPropagation();
                        runtime.update(block.props.id, { open: !open });
                    }
                }}
            >
                {block.props.split ? (
                    <span className="visually-hidden">Toggle dropdown</span>
                ) : (
                    block.props.text
                )}
            </Dropdown.Toggle>
            <Dropdown.Menu
                as={ReadableDropdownSurface}
                renderOnMount
                popperConfig={CANVAS_OVERLAY_POSITION}
            >
                {children}
            </Dropdown.Menu>
        </Dropdown>
    );
}

export function renderToastBlock({
    block,
    children,
    shared,
    runtime,
    open,
    close,
}: OverlayBlockProps<Extract<InteractiveBlock, { type: 'Toast' }>>) {
    return (
        <Toast
            {...shared}
            show={runtime.authoring || (open ?? false)}
            onClose={close}
            autohide={
                !runtime.authoring && runtime.playbackActive && (block.props.autohide ?? false)
            }
            {...(block.props.delay === undefined ? {} : { delay: block.props.delay })}
        >
            <Toast.Header
                closeButton={!runtime.authoring}
                data-content-edit-guide={runtime.authoring || undefined}
            >
                <strong className="me-auto">{block.props.title}</strong>
                {block.props.subtitle && <small>{block.props.subtitle}</small>}
            </Toast.Header>
            <Toast.Body>{children}</Toast.Body>
        </Toast>
    );
}
