import { expect, it } from 'vitest';
import { blockLabel, duplicateBlocks, repairContentReferences } from "../../../../src/document/commands/authoringActions";
import { collectionEditingCommand } from "../../../../src/editor/outline/collectionNavigation";
import { contentCssPath } from "../../../../src/document/appearance/contentCssPath";
import { contentEditorUpdate } from "../../../../src/editor/canvas/contentEditorUpdate";
import { createBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";
import { migrateBootstrapGrid } from "../../../../src/document/import/bootstrapGridMigration";
import { reusableContentIssues } from "../../../../src/document/validation/contentTreeValidation";
import { validInlineMarkup } from "../../../../src/rich-text/inlineMarkup";
import { slideAppearance, spacingStyles } from "../../../../src/document/appearance/slideAppearance";
import { formatSpacing } from "../../../../src/document/appearance/spacingShorthand";

it('uses an image caption as its outline label when alternative text is unavailable', () => {
    expect(blockLabel({ type: 'Image', props: { id: 'photo', alt: '', caption: 'Mountain trail' } })).toBe('Image · Mountain trail');
});

it('clears stale tab actions while preserving live and disabled tab distinctions', () => {
    const tabs = createBootstrapBlock('Tabs', 'tabs');
    const tab = createBootstrapBlock('Tab', 'tab', 'tabs'); tab.props.eventKey = 'first';
    const action = createBootstrapBlock('Button', 'action');
    Object.assign(action.props, { action: 'select-tab', targetId: 'tabs', targetKey: 'first' });
    expect(repairContentReferences([tabs, tab, action])[2]).toBe(action);
    tab.props.disabled = true;
    expect(repairContentReferences([tabs, tab, action])[2].props).toMatchObject({ action: 'none' });
    action.props.targetKey = 'removed';
    expect(repairContentReferences([tabs, tab, action])[2].props).not.toHaveProperty('targetId');
});

it.each([false, true])('copies external form label references with clearExternalTargets=%s', clearExternalTargets => {
    const label = createBootstrapBlock('FormLabel', 'label'); label.props.htmlFor = 'external-control';
    expect(duplicateBlocks([label], undefined, clearExternalTargets)[0].props.htmlFor).toBe(clearExternalTargets ? null : 'external-control');
});

it.each([
    ['ArrowUp', true, 'move', -1], ['Delete', false, 'delete'], ['Enter', false, 'edit'],
])('maps the %s authoring key to its distinct command', (key, altKey, kind, offset) => {
    expect(collectionEditingCommand({ key, altKey, ctrlKey: false, metaKey: false }, 0, 1))
        .toEqual(offset === undefined ? { kind } : { kind, offset });
});

it('describes textarea and unset inline element selectors using their rendered elements', () => {
    const control = createBootstrapBlock('FormControl', 'control'); control.props.type = 'textarea';
    const badge = createBootstrapBlock('Badge', 'badge'); delete badge.props.element;
    expect(contentCssPath(control, [control]).path).toBe('textarea');
    expect(contentCssPath(badge, [badge]).path).toBe('span');
});

it('restores root-only documents even when prior root properties are omitted', () => {
    const config = { components: {} };
    const previous = { root: { props: { title: 'Old' } }, content: [] };
    const next = { root: {}, content: [] };
    const update = contentEditorUpdate(previous, next, config, () => undefined);
    expect(update.type).toBe('setData');
    expect(update.data()).toEqual({ ...next, zones: {} });
    const added = contentEditorUpdate(next, previous, config, () => undefined);
    expect(added).toEqual({ type: 'replaceRoot', root: previous.root, recordHistory: false });
});

it('rejects migrated grid trees with invalid required ownership', () => {
    const row = createBootstrapBlock('Group', 'row'); row.props.cssClasses = 'row';
    const orphan = createBootstrapBlock('NavLink', 'orphan');
    expect(() => migrateBootstrapGrid([row, orphan])).toThrow('Invalid migrated Bootstrap grid');
});

it('rejects unsupported embed addresses and malformed tag tokens', () => {
    const embed = createBootstrapBlock('Embed', 'embed'); embed.props.src = 'javascript:alert(1)';
    expect(reusableContentIssues([embed])).toEqual(expect.arrayContaining([expect.objectContaining({ property: 'src' })]));
    expect(validInlineMarkup('<!>')).toBe(false);
});

it('preserves Bootstrap numeric spacing, custom shadows and growing flex items', () => {
    expect(slideAppearance({ marginTop: 2, paddingEnd: 4, shadow: 'lg' })).toBe('mt-2 pe-4 shadow-lg');
    expect(spacingStyles({ flexGrow: true }).flexGrow).toBe(1);
});

it('compresses uniform spacing while retaining differences on each independent side', () => {
    expect(formatSpacing(['2px', '2px', '2px', '2px'])).toBe('2px');
    expect(formatSpacing(['1px', '1px', '2px', '1px'])).toBe('1px, 1px, 2px');
    expect(formatSpacing(['1px', '1px', '1px', '2px'])).toBe('1px, 1px, 1px, 2px');
});

it('formats a sparse spacing list without exposing undefined text to a draft field', () => {
    const sparse = [];
    sparse[4] = '1px';
    expect(formatSpacing(sparse)).toBe('');
});

it('keeps generic container labels and default text selectors free from missing text values', () => {
    const group = createBootstrapBlock('Group', 'group');
    expect(blockLabel(group)).toBe('Group');
    const text = createBootstrapBlock('Text', 'text'); delete text.props.element;
    expect(contentCssPath(text, [text]).path).toBe('p');
});

it('rejects an unterminated inline tag and preserves explicit flex shrinking', () => {
    expect(validInlineMarkup('<span title="unfinished')).toBe(false);
    expect(spacingStyles({ flexShrink: true }).flexShrink).toBe(1);
});

it('preserves a host document carrying opaque top-level props metadata', () => {
    const data = { root: { props: {} }, content: [], props: { hostRevision: 2 } };
    expect(contentEditorUpdate(data, structuredClone(data), { components: {} }, () => undefined)).toBeNull();
});

it('synchronizes omitted root properties while preserving opaque host props metadata', () => {
    const config = { components: {} };
    const bare = { root: {}, content: [], props: { hostRevision: 2 } };
    const named = { ...bare, root: { props: { title: 'New page' } } };
    expect(contentEditorUpdate(bare, named, config, () => undefined)).toEqual({ type: 'replaceRoot', root: named.root, recordHistory: false });
    const removed = contentEditorUpdate(named, bare, config, () => undefined);
    expect(removed.type).toBe('setData');
    expect(removed.data()).toEqual({ ...bare, zones: {} });
});
