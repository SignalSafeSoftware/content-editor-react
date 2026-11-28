import type {
    BootstrapBlock,
    InteractionBlock,
    SlideHeading,
    SlideParagraph,
    SlideCallout,
    SlideImage,
    SlideRow,
    SlideColumn,
} from './contracts/types.gen';

/** Component shapes are generated from the canonical model; hosts own document validation. */
export type ContentBlock = BootstrapBlock | InteractionBlock | SlideHeading | SlideParagraph |
    SlideCallout | SlideImage | SlideRow | SlideColumn;
