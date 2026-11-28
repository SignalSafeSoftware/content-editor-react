import type { ContentBlock } from './contentModel';
import { contentBlockSchema } from './componentValidation';
import { reusableContentIssues } from './contentTreeValidation';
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
            const parentId = block.props.parentId;
            if (typeof parentId !== 'string' || !parentId || parentId.length > 100) throw new Error('Invalid migrated callout parent.');
            return { ...original, props: { ...original.props, parentId } };
        }
        return contentBlockSchema.parse(block);
    });
    const issues = reusableContentIssues(parsed);
    if (issues.length) throw new Error(`Invalid migrated Bootstrap grid: ${issues[0]?.message}`);
    return parsed;
}
