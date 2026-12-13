import { expect, it } from 'vitest';
import { stripHtmlTags, stripMarkdownLinks } from "../../../../src/rich-text/authoringText";
import { formatSpacing, parseSpacing } from "../../../../src/document/appearance/spacingShorthand";
import { orderedSlideBlocks } from "../../../../src/document/tree/layout";
import { nestedComponentLabel } from "../../../../src/editor/outline/nestedComponentLabel";
import { collectionEditingCommand } from "../../../../src/editor/outline/collectionNavigation";
import { blockLabel, repairContentReferences } from "../../../../src/document/commands/authoringActions";
import { importBootstrapGrid } from "../../../../src/document/import/bootstrapGridImport";
import { createBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";
import { migrateBootstrapGrid } from "../../../../src/document/import/bootstrapGridMigration";
import { slideAppearance, spacingStyles } from "../../../../src/document/appearance/slideAppearance";
import { contentCssPath } from "../../../../src/document/appearance/contentCssPath";
import { validInlineMarkup } from "../../../../src/rich-text/inlineMarkup";
import { reusableContentIssues } from "../../../../src/document/validation/contentTreeValidation";

it('retains malformed markup as text and resumes scanning after bracket-only labels', () => {
    expect(stripHtmlTags('before<b>bold</b><unfinished')).toBe('beforebold<unfinished');
    for (const text of ['[unfinished', '[label](unfinished', '[label] plain', 'plain']) {
        expect(stripMarkdownLinks(text)).toBe(text);
    }
    expect(stripMarkdownLinks('[plain] then [linked](/guide)')).toBe('[plain] then linked');
    expect(stripMarkdownLinks('![image](/image) [link](/guide)')).toBe('image link');
    expect(stripMarkdownLinks('[link](/guide)')).toBe('link');
    expect(blockLabel({ type: 'Text', props: { id: 'empty', text: null } })).toBe('Text');
    expect(blockLabel({ type: 'Image', props: { id: 'empty', alt: '', caption: '' } })).toBe('Image');
});

it('formats asymmetric and inherited spacing and rejects invalid runtime values', () => {
    expect(formatSpacing(['1px', null, '2px', null])).toBe('1px, default, 2px');
    expect(formatSpacing(['1px', '2px', '3px', '4px'])).toBe('1px, 2px, 3px, 4px');
    expect(formatSpacing(['1px', '2px', '1px', '2px'])).toBe('1px, 2px');
    expect(() => formatSpacing([{}, null, null, null])).toThrow(TypeError);
    expect(parseSpacing('1px, 2px, default', 'margin')).toEqual({ success: true, patch: {
        marginTop: '1px', marginEnd: '2px', marginBottom: null, marginStart: '2px',
    } });
});

it('orders duplicate identities without repeated descendants and retains equal ancestor labels', () => {
    const root = { props: { id: 'root' } };
    const child = { props: { id: 'child', parentId: 'root' } };
    expect(orderedSlideBlocks([root, root, child])).toEqual([root, child]);
    expect(nestedComponentLabel('Table row', ['Table row'])).toBe('Table row');
});

it('ignores modified keys that are not authoring commands', () => {
    const key = { key: 'Escape', altKey: true, ctrlKey: false, metaKey: false };
    expect(collectionEditingCommand(key, 0, 1)).toBeUndefined();
    expect(collectionEditingCommand({ ...key, altKey: false, ctrlKey: true }, 0, 1)).toBeUndefined();
    expect(collectionEditingCommand({ ...key, altKey: false, key: 'Escape' }, 0, 1)).toBeUndefined();
});

it('repairs empty tab and navigation owners and retains matching implicit navigation identities', () => {
    const tabs = createBootstrapBlock('TabContainer', 'tabs');
    const nav = createBootstrapBlock('Nav', 'nav');
    tabs.props.defaultActiveKey = nav.props.defaultActiveKey = 'removed';
    expect(repairContentReferences([tabs, nav]).map(block => block.props.defaultActiveKey)).toEqual(['', '']);
    const link = createBootstrapBlock('NavLink', 'link', 'nav');
    delete link.props.eventKey;
    const repaired = repairContentReferences([nav, link]);
    expect(repaired[0].props.defaultActiveKey).toBe('link');
    nav.props.defaultActiveKey = 'link';
    expect(repairContentReferences([nav, link])[0]).toBe(nav);
    const button = createBootstrapBlock('Button', 'button');
    const dropdown = createBootstrapBlock('DropdownItem', 'dropdown');
    expect(repairContentReferences([button, dropdown])).toEqual([button, dropdown]);
});

it.each(['compact', 'normal', 'spacious'])('retains %s spacing when converting legacy groups', spacing => {
    const result = importBootstrapGrid([{ type: 'Group', props: { id: 'row', cssClasses: 'row', spacing, alignment: 'center' } }]);
    const expected = spacing === 'compact' ? 'p-1' : spacing === 'normal' ? 'p-3' : 'p-5';
    expect(result[0].props.cssClasses).toContain(expected);
    expect(result[0].props.cssClasses).toContain('text-center');
});

it('rejects invalid migrated callout ownership and invalid migrated tree structure', () => {
    const group = createBootstrapBlock('Group', 'row');
    group.props.cssClasses = 'row';
    expect(() => migrateBootstrapGrid([group, { type: 'Callout', props: { id: 'callout', parentId: 'row', text: 'Notice' } }, createBootstrapBlock('Text', 'callout')])).toThrow();
});

it('preserves custom side lengths, overflow and explicit flex alignment', () => {
    const props = { marginTop: '2px', paddingEnd: '3rem', minWidth: '10px', flexGrow: false, flexShrink: false, alignSelf: 'start' };
    expect(slideAppearance(props)).toContain('lesson-custom-mt');
    expect(spacingStyles(props)).toMatchObject({ marginTop: '2px', paddingInlineEnd: '3rem', minWidth: '10px', flexGrow: 0, flexShrink: 0, alignSelf: 'flex-start' });
    expect(spacingStyles({ alignSelf: 'end' }).alignSelf).toBe('flex-end');
    expect(spacingStyles({ alignSelf: 'center' }).alignSelf).toBe('center');
});

it('uses explicit defaults for card and generic container selectors', () => {
    const card = createBootstrapBlock('CardTitle', 'card');
    const group = createBootstrapBlock('Group', 'group');
    delete card.props.element;
    delete group.props.element;
    expect(contentCssPath(card, [card]).path).toBe('div');
    expect(contentCssPath(group, [group]).path).toBe('div');
});


it.each([
    '<span title=hello>Value</span>',
    '<span class="fw-bold">Value</span>',
    '<q cite="/source">Quote</q>',
    '<span dir="rtl">Value</span>',
    '<a target="_self" href="/guide" rel="noopener noreferrer">Guide</a>',
])('accepts each supported literal attribute boundary: %s', html => {
    expect(validInlineMarkup(html)).toBe(true);
});
it.each([
    '<!unknown>', '<span title>', '<span title=>Value</span>',
    `<span title="${'a'.repeat(2049)}">Value</span>`,
    '<span dir="unknown">Value</span>', '<a target="new">Link</a>',
    '<a rel="opener">Link</a>', '<b></b title="invalid">',
    '<b/>', '<a href="/one"><a href="/two">Nested</a></a>',
])('rejects malformed or unsupported raw markup before browser repair: %s', html => {
    expect(validInlineMarkup(html)).toBe(false);
});

it('reports relative embed sources and invalid table children without throwing', () => {
    const embed = createBootstrapBlock('Embed', 'embed'); embed.props.src = '/relative';
    expect(reusableContentIssues([embed]).some(issue => issue.property === 'src' || issue.message.includes('embed'))).toBe(true);
    const table = createBootstrapBlock('Table', 'table');
    const first = createBootstrapBlock('Text', 'one', 'table');
    const second = createBootstrapBlock('Text', 'two', 'table');
    expect(reusableContentIssues([table, first, second]).length).toBeGreaterThan(0);
});

it('omits unsupported raw side spacing instead of passing booleans to CSS', () => {
    expect(slideAppearance({ marginTop: true, paddingBottom: true })).not.toContain('lesson-custom');
    expect(spacingStyles({ marginMd: 'invalid spacing', paddingMd: '2px 3px' })).toMatchObject({ '--lesson-padding-top-md': '2px' });
});
