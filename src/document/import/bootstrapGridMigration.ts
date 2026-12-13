import type { ContentBlock } from '../contentModel';
import { contentBlockSchema } from '../validation/componentValidation';
import { reusableContentIssues } from '../validation/contentTreeValidation';
import { importBootstrapGrid } from './bootstrapGridImport';

/** Upgrade grid wrappers in place; never replace authored content from a template. */
export function migrateBootstrapGrid(blocks: readonly ContentBlock[]): readonly ContentBlock[] {
    const migrated = importBootstrapGrid(blocks);
    if (migrated === blocks) return blocks;
    const originals = new Map(blocks.map(block => [block.props.id, block]));
    const parsed = migrated.map(block => {
        const original = originals.get(block.props.id);
        if (original === block) return original;
        // Callout is a lesson-owned leaf: this conversion changes only its parent.
        if (original?.type === 'Callout' && block.type === 'Callout') {
            // Changed Callouts only receive the importer's bounded generated Column identity.
            const parentId = block.props.parentId as string;
            return { ...original, props: { ...original.props, parentId } };
        }
        return contentBlockSchema.parse(block);
    });
    const issues = reusableContentIssues(parsed);
    if (issues.length) throw new Error(`Invalid migrated Bootstrap grid: ${issues[0].message}`);
    return parsed;
}
