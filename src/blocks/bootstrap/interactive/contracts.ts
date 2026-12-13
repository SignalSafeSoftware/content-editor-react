import {
    type HTMLAttributes,
    type ReactNode
} from 'react';
import { useContentRuntime } from '../../../runtime/ContentRuntime';
import type { BootstrapBlock } from '.././bootstrapRegistry';
import type { interactiveBlockTypes } from './inventory';
import type { useOverlayPalette } from './Palette';
export type InteractiveBlock = Extract<BootstrapBlock, {type: ReturnType<typeof interactiveBlockTypes>[number]}>;
export type BlockSurface = HTMLAttributes<HTMLElement> &
    Readonly<{ ref?: (node: HTMLElement | null) => void }>;

export type Item = Readonly<{
    id: string;
    key: string;
    title: string;
    disabled: boolean;
}>;

export type Compound = Readonly<{
    selected: string;
    register: (item: Item) => () => void;
}>;

export type InteractiveRuntime = ReturnType<typeof useContentRuntime>;

export type OverlayBlockProps<Block extends InteractiveBlock> = Readonly<{
    block: Block;
    children: ReactNode;
    shared: Omit<BlockSurface, 'onSelect'>;
    runtime: InteractiveRuntime;
    controlId: string;
    palette: Omit<ReturnType<typeof useOverlayPalette>, 'container'>;
    container: HTMLElement | null;
    open: boolean | undefined;
    close: () => void;
}>;

export type PracticeBlockProps<Block extends InteractiveBlock> = Readonly<{
    block: Block;
    children: ReactNode;
    shared: BlockSurface;
    runtime: InteractiveRuntime;
    controlId: string;
}>;

export type CompoundNavigationProps = Readonly<{
    block: Extract<InteractiveBlock, { type: 'Tabs' | 'Carousel' }>;
    runtime: InteractiveRuntime;
    selected: string;
    items: readonly Item[];
    select: (key: string) => void;
}>;
