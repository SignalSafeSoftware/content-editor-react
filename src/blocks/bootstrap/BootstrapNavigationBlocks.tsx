import { type HTMLAttributes, type ReactNode } from 'react';
import {
    Container,
    Dropdown,
    Form,
    InputGroup,
    Nav,
    Navbar,
    Pagination,
    Tab,
} from 'react-bootstrap';
import { BootstrapInlineText, safeBootstrapUrl } from '../../rich-text/BootstrapInlineText';
import { useContentRuntime } from '../../runtime/ContentRuntime';
import { BootstrapProgressGroup } from './BootstrapProgressGroup';
import type { BootstrapBlock } from './bootstrapRegistry';

export const NAVIGATION_BLOCK_TYPES = [
    'FormLabel',
    'TabContainer',
    'TabContent',
    'TabPane',
    'Navbar',
    'NavbarBrand',
    'NavbarToggle',
    'NavbarCollapse',
    'Nav',
    'NavLink',
    'Pagination',
    'PaginationItem',
    'InputGroup',
    'InputGroupText',
    'ProgressGroup',
    'DropdownDivider',
    'DropdownHeader',
] as const;
type NavigationBlock = Extract<BootstrapBlock, { type: (typeof NAVIGATION_BLOCK_TYPES)[number] }>;
export function isNavigationBlock(block: BootstrapBlock): block is NavigationBlock {
    const types: readonly BootstrapBlock['type'][] = NAVIGATION_BLOCK_TYPES;
    return types.includes(block.type);
}
export function BootstrapNavigationBlock({
    block,
    children,
    shared: surface,
}: Readonly<{
    block: NavigationBlock;
    children: ReactNode;
    shared: HTMLAttributes<HTMLElement>;
}>) {
    const { onSelect: _onSelect, ...shared } = surface;
    const runtime = useContentRuntime();
    switch (block.type) {
        case 'FormLabel': {
            const htmlFor = block.props.htmlFor
                ? `${runtime.scopeId}-${block.props.htmlFor}`
                : undefined;
            return (
                <Form.Label
                    {...shared}
                    {...(block.props.cssClasses?.split(' ').includes('col-form-label')
                        ? { column: true as const }
                        : {})}
                    {...(htmlFor === undefined ? {} : { htmlFor })}
                >
                    {children ?? (
                        <BootstrapInlineText text={block.props.text} format={block.props.format} />
                    )}
                </Form.Label>
            );
        }
        case 'TabContainer': {
            const activeKey =
                runtime.state[block.props.id]?.selected ?? block.props.defaultActiveKey;
            return (
                <Tab.Container
                    {...(activeKey === undefined ? {} : { activeKey })}
                    onSelect={(key) => {
                        if (key !== null) runtime.update(block.props.id, { selected: key });
                    }}
                >
                    <div {...shared}>{children}</div>
                </Tab.Container>
            );
        }
        case 'TabContent':
            return <Tab.Content {...shared}>{children}</Tab.Content>;
        case 'TabPane':
            return (
                <Tab.Pane {...shared} eventKey={block.props.eventKey}>
                    {children}
                </Tab.Pane>
            );
        case 'Navbar':
            return renderNavbarBlock({ block, children, shared, runtime });
        case 'NavbarBrand':
            return renderNavbarBlock({ block, children, shared, runtime });
        case 'NavbarToggle':
            return renderNavbarBlock({ block, children, shared, runtime });
        case 'NavbarCollapse':
            return renderNavbarBlock({ block, children, shared, runtime });
        case 'Nav':
            return renderNavBlock({ block, children, shared, runtime });
        case 'NavLink':
            return renderNavBlock({ block, children, shared, runtime });
        case 'Pagination':
            return renderPaginationBlock({ block, children, shared, runtime });
        case 'PaginationItem':
            return renderPaginationBlock({ block, children, shared, runtime });
        case 'InputGroup':
            return (
                <InputGroup
                    {...shared}
                    {...(block.props.size == null ? {} : { size: block.props.size })}
                >
                    {children}
                </InputGroup>
            );
        case 'InputGroupText':
            return (
                <InputGroup.Text {...shared}>
                    {children ?? (
                        <BootstrapInlineText text={block.props.text} format={block.props.format} />
                    )}
                </InputGroup.Text>
            );
        case 'ProgressGroup':
            return <BootstrapProgressGroup {...shared}>{children}</BootstrapProgressGroup>;
        case 'DropdownDivider':
            return <Dropdown.Divider {...shared} />;
        case 'DropdownHeader':
            return (
                <Dropdown.Header {...shared}>
                    {children ?? (
                        <BootstrapInlineText text={block.props.text} format={block.props.format} />
                    )}
                </Dropdown.Header>
            );
    }
}

