import {
    useCallback,
    useEffect,
    useId,
    useRef,
    type ReactNode
} from 'react';
import { useContentRuntime } from '../../runtime/ContentRuntime';
import type { BootstrapBlock } from './bootstrapRegistry';
import { renderActionBlock } from './interactive/Actions';
import type { BlockSurface } from './interactive/contracts';
import { renderHintBlock } from './interactive/Hints';
import { interactiveBlockTypes } from './interactive/inventory';
import { MediaContentBlock } from './interactive/Media';
import { renderOverlayBlock } from './interactive/Overlays';
import { useOverlayPalette } from './interactive/Palette';
import { renderPracticeBlock } from './interactive/Practice';
import { renderStructureBlock } from './interactive/Structure';
export const INTERACTIVE_BLOCK_TYPES = interactiveBlockTypes();
type InteractiveType = (typeof INTERACTIVE_BLOCK_TYPES)[number];
export type InteractiveBlock = Extract<BootstrapBlock, { type: InteractiveType }>;
export function isInteractiveBlock(block: BootstrapBlock): block is InteractiveBlock {
    const types: readonly BootstrapBlock['type'][] = INTERACTIVE_BLOCK_TYPES;
    return types.includes(block.type);
}
export function InteractiveBootstrapBlock({
    block,
    children,
    shared,
}: Readonly<{
    block: InteractiveBlock;
    children?: ReactNode;
    shared: BlockSurface;
}>) {
    const runtime = useContentRuntime();
    const { container, ...palette } = useOverlayPalette(
        ['Tooltip', 'Popover', 'Modal', 'Offcanvas'].includes(block.type),
    );
    const controlId = useId();
    const data = block.props;
    const media = useRef<HTMLMediaElement | null>(null);
    const attachMedia = useCallback((node: HTMLMediaElement | null) => {
        media.current = node;
    }, []);
    const autoPlay = 'autoPlay' in data && data.autoPlay === true;
    useEffect(() => {
        const element = media.current;
        if (!element || runtime.authoring) return;
        if (!runtime.playbackActive) element.pause();
        else if (autoPlay) void element.play().catch(() => undefined);
    }, [runtime.authoring, runtime.playbackActive, autoPlay]);
    const open = runtime.state[data.id]?.open ?? ('defaultOpen' in data ? data.defaultOpen : false);
    const close = () => runtime.update(data.id, { open: false });
    switch (block.type) {
        case 'Group':
        case 'Ratio':
        case 'Accordion':
        case 'AccordionItem':
        case 'Tabs':
        case 'Carousel':
        case 'Tab':
        case 'CarouselItem':
            return renderStructureBlock({ block, children, shared, runtime });
        case 'Button':
        case 'DropdownItem':
        case 'ButtonGroup':
        case 'Reveal':
            return renderActionBlock({ block, children, shared, runtime, open });
        case 'Tooltip':
        case 'Popover':
        case 'Progress':
            return renderHintBlock({
                block,
                children,
                shared,
                runtime,
                controlId,
                palette,
                container,
            });
        case 'Modal':
        case 'Offcanvas':
        case 'Dropdown':
        case 'Toast':
            return renderOverlayBlock({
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
        case 'FormControl':
        case 'FormSelect':
        case 'FormRange':
        case 'PracticeInput':
        case 'PracticeSelect':
        case 'PracticeCheck':
        case 'PracticeRange':
            return renderPracticeBlock({ block, children, shared, runtime, controlId });
        case 'Breadcrumb':
        case 'BreadcrumbItem':
        case 'Video':
        case 'Audio':
        case 'Embed':
            return (
                <MediaContentBlock
                    block={block}
                    shared={shared}
                    runtime={runtime}
                    attachMedia={attachMedia}
                >
                    {children}
                </MediaContentBlock>
            );
    }
}
