import { expect, it } from 'vitest';
import { contentDocumentSchema, createContentDocument, createContentPage, MAX_PAGE_COMPONENTS, parseContentDocument } from "../../../showcase/src/document/contentDocument";
import { createBootstrapBlock } from "../../../src/blocks/bootstrap/bootstrapRegistry";

it('starts with one page and no artificial Bootstrap Container', () => {
    const document = createContentDocument();
    expect(document).toEqual({ version: 1, pages: [{ id: 'page-1', title: 'Page 1', width: 'fluid', padding: 3, background: 'transparent', blocks: [] }] });
});
it('preserves component identities and structural relationships within the page', () => {
    const source = [createBootstrapBlock('Group', 'group'), createBootstrapBlock('Text', 'text', 'group'), createBootstrapBlock('Button', 'button')];
    const original = structuredClone(source);
    const document = createContentDocument(source);
    expect(source).toEqual(original);
    expect(document.pages[0]?.blocks.map(block => block.props.id)).toEqual(['group', 'text', 'button']);
    expect(document.pages[0]?.blocks.map(block => block.props.parentId)).toEqual([undefined, 'group', undefined]);
    expect(contentDocumentSchema.parse(document)).toEqual(document);
});
it('round-trips independent page layout and scopes component identities to their owning page', () => {
    const first = createContentPage('first', 'First', [createBootstrapBlock('Text', 'text')]);
    const second = createContentPage('second', 'Second', [createBootstrapBlock('Text', 'text')]);
    second.padding = 5; second.width = 'fixed'; second.background = 'primary';
    const document = { version: 1, pages: [first, second] };
    expect(contentDocumentSchema.parse(JSON.parse(JSON.stringify(document)))).toEqual(document);
});
it('rejects invalid page identities, layout, component ownership and empty documents', () => {
    const first = createContentPage('first', 'First');
    expect(contentDocumentSchema.safeParse({ version: 1, pages: [] }).success).toBe(false);
    expect(contentDocumentSchema.safeParse({ version: 1, pages: [first, first] }).success).toBe(false);
    for (const patch of [{ padding: 6 }, { width: 'unknown' }, { background: 'unknown' }, { extra: true }, { id: '' }, { blocks: [createBootstrapBlock('Text', 'text', 'other-page')] }]) {
        expect(contentDocumentSchema.safeParse({ version: 1, pages: [{ ...first, ...patch }] }).success).toBe(false);
    }
    expect(contentDocumentSchema.safeParse({ version: 1, pages: [first], extra: true }).success).toBe(false);
});
it('imports earlier flat arrays as one page and unwraps only the former generated Container root', () => {
    const container = createBootstrapBlock('Container', 'content-root'); container.props.padding = 4; container.props.background = 'primary';
    const migrated = parseContentDocument([container, createBootstrapBlock('Text', 'text', 'content-root')]);
    expect(migrated.success && migrated.data.pages[0]?.padding).toBe(4);
    expect(migrated.success && migrated.data.pages[0]?.background).toBe('primary');
    expect(migrated.success && migrated.data.pages[0]?.blocks).toMatchObject([{ type: 'Text', props: { id: 'text', parentId: undefined } }]);
    const authored = parseContentDocument([createBootstrapBlock('Container', 'authored-container')]);
    expect(authored.success && authored.data.pages[0]?.blocks[0]?.type).toBe('Container');
    expect(parseContentDocument([{ type: 'Unsupported' }]).success).toBe(false);
    const responsive = createBootstrapBlock('Container', 'content-root'); responsive.props.fluid = 'md';
    const retained = parseContentDocument([responsive]);
    expect(retained.success && retained.data.pages[0]?.blocks[0]).toMatchObject({ type: 'Container', props: { fluid: 'md' } });
});
it('enforces document, page-component and nesting limits without requiring IDs to be globally unique across pages', () => {
    const page = createContentPage('first', 'First');
    expect(contentDocumentSchema.safeParse({ version: 1, pages: Array.from({ length: 101 }, (_, index) => ({ ...page, id: String(index) })) }).success).toBe(false);
    expect(contentDocumentSchema.safeParse({ version: 1, pages: [{ ...page, blocks: Array.from({ length: MAX_PAGE_COMPONENTS + 1 }, (_, index) => createBootstrapBlock('Text', String(index))) }] }).success).toBe(false);
    expect(contentDocumentSchema.safeParse({ version: 1, pages: [{ ...page, blocks: [createBootstrapBlock('Text', 'same'), createBootstrapBlock('Text', 'same')] }] }).success).toBe(false);
    const deep = Array.from({ length: 13 }, (_, index) => createBootstrapBlock('Group', String(index), index ? String(index - 1) : undefined));
    expect(contentDocumentSchema.safeParse({ version: 1, pages: [{ ...page, blocks: deep }] }).success).toBe(false);
});
