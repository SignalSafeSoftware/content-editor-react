import { type HTMLAttributes, type ReactNode } from 'react';
import { useContentRuntime } from '../../../runtime/ContentRuntime';
import type { BootstrapBlock } from '.././bootstrapRegistry';
export type BlockSurface = HTMLAttributes<HTMLElement> &
    Readonly<{ ref?: (node: HTMLElement | null) => void }>;

export type TextSurfaceElement = Extract<BootstrapBlock, { type: 'Text' }>['props']['element'];

export type CardTextElement = NonNullable<Extract<BootstrapBlock, { type: 'CardTitle' }>['props']['element']>;

export type RenderBlockProps<Block extends BootstrapBlock> = Readonly<{
    block: Block;
    children: ReactNode;
    shared: BlockSurface;
    className: string;
    runtime: ReturnType<typeof useContentRuntime>;
}>;

export type TableBlockProps<Block extends BootstrapBlock> = Readonly<{
    block: Block;
    children: ReactNode;
    shared: BlockSurface;
    className: string;
}>;
