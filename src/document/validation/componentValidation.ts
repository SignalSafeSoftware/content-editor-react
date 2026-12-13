import { z } from 'zod';
import type { BootstrapPropertyValue } from '../../blocks/bootstrap/bootstrapRegistry';
import { zBootstrapBlock, zInteractionBlock, zSlideColumn, zSlideHeading, zSlideImage, zSlideParagraph, zSlideRow } from '../../contracts/zod.gen';
import type { ContentBlock } from '../contentModel';

/** Canonical component validation; embedding domains still validate their complete documents. */
export const contentBlockSchema = z.discriminatedUnion('type', [...zBootstrapBlock.options, ...zInteractionBlock.options, zSlideImage, zSlideRow, zSlideColumn, zSlideHeading, zSlideParagraph]);
export function componentPropertyAccepted(block: ContentBlock, name: string, value: BootstrapPropertyValue): boolean {
    return contentBlockSchema.safeParse({...block, props:{...block.props,[name]:value}}).success;
}
