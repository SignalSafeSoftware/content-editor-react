import type {
    BootstrapBlock,
    InteractionBlock,
    SlideCallout,
    SlideColumn,
    SlideHeading,
    SlideImage,
    SlideParagraph,
    SlideRow,
} from '../contracts/types.gen';

/** Component shapes are generated from the canonical model; hosts own document validation. */
export type ContentBlock = BootstrapBlock | InteractionBlock | SlideHeading | SlideParagraph |
    SlideCallout | SlideImage | SlideRow | SlideColumn;
