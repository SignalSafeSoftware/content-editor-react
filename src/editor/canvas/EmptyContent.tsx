import type { ButtonHTMLAttributes } from 'react';
import { bootstrapBlockDefinition, type BootstrapBlockType } from '../../blocks/bootstrap/bootstrapRegistry';

/** One insertion guide with valid native markup for each empty container. */
export function EmptyContent({ type, onClick, onPointerDown, className = '', ...props }: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> & {type: BootstrapBlockType}) {
    const button = <button {...props} type="button" className={`content-empty-component ${className}`}
        data-puck-overlay-portal="true"
        onPointerDown={event => { event.stopPropagation(); onPointerDown?.(event); }}
        onClick={event => { event.stopPropagation(); onClick?.(event); }}>Add content to {bootstrapBlockDefinition(type).label}</button>;
    switch (type) {
        case 'Table': return <caption>{button}</caption>;
        case 'TableHead': case 'TableBody': case 'TableFoot': return <tr><td>{button}</td></tr>;
        case 'TableRow': return <td>{button}</td>;
        case 'Row': return <div className="col-12">{button}</div>;
        case 'ContentList': case 'ListGroup': return <li className="list-unstyled">{button}</li>;
        case 'DescriptionList': return <dd>{button}</dd>;
        default: return button;
    }
}