type NavigationRenderProps<Block extends NavigationBlock> = Readonly<{
    block: Block;
    children: ReactNode;
    shared: Omit<HTMLAttributes<HTMLElement>, 'onSelect'>;
    runtime: ReturnType<typeof useContentRuntime>;
}>;

function renderNavbarBlock({
    block,
    children,
    shared,
    runtime,
}: NavigationRenderProps<
    Extract<NavigationBlock, { type: 'Navbar' | 'NavbarBrand' | 'NavbarToggle' | 'NavbarCollapse' }>
>) {
    switch (block.type) {
        case 'Navbar':
            return (
                <Navbar
                    {...shared}
                    {...(block.props.expand === undefined ? {} : { expand: block.props.expand })}
                >
                    <Container fluid>{children}</Container>
                </Navbar>
            );
        case 'NavbarBrand': {
            const href = safeBootstrapUrl(block.props.href ?? '#');
            return (
                <Navbar.Brand {...shared} {...(href === undefined ? {} : { href })}>
                    {children ?? block.props.text}
                </Navbar.Brand>
            );
        }
        case 'NavbarToggle':
            return (
                <Navbar.Toggle
                    {...shared}
                    data-puck-overlay-portal={runtime.authoring || undefined}
                    aria-label="Toggle navigation"
                />
            );
        case 'NavbarCollapse':
            return (
                <Navbar.Collapse {...shared} className={shared.className ?? ''}>
                    {children}
                </Navbar.Collapse>
            );
    }
}

function renderNavBlock({
    block,
    children,
    shared,
    runtime,
}: NavigationRenderProps<Extract<NavigationBlock, { type: 'Nav' | 'NavLink' }>>) {
    switch (block.type) {
        case 'Nav':
            return (
                <Nav
                    {...shared}
                    {...(block.props.variant == null ? {} : { variant: block.props.variant })}
                    {...(block.props.defaultActiveKey
                        ? { defaultActiveKey: block.props.defaultActiveKey }
                        : {})}
                    className={[
                        shared.className,
                        block.props.navbar ? 'navbar-nav' : '',
                        block.props.vertical ? 'flex-column' : '',
                    ]
                        .filter(Boolean)
                        .join(' ')}
                >
                    {children}
                </Nav>
            );
        case 'NavLink': {
            const href = safeBootstrapUrl(block.props.href ?? '#');
            return (
                <Nav.Link
                    {...shared}
                    data-puck-overlay-portal={runtime.authoring || undefined}
                    eventKey={block.props.eventKey ?? block.props.id}
                    {...(block.props.disabled === undefined
                        ? {}
                        : { disabled: block.props.disabled })}
                    {...(href === undefined ? {} : { href })}
                    onClick={(event) => {
                        if (block.props.href === '#') event.preventDefault();
                    }}
                >
                    {children ?? block.props.text}
                </Nav.Link>
            );
        }
    }
}

function renderPaginationBlock({
    block,
    children,
    shared,
}: NavigationRenderProps<Extract<NavigationBlock, { type: 'Pagination' | 'PaginationItem' }>>) {
    switch (block.type) {
        case 'Pagination':
            return (
                <Pagination
                    {...shared}
                    {...(block.props.size == null ? {} : { size: block.props.size })}
                >
                    {children}
                </Pagination>
            );
        case 'PaginationItem':
            return (
                <Pagination.Item
                    {...shared}
                    {...(block.props.active === undefined ? {} : { active: block.props.active })}
                    {...(block.props.disabled === undefined
                        ? {}
                        : { disabled: block.props.disabled })}
                    onClick={(event) => event.preventDefault()}
                >
                    {children ?? block.props.text}
                </Pagination.Item>
            );
    }
}
