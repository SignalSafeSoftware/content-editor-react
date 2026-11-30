import { BootstrapProgressGroup } from './BootstrapProgressGroup';
import { useContentRuntime } from './ContentRuntime';
import { type HTMLAttributes, type ReactNode } from 'react';
import { Navbar, Nav, Tab, Container, Form, Pagination, InputGroup, Dropdown } from 'react-bootstrap';
import { BootstrapInlineText, safeBootstrapUrl } from './BootstrapInlineText';
import type { BootstrapBlock } from './bootstrapRegistry';

export const NAVIGATION_BLOCK_TYPES = ['FormLabel', 'TabContainer', 'TabContent', 'TabPane', 'Navbar', 'NavbarBrand', 'NavbarToggle', 'NavbarCollapse', 'Nav', 'NavLink', 'Pagination', 'PaginationItem', 'InputGroup', 'InputGroupText', 'ProgressGroup', 'DropdownDivider', 'DropdownHeader'] as const;
type NavigationBlock = Extract<BootstrapBlock, { type: typeof NAVIGATION_BLOCK_TYPES[number] }>;
export function isNavigationBlock(block: BootstrapBlock): block is NavigationBlock {
    return NAVIGATION_BLOCK_TYPES.some(type => type === block.type);
}
export function BootstrapNavigationBlock({ block, children, shared }: Readonly<{
    block: NavigationBlock; children: ReactNode; shared: HTMLAttributes<HTMLElement>;
}>) {
    const runtime = useContentRuntime();
    switch (block.type) {
        case 'FormLabel': return <Form.Label {...shared} column={block.props.cssClasses?.split(' ').includes('col-form-label') || undefined} htmlFor={block.props.htmlFor ? `${runtime.scopeId}-${block.props.htmlFor}` : undefined}>{children ?? <BootstrapInlineText text={block.props.text} format={block.props.format} />}</Form.Label>;
        case 'TabContainer': return <Tab.Container activeKey={runtime.state[block.props.id]?.selected ?? block.props.defaultActiveKey} onSelect={key => { if (key !== null) runtime.update(block.props.id, { selected: key }); }}><div {...shared}>{children}</div></Tab.Container>;
        case 'TabContent': return <Tab.Content {...shared}>{children}</Tab.Content>;
        case 'TabPane': return <Tab.Pane {...shared} eventKey={block.props.eventKey}>{children}</Tab.Pane>;
        case 'Navbar': return <Navbar {...shared} onSelect={undefined} onToggle={undefined} expand={block.props.expand}><Container fluid>{children}</Container></Navbar>;
        case 'NavbarBrand': return <Navbar.Brand {...shared} href={safeBootstrapUrl(block.props.href ?? "#")}>{children ?? block.props.text}</Navbar.Brand>;
        case 'NavbarToggle': return <Navbar.Toggle {...shared} data-puck-overlay-portal={runtime.authoring || undefined} aria-label="Toggle navigation" />;
        case 'NavbarCollapse': return <Navbar.Collapse {...shared}>{children}</Navbar.Collapse>;
        case 'Nav': return <Nav {...shared} onSelect={undefined} variant={block.props.variant ?? undefined} defaultActiveKey={block.props.defaultActiveKey || undefined} className={[shared.className, block.props.navbar ? 'navbar-nav' : '', block.props.vertical ? 'flex-column' : ''].filter(Boolean).join(' ')}>{children}</Nav>;
        case 'NavLink': return <Nav.Link {...shared} data-puck-overlay-portal={runtime.authoring || undefined} eventKey={block.props.eventKey ?? block.props.id} disabled={block.props.disabled} href={safeBootstrapUrl(block.props.href ?? "#")} onClick={event => { if (block.props.href === '#') event.preventDefault(); }}>{children ?? block.props.text}</Nav.Link>;
        case 'Pagination': return <Pagination {...shared} size={block.props.size ?? undefined}>{children}</Pagination>;
        case 'PaginationItem': return <Pagination.Item {...shared} active={block.props.active} disabled={block.props.disabled} onClick={event => event.preventDefault()}>{children ?? block.props.text}</Pagination.Item>;
        case 'InputGroup': return <InputGroup {...shared} size={block.props.size ?? undefined}>{children}</InputGroup>;
        case 'InputGroupText': return <InputGroup.Text {...shared}>{children ?? <BootstrapInlineText text={block.props.text} format={block.props.format} />}</InputGroup.Text>;
        case 'ProgressGroup': return <BootstrapProgressGroup {...shared}>{children}</BootstrapProgressGroup>;
        case 'DropdownDivider': return <Dropdown.Divider {...shared} />;
        case 'DropdownHeader': return <Dropdown.Header {...shared}>{children ?? <BootstrapInlineText text={block.props.text} format={block.props.format} />}</Dropdown.Header>;
    }
}
