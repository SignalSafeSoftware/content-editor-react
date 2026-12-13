import { contentBlockSchema } from '@signalsafe/content-editor-react/componentValidation';
import { isBootstrapBlock } from '@signalsafe/content-editor-react/bootstrapRegistry';
import type { ContentBlock } from '@signalsafe/content-editor-react/contentModel';
import type { Example } from '../editor/catalog';
import fixture from '../../reference/sandstone.json';

/** A new draft key preserves the earlier simplified page without replacing authored content. */
export const SANDSTONE_EXAMPLE: Example = {
    id: 'sandstone-reference-v3', title: 'Sandstone components', category: 'Buttons',
    description: 'The complete Bootswatch Sandstone examples, as editable components.',
    create: () => { const blocks: ContentBlock[] = contentBlockSchema.array().parse(fixture.blocks); return blocks.filter(isBootstrapBlock).map(block => block.type === 'CardImage' ? { ...block, props: { ...block.props, src: new URL('../../../assets/public/sandstone-placeholder.svg', import.meta.url).href } } : block); },
};
