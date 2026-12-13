import { expect, it } from 'vitest';
import { createBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";
import { columnLayoutStyle } from "../../../../src/document/appearance/responsiveLayout";
import { importBootstrapGrid } from "../../../../src/document/import/bootstrapGridImport";
import { migrateBootstrapGrid } from "../../../../src/document/import/bootstrapGridMigration";
import { contentBlockSchema } from "../../../../src/document/validation/componentValidation";
import { reusableContentIssues } from "../../../../src/document/validation/contentTreeValidation";

function legacyGrid() {
    const row = createBootstrapBlock('Group', 'row');
    row.props.cssClasses = 'row g-2 gx-lg-4 my-custom-grid';
    row.props.colorMode = 'dark';
    row.props.ariaLabel = 'Authored grid';
    const column = createBootstrapBlock('Group', 'column', 'row');
    column.props.cssClasses = 'col-12 col-sm-6 col-md-4 col-lg-3 col-xl-2 col-xxl-auto offset-sm-1 order-lg-2 custom-column';
    column.props.marginBottom = 2;
    const wrapper = createBootstrapBlock('Group', 'wrapper', 'column');
    wrapper.props.cssClasses = 'ordinary-wrapper';
    const text = createBootstrapBlock('Text', 'edited', 'wrapper');
    text.props.text = 'My <strong>edited</strong> text and <code>code</code>';
    text.props.format = 'html';
    return [row, column, wrapper, text];
}

it('migrates authored grid wrappers while preserving IDs, content, attributes and ordinary wrappers', () => {
    const original = legacyGrid();
    const snapshot = JSON.stringify(original);
    const migrated = migrateBootstrapGrid(original);
    expect(migrated[0]).toMatchObject({ type: 'Row', props: { id: 'row', gap: 0, horizontalGap: 2, verticalGap: 2, gutterXLg: 4, cssClasses: 'my-custom-grid', colorMode: 'dark', ariaLabel: 'Authored grid' } });
    expect(migrated[1]).toMatchObject({ type: 'Column', props: { id: 'column', parentId: 'row', mobileWidth: 12, smallWidth: 6, mediumWidth: 4, largeWidth: 3, extraLargeWidth: 2, extraExtraLargeWidthMode: 'auto', smallOffset: 1, largeOrder: 2, marginBottom: 2, cssClasses: 'custom-column' } });
    expect(migrated[2]).toBe(original[2]);
    expect(migrated[3]).toBe(original[3]);
    expect(JSON.stringify(original)).toBe(snapshot);
    expect(migrateBootstrapGrid(migrated)).toBe(migrated);
    expect(contentBlockSchema.array().safeParse(migrated).success).toBe(true);
});

it('keeps auto/equal sizing inherited across breakpoints without resetting md to the default width', () => {
    const blocks = legacyGrid();
    const column = blocks[1];
    if (column?.type !== 'Group') throw new Error('Missing column');
    column.props.cssClasses = 'col-sm-auto col-lg';
    const migrated = migrateBootstrapGrid(blocks).find(block => block.type === 'Column');
    if (migrated?.type !== 'Column') throw new Error('Missing migrated column');
    expect(columnLayoutStyle(migrated.props)).toMatchObject({ '--lesson-column-width-xs': '100%', '--lesson-column-width-sm': 'auto', '--lesson-column-width-md': 'auto', '--lesson-column-flex-lg': '1 0 0%' });
});

it('preserves labels, associations and ordinary row children with collision-safe column identities', () => {
    const row = createBootstrapBlock('Group', 'row'); row.props.cssClasses = 'row';
    const label = createBootstrapBlock('FormLabel', 'label', 'row'); label.props.cssClasses = 'col-sm-2 col-form-label'; label.props.htmlFor = 'control';
    const wrapper = createBootstrapBlock('Group', 'label-column', 'row'); wrapper.props.cssClasses = 'custom-wrapper mb-2';
    const control = createBootstrapBlock('FormControl', 'control', wrapper.props.id);
    const result = migrateBootstrapGrid([row, label, wrapper, control]);
    expect(result.find(block => block.props.id === 'label')).toMatchObject({ type: 'FormLabel', props: { htmlFor: 'control', parentId: 'label-column-2', cssClasses: 'col-form-label' } });
    expect(result.find(block => block.props.id === 'label-column-2')).toMatchObject({ type: 'Column', props: { smallWidth: 2, parentId: 'row' } });
    expect(result.find(block => block.props.id === wrapper.props.id)).toMatchObject({ type: 'Group', props: { cssClasses: 'custom-wrapper mb-2' } });
    expect(new Set(result.map(block => block.props.id)).size).toBe(result.length);
});

it('retains semantic row/column wrappers and moves their child grid relationships safely', () => {
    const row = createBootstrapBlock('Group', 'form'); row.props.element = 'form'; row.props.cssClasses = 'row g-0';
    const column = createBootstrapBlock('Group', 'section', 'form'); column.props.element = 'section'; column.props.cssClasses = 'col-md-6';
    const text = createBootstrapBlock('Text', 'text', 'section');
    const result = migrateBootstrapGrid([row, column, text]);
    expect(result.find(block => block.props.id === 'form')).toMatchObject({ type: 'Group', props: { element: 'form' } });
    expect(result.find(block => block.type === 'Row')).toMatchObject({ props: { parentId: 'form' } });
    expect(result.find(block => block.props.id === 'section')).toMatchObject({ type: 'Group', props: { element: 'section' } });
    expect(result.find(block => block.type === 'Column')).toMatchObject({ props: { parentId: 'form-row', mediumWidth: 6 } });
    expect(result.find(block => block.props.id === 'text')).toBe(text);
});

it('does not interpret col-form-label, col-like names or unrelated groups as grid containers', () => {
    const group = createBootstrapBlock('Group', 'wrapper'); group.props.cssClasses = 'row-heading col-form-label';
    const original = [group];
    expect(migrateBootstrapGrid(original)).toBe(original);
});

it('preserves lesson-owned callouts and legacy text leaves inside row wrappers', () => {
    const row = createBootstrapBlock('Group', 'row'); row.props.cssClasses = 'row';
    const callout = { type: 'Callout' as const, props: { id: 'callout', parentId: 'row', text: 'My timed callout', showAfterSeconds: 2, hideAfterSeconds: 8 } };
    const heading = { type: 'Heading' as const, props: { id: 'heading', parentId: 'row', text: 'My heading' } };
    const result = migrateBootstrapGrid([row, callout, heading]);
    expect(result.find(block => block.props.id === 'callout')).toEqual({ ...callout, props: { ...callout.props, parentId: 'callout-column' } });
    expect(result.find(block => block.props.id === 'heading')).toEqual({ ...heading, props: { ...heading.props, parentId: 'heading-column' } });
    expect(migrateBootstrapGrid(result)).toBe(result);
});

it('retains nested row identities while creating the required intervening Column', () => {
    const outer = createBootstrapBlock('Group', 'outer'); outer.props.cssClasses = 'row';
    const inner = createBootstrapBlock('Group', 'inner', 'outer'); inner.props.cssClasses = 'row';
    const column = createBootstrapBlock('Group', 'leaf', 'inner'); column.props.cssClasses = 'col-6';
    const migrated = migrateBootstrapGrid([outer, inner, column]);
    expect(migrated.find(block => block.props.id === 'inner')).toMatchObject({ type: 'Row', props: { parentId: 'inner-column' } });
    expect(migrated.find(block => block.props.id === 'inner-column')).toMatchObject({ type: 'Column', props: { parentId: 'outer' } });
    expect(migrated.find(block => block.props.id === 'leaf')).toMatchObject({ type: 'Column', props: { parentId: 'inner', mobileWidth: 6 } });
});

it('omits malformed nontext alignment classes during legacy grid conversion', () => {
    const converted = importBootstrapGrid([{type: 'Group', props: {id: 'legacy', cssClasses: 'row', alignment: {value: 'center'}}}]);
    expect(converted[0]).toMatchObject({type: 'Row', props: {id: 'legacy', alignment: 'stretch', cssClasses: ''}});
});

it('keeps generated callout parents bounded and collision-safe for maximum-length authored identities', () => {
    const row = createBootstrapBlock('Group', 'row'); row.props.cssClasses = 'row';
    const calloutId = `callout-${'x'.repeat(92)}`;
    const prefix = `${calloutId.slice(0, 80)}-column`;
    const firstCollision = createBootstrapBlock('Group', prefix);
    const secondCollision = createBootstrapBlock('Group', `${prefix}-2`);
    const callout = { type: 'Callout' as const, props: { id: calloutId, parentId: 'row', text: 'Timed notice', showAfterSeconds: 1, hideAfterSeconds: 5 } };
    const original = [row, callout, firstCollision, secondCollision];
    const snapshot = JSON.stringify(original);
    const result = migrateBootstrapGrid(original);
    const expectedParent = `${prefix}-3`;
    expect(result.find(block => block.props.id === calloutId)).toEqual({ ...callout, props: { ...callout.props, parentId: expectedParent } });
    expect(result.find(block => block.props.id === expectedParent)).toMatchObject({ type: 'Column', props: { parentId: 'row' } });
    expect(expectedParent.length).toBeLessThanOrEqual(100);
    expect(new Set(result.map(block => block.props.id)).size).toBe(result.length);
    expect(reusableContentIssues(result)).toEqual([]);
    expect(JSON.stringify(original)).toBe(snapshot);
});
