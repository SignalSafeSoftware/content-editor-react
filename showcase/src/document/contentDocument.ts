import { z } from 'zod';
import { migrateBootstrapGrid } from '@signalsafe/content-editor-react/bootstrapGridMigration';
import { EDITOR_CONTAINER_WIDTHS } from '@signalsafe/content-editor-react/EditorContainerFields';
import type { ContentBlock } from '@signalsafe/content-editor-react/contentModel';
import { contentBlockSchema } from '@signalsafe/content-editor-react/componentValidation';
import { isBootstrapBlock, type BootstrapBlock } from '@signalsafe/content-editor-react/bootstrapRegistry';
import { reusableContentIssues } from '@signalsafe/content-editor-react/contentTreeValidation';

export const MAX_PAGES = 100;
export const MAX_PAGE_COMPONENTS = 1500;
export const PAGE_BACKGROUNDS = ['transparent', 'body', 'light', 'dark', 'primary', 'secondary', 'success', 'danger', 'warning', 'info'] as const;
const pageBlocksSchema = contentBlockSchema.array().max(MAX_PAGE_COMPONENTS).transform((blocks, context) => {
    try { return migrateBootstrapGrid(blocks); }
    catch { context.addIssue({ code: 'custom', message: 'The saved Bootstrap grid could not be safely upgraded. Your original document is preserved.' }); return z.NEVER; }
}).superRefine((blocks, context) => {
    if (blocks.length > MAX_PAGE_COMPONENTS) context.addIssue({ code: 'custom', message: 'Too many components after upgrading the grid.' });
    if (new Set(blocks.map(block => block.props.id)).size !== blocks.length)
        context.addIssue({ code: 'custom', message: 'Component IDs must be unique within a page.' });
    for (const [index, block] of blocks.entries()) if (!isBootstrapBlock(block))
        context.addIssue({ code: 'custom', path: [index], message: 'Pages support portable Bootstrap components.' });
    for (const issue of reusableContentIssues(blocks))
        context.addIssue({ code: 'custom', path: [issue.index, 'props', issue.property], message: issue.message });
}).transform((blocks): BootstrapBlock[] => {
    const content: readonly ContentBlock[] = blocks;
    return content.filter(isBootstrapBlock);
});
export const contentPageSchema = z.object({
    id: z.string().min(1).max(200),
    title: z.string().max(120),
    width: z.enum(EDITOR_CONTAINER_WIDTHS),
    padding: z.number().int().min(0).max(5),
    background: z.enum(PAGE_BACKGROUNDS),
    blocks: pageBlocksSchema,
}).strict();
export const contentDocumentSchema = z.object({
    version: z.literal(1),
    pages: contentPageSchema.array().min(1).max(MAX_PAGES),
}).strict().superRefine((document, context) => {
    if (new Set(document.pages.map(page => page.id)).size !== document.pages.length)
        context.addIssue({ code: 'custom', path: ['pages'], message: 'Page IDs must be unique.' });
});
export type ContentPage = z.infer<typeof contentPageSchema>;
export type ContentDocument = z.infer<typeof contentDocumentSchema>;
export function createContentPage(id: string, title: string, blocks: readonly BootstrapBlock[] = []): ContentPage {
    return contentPageSchema.parse({ id, title, width: 'fluid', padding: 3, background: 'transparent', blocks });
}
export function createContentDocument(blocks: readonly BootstrapBlock[] = []): ContentDocument {
    return { version: 1, pages: [createContentPage('page-1', 'Page 1', blocks)] };
}
/** Imports accept the previous array export; only the former generated document wrapper is unwrapped. */
export function parseContentDocument(value: unknown) {
    if (!Array.isArray(value)) return contentDocumentSchema.safeParse(value);
    const parsed = pageBlocksSchema.safeParse(value);
    if (!parsed.success) return parsed;
    const blocks = parsed.data;
    const roots = blocks.filter(block => !block.props.parentId);
    const root = roots[0];
    if (roots.length === 1 && root?.type === 'Container' && /^content-root(?:-container)*$/.test(root.props.id)
        && typeof root.props.fluid !== 'string'
        && Object.entries(root.props).every(([key, value]) => value == null || (key === 'cssClasses' && value === '') || ['id', 'parentId', 'fluid', 'padding', 'background'].includes(key))) {
        const page = createContentPage('page-1', 'Page 1');
        page.width = root.props.fluid === false ? 'fixed' : 'fluid';
        // pageBlocksSchema has materialized zContainerProps' padding default; the shared input type remains optional.
        page.padding = root.props.padding!;
        const background = contentPageSchema.shape.background.safeParse(root.props.background);
        if (background.success) page.background = background.data;
        return contentDocumentSchema.safeParse({ version: 1, pages: [{ ...page, blocks: blocks.filter(block => block !== root).map(block => ({ ...block, props: { ...block.props, parentId: block.props.parentId === root.props.id ? undefined : block.props.parentId } })) }] });
    }
    return contentDocumentSchema.safeParse(createContentDocument(blocks));
}
