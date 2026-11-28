import { z } from 'zod';
import { zBootstrapBlock, zInteractionBlock, zSlideImage, zSlideRow, zSlideColumn, zSlideHeading, zSlideParagraph } from './contracts/zod.gen';
import type { ContentBlock } from './contentModel';
import type { BootstrapPropertyValue } from './bootstrapRegistry';

/** Canonical component validation; embedding domains still validate their complete documents. */
export const contentBlockSchema = z.discriminatedUnion('type', [...zBootstrapBlock.options, ...zInteractionBlock.options, zSlideImage, zSlideRow, zSlideColumn, zSlideHeading, zSlideParagraph]);
export function componentPropertyAccepted(block: ContentBlock, name: string, value: BootstrapPropertyValue): boolean {
    return contentBlockSchema.safeParse({...block, props:{...block.props,[name]:value}}).success;
}
