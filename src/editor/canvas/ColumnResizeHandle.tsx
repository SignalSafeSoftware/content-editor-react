import { useLayoutEffect, useRef, useState } from 'react';
import type { ContentBlock } from '../../document/contentModel';
const GRID_UNITS = 12;
export function resizeColumns<Data extends { content: ContentBlock[] }>(
    data: Data,
    leftId: string,
    rightId: string,
    width: number
): Data {
    const left = data.content.find((block) => block.props.id === leftId);
    const right = data.content.find((block) => block.props.id === rightId);
    if (
        left?.type !== 'Column' ||
        right?.type !== 'Column' ||
        left.props.parentId !== right.props.parentId
    )
        return data;
    const total = left.props.width + right.props.width;
    if (total > GRID_UNITS) return data;
    const next = Math.max(1, Math.min(total - 1, Math.round(width)));
    return {
        ...data,
        content: data.content.map((block) => {
            if (block === left) return { ...left, props: { ...left.props, width: next } };
            if (block === right)
                return { ...right, props: { ...right.props, width: total - next } };
            return block;
        }),
    };
}

function resizeKeyWidth(key: string, width: number, max: number): number | undefined {
    if (key === 'ArrowLeft') return width - 1;
    if (key === 'ArrowRight') return width + 1;
    if (key === 'Home') return 1;
    if (key === 'End') return max;
    return undefined;
}

/** Resizes one boundary in grid units; the neighboring column absorbs the difference. */
export function ColumnResizeHandle({ id, content, onResize }: Readonly<{
    id: string; content: readonly ContentBlock[]; onResize: (leftId: string, rightId: string, width: number) => void;
}>) {
    const drag = useRef<{ x: number; width: number; rowWidth: number; total: number } | null>(null);
    const handle = useRef<HTMLDivElement>(null);
    const [bounds, setBounds] = useState<{ top: number; height: number } | null>(null);
    useLayoutEffect(() => {
        const element = handle.current;
        const owner = element?.closest<HTMLElement>('[data-block-id]');
        const row = owner?.parentElement;
        if (!element || !owner || !row) return;
        const columns = Array.from(row.children).filter(
            (child): child is HTMLElement =>
                child instanceof HTMLElement && Object.hasOwn(child.dataset, 'blockId')
        );
        const measure = () => {
            const rowBounds = (row.closest('[data-block-id]') ?? row).getBoundingClientRect();
            const next = {
                top: rowBounds.top - owner.getBoundingClientRect().top,
                height: rowBounds.height,
            };
            setBounds((previous) =>
                previous?.top === next.top && previous.height === next.height ? previous : next
            );
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(row);
        columns.forEach((child) => observer.observe(child));
        return () => observer.disconnect();
    }, [content, id]);
    const column = content.find((block) => block.props.id === id);
    if (column?.type !== 'Column') return null;
    const columns = content.filter(
        (block): block is Extract<ContentBlock, { type: 'Column' }> =>
            block.type === 'Column' && block.props.parentId === column.props.parentId
    );
    const index = columns.indexOf(column);
    const next = columns[index + 1];
    const totalWidth = columns.reduce(
        (sum, block) => sum + block.props.width,
        0
    );
    if (!next || totalWidth > GRID_UNITS) return null;
    const max = column.props.width + next.props.width - 1;
    const change = (width: number) =>
        onResize(id, next.props.id, width);
    return (
        <div
            ref={handle}
            style={bounds ? { top: bounds.top, height: bounds.height, bottom: 'auto' } : undefined}
            role="slider"
            aria-orientation="horizontal"
            tabIndex={0}
            aria-label={`Resize columns ${index + 1} and ${index + 2}`}
            aria-valuemin={1}
            aria-valuemax={max}
            aria-valuenow={column.props.width}
            aria-valuetext={`${column.props.width} and ${next.props.width} of 12 desktop units`}
            title="Drag to resize columns. Arrow keys resize; Home and End use the minimum and maximum."
            className="lesson-column-resizer"
            data-puck-overlay-portal="true"
            onClickCapture={(event) => event.stopPropagation()}
            onPointerDown={(event) => {
                event.preventDefault();
                event.stopPropagation();
                const row = event.currentTarget.closest('[data-block-id]')?.parentElement;
                if (!row) return;
                drag.current = {
                    x: event.clientX,
                    width: column.props.width,
                    rowWidth: row.getBoundingClientRect().width,
                    total: max + 1,
                };
                event.currentTarget.setPointerCapture(event.pointerId);
                event.currentTarget.focus();
            }}
            onPointerMove={(event) => {
                const initial = drag.current;
                if (!initial?.rowWidth) return;
                event.stopPropagation();
                change(
                    Math.max(
                        1,
                        Math.min(
                            initial.total - 1,
                            initial.width +
                                Math.round(
                                    ((event.clientX - initial.x) / initial.rowWidth) * GRID_UNITS
                                )
                        )
                    )
                );
            }}
            onPointerUp={(event) => {
                if (!drag.current) return;
                drag.current = null;
                event.currentTarget.releasePointerCapture(event.pointerId);
            }}
            onPointerCancel={() => {
                drag.current = null;
            }}
            onKeyDown={(event) => {
                const width = resizeKeyWidth(event.key, column.props.width, max);
                if (width === undefined) return;
                event.preventDefault();
                event.stopPropagation();
                change(width);
            }}
        >
            <span aria-hidden="true">
                <i className="bi bi-grip-vertical" />
            </span>
        </div>
    );
}
