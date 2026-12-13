import { type ReactNode } from 'react';
import {
    Table
} from 'react-bootstrap';
import type { BootstrapBlock } from '.././bootstrapRegistry';
import type { BlockSurface, TableBlockProps } from './contracts';

export function renderTableBlock({
    block,
    children,
    shared,
    className,
}: Readonly<{
    block: Extract<
        BootstrapBlock,
        {
            type:
                | 'Table'
                | 'TableHead'
                | 'TableBody'
                | 'TableFoot'
                | 'TableRow'
                | 'TableHeader'
                | 'TableCell'
                | 'TableCaption';
        }
    >;
    children: ReactNode;
    shared: BlockSurface;
    className: string;
}>) {
    switch (block.type) {
        case 'Table':
            return renderTableElement({ block, children, shared, className });
        case 'TableHead':
            return <thead {...shared}>{children}</thead>;
        case 'TableBody':
            return <tbody {...shared}>{children}</tbody>;
        case 'TableFoot':
            return <tfoot {...shared}>{children}</tfoot>;
        case 'TableRow':
            return <tr {...shared}>{children}</tr>;
        case 'TableHeader':
            return (
                <th
                    {...shared}
                    scope={block.props.scope}
                    colSpan={block.props.colSpan}
                    rowSpan={block.props.rowSpan}
                >
                    {children}
                </th>
            );
        case 'TableCell':
            return (
                <td {...shared} colSpan={block.props.colSpan} rowSpan={block.props.rowSpan}>
                    {children}
                </td>
            );
        case 'TableCaption':
            return <caption {...shared}>{children}</caption>;
    }
}

export function renderTableElement({
    block,
    children,
    shared,
    className,
}: TableBlockProps<Extract<BootstrapBlock, { type: 'Table' }>>) {
    return (
        <Table
            {...shared}
            striped={block.props.stripedColumns ? 'columns' : (block.props.striped ?? false)}
            {...(block.props.compact ? { size: 'sm' } : {})}
            {...(block.props.borderless == null ? {} : { borderless: block.props.borderless })}
            {...(block.props.variant == null ? {} : { variant: block.props.variant })}
            className={`${className} ${block.props.captionTop ? 'caption-top' : ''}`}
            {...(block.props.bordered === undefined ? {} : { bordered: block.props.bordered })}
            {...(block.props.hover === undefined ? {} : { hover: block.props.hover })}
            responsive={block.props.responsive ? (block.props.responsiveBreakpoint ?? true) : false}
        >
            {children}
        </Table>
    );
}
