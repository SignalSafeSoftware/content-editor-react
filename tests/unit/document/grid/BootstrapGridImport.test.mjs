import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { convertSandstone } from "../../../../showcase/reference/convert.mjs";
import { importBootstrapGrid } from "../../../../src/document/import/bootstrapGridImport";
import { contentBlockSchema } from "../../../../src/document/validation/componentValidation";
import { reusableContentIssues } from "../../../../src/document/validation/contentTreeValidation";
import { columnLayoutStyle, rowLayoutStyle } from "../../../../src/document/appearance/responsiveLayout";

it('imports the shared reference as valid Rows and Columns while retaining ordinary Groups and identities', () => {
    const source = readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../showcase/reference/sandstone.html"), 'utf8');
    const blocks = contentBlockSchema.array().parse(convertSandstone(source).blocks);
    expect(reusableContentIssues(blocks)).toEqual([]);
    expect(blocks.filter(block => block.type === 'Row')).toHaveLength(29);
    expect(blocks.filter(block => block.type === 'Column')).toHaveLength(47);
    expect(blocks.find(block => block.props.id === 'sandstone-1')).toMatchObject({ type: 'Group', props: { element: 'section' } });
    expect(blocks.find(block => block.props.id === 'sandstone-4')).toMatchObject({ type: 'Group', props: { cssClasses: 'page-header' } });
    expect(blocks.find(block => block.props.id === 'sandstone-3')).toMatchObject({ type: 'Column', props: { parentId: 'sandstone-2', largeWidth: 12, mobileWidth: 12, width: 12 } });
    for (const block of blocks.filter(block => block.type === 'Row')) {
        expect(rowLayoutStyle(block.props)).toMatchObject({ '--lesson-row-gutter-x-xs': '1.5rem', '--lesson-row-gutter-y-xs': '0rem' });
    }
});

it('preserves inherited widths, equal/auto columns, responsive gutters, offsets and ordering', () => {
    const blocks = importBootstrapGrid([
        { type: 'Group', props: { id: 'row', cssClasses: 'row g-2 gx-lg-4 row-cols-md-3 mb-3', element: 'div' } },
        { type: 'Group', props: { id: 'col', parentId: 'row', cssClasses: 'col-6 col-sm-4 col-lg-auto col-xl offset-sm-2 order-lg-1 p-2', element: 'div' } },
        { type: 'Group', props: { id: 'wrapper', parentId: 'col', cssClasses: 'page-header', element: 'div' } },
    ]);
    expect(blocks[0]).toMatchObject({ type: 'Row', props: { horizontalGap: 2, verticalGap: 2, gutterXLg: 4, columnsMd: 3, marginBottom: 3 } });
    expect(blocks[1]).toMatchObject({ type: 'Column', props: { mobileWidth: 6, smallWidth: 4, width: 4, largeWidthMode: 'auto', extraLargeWidthMode: 'equal', smallOffset: 2, largeOrder: 1, paddingTop: 2, paddingBottom: 2, paddingStart: 2, paddingEnd: 2 } });
    expect(columnLayoutStyle(blocks[1].props)).toMatchObject({ '--lesson-column-width-xs': '50%', '--lesson-column-width-md': `${4 / 12 * 100}%`, '--lesson-column-width-lg': 'auto', '--lesson-column-flex-xl': '1 0 0%' });
    expect(blocks[2].type).toBe('Group');
    expect(importBootstrapGrid(blocks)).toEqual(blocks);
});

it('keeps horizontal form labels semantic and associated with controls inside a proper Column', () => {
    const blocks = importBootstrapGrid([
        { type: 'Group', props: { id: 'row', cssClasses: 'row', element: 'div' } },
        { type: 'FormLabel', props: { id: 'label', parentId: 'row', cssClasses: 'col-sm-2 col-form-label', text: 'Email', htmlFor: 'email' } },
    ]);
    expect(blocks[1]).toMatchObject({ type: 'Column', props: { id: 'label-column', parentId: 'row', smallWidth: 2, width: 2 } });
    expect(blocks[2]).toMatchObject({ type: 'FormLabel', props: { id: 'label', parentId: 'label-column', htmlFor: 'email', cssClasses: 'col-form-label' } });
});
