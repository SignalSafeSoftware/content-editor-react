import { type HTMLAttributes } from 'react';
import { slideAppearance } from '../../../document/appearance/slideAppearance';
import type { BootstrapBlock } from '.././bootstrapRegistry';

export function blockClassName(data: Exclude<BootstrapBlock, {type: 'Image' | 'Row' | 'Column'}>['props'], surfaceProps: HTMLAttributes<HTMLElement> | undefined): string {
    return [
        slideAppearance(data),
        data.cssClasses,
        data.alignment ? `text-${data.alignment}` : '',
        data.spacing ? { compact: 'p-1', normal: 'p-3', relaxed: 'p-5' }[data.spacing] : '',
        data.background ? `bg-${data.background}` : '',
        surfaceProps?.className ?? '',
    ]
        .filter(Boolean)
        .join(' ');
}
