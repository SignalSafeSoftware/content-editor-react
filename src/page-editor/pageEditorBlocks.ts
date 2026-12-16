import { isBootstrapBlock, type BootstrapBlock, type BootstrapPropertyValue } from '../blocks/bootstrap/bootstrapRegistry';
import { contentBlockSchema } from '../document/validation/componentValidation';
import { reusableContentIssues } from '../document/validation/contentTreeValidation';
/** The gallery accepts edits only through canonical component schemas and ownership rules. */
export function patchBlocks(blocks: readonly BootstrapBlock[], id: string, patch: Readonly<Record<string, BootstrapPropertyValue>>): BootstrapBlock[] | undefined {
    if (!validTree(blocks) || !blocks.some(block => block.props.id === id)) return undefined;
    const next: BootstrapBlock[] = [];
    for (const block of blocks) {
        const candidate = block.props.id === id ? { ...block, props: { ...block.props, ...patch } } : block;
        const parsed = contentBlockSchema.safeParse(candidate);
        if (!parsed.success || !isBootstrapBlock(parsed.data)) return undefined;
        next.push(parsed.data);
    }
    return validTree(next) ? next : undefined;
}
export function validTree(blocks: readonly BootstrapBlock[]): boolean {
    const parsed = contentBlockSchema.array().safeParse(blocks);
    return parsed.success && new Set(blocks.map(block => block.props.id)).size === blocks.length && reusableContentIssues(parsed.data).length === 0;
}
