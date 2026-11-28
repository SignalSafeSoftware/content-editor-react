import { editorContainerFluid, EDITOR_CONTAINER_WIDTHS } from '@signalsafe/content-editor-react/EditorContainerFields';
import { describe, expect, it } from 'vitest';
import { columnLayoutStyle, rowLayoutClassName, rowLayoutStyle, stackLayoutStyle, bootstrapSpacing, responsiveContainerClassName } from '@signalsafe/content-editor-react/responsiveLayout';
import { slideAppearance, spacingStyles } from '@signalsafe/content-editor-react/slideAppearance';

describe('responsive slide layout', () => {
    it('shares all root container modes between page and slide inspectors', () => {
        expect(EDITOR_CONTAINER_WIDTHS.map(editorContainerFluid)).toEqual([true, false, 'sm', 'md', 'lg', 'xl', 'xxl']);
    });
    it('preserves row class spacing and distinguishes empty alignment from a missing value', () => {
        expect(rowLayoutClassName({})).toBe('row lesson-responsive-row align-items-stretch');
        expect(rowLayoutClassName({ alignment: '', justify: '' })).toBe('row lesson-responsive-row align-items-');
        expect(rowLayoutClassName({ alignment: 'center', justify: 'between' })).toBe('row lesson-responsive-row align-items-center justify-content-between');
    });
    it.each([
        [true, 'fluid'], [false, 'fixed'], [null, 'fixed'], [undefined, 'fixed'],
        ['sm', 'sm'], ['md', 'md'], ['lg', 'lg'], ['xl', 'xl'], ['xxl', 'xxl'],
    ] as const)('keeps container mode %s as %s', (fluid, expected) => {
        expect(responsiveContainerClassName(fluid)).toBe(`lesson-responsive-container lesson-container-${expected}`);
    });
    it('preserves a mobile span until an explicitly defined breakpoint', () => {
        const style = columnLayoutStyle({ mobileWidth: 4, width: 8 });
        expect(style['--lesson-column-width-xs']).toBe(`${4 / 12 * 100}%`);
        expect(style['--lesson-column-width-sm']).toBe(style['--lesson-column-width-xs']);
        expect(style['--lesson-column-width-md']).toBe(`${8 / 12 * 100}%`);
        expect(style['--lesson-column-width-xxl']).toBe(style['--lesson-column-width-md']);
    });
    it('supports equal and content-width columns without losing later fixed spans', () => {
        const style = columnLayoutStyle({ mobileWidthMode: 'equal', mediumWidthMode: 'auto', extraExtraLargeWidth: 3 });
        expect(style['--lesson-column-flex-xs']).toBe('1 0 0%');
        expect(style['--lesson-column-width-md']).toBe('auto');
        expect(style['--lesson-column-width-xxl']).toBe('25%');
        expect(style['--lesson-column-flex-xxl']).toBe('0 0 auto');
    });
    it('inherits responsive offset and order and supports resetting to zero', () => {
        const style = columnLayoutStyle({ offset: 2, order: 3, smallOffset: 4, mediumOffset: 0, extraLargeOrder: -1 });
        expect(style['--lesson-column-offset-sm']).toBe(`${4 / 12 * 100}%`);
        expect(style['--lesson-column-offset-md']).toBe('0%');
        expect(style['--lesson-column-order-xxl']).toBe(-1);
    });
    it('preserves legacy offset and order activation at medium width', () => {
        const style = columnLayoutStyle({ offset: 3, order: 2 });
        expect(style['--lesson-column-offset-xs']).toBe('0%');
        expect(style['--lesson-column-order-sm']).toBe(0);
        expect(style['--lesson-column-offset-md']).toBe('25%');
        expect(style['--lesson-column-order-md']).toBe(2);
    });
    it('sets responsive row counts and Bootstrap gutter lengths', () => {
        const style = rowLayoutStyle({ gap: 3, columns: 2, columnsLg: 4, gutterXSm: 0, gutterYMd: 5, wrap: false });
        expect(style['--lesson-row-child-width-xs']).toBe('50%');
        expect(style['--lesson-row-child-width-lg']).toBe('25%');
        expect(style['--lesson-row-gutter-x-sm']).toBe('0rem');
        expect(style['--lesson-row-gutter-y-md']).toBe('3rem');
        expect(style.flexWrap).toBe('nowrap');
    });
    it('resets inherited row column counts for independently nested rows', () => {
        expect(rowLayoutStyle({})['--lesson-row-child-width-xs']).toBe('initial');
    });
    it('changes stack direction and gap at authored breakpoints', () => {
        const style = stackLayoutStyle({ direction: 'vertical', directionMd: 'horizontal', gap: 2, gapXxl: 4 });
        expect(style['--lesson-stack-direction-sm']).toBe('column');
        expect(style['--lesson-stack-direction-lg']).toBe('row');
        expect(style['--lesson-stack-gap-xxl']).toBe('1.5rem');
    });
    it('uses the Bootstrap spacing scale rather than pixels', () => {
        expect([0, 1, 2, 3, 4, 5].map(bootstrapSpacing)).toEqual(['0rem', '0.25rem', '0.5rem', '1rem', '1.5rem', '3rem']);
    });
});
describe('shared responsive appearance', () => {
    it('only emits authored breakpoint classes', () => {
        expect(slideAppearance({ displayMd: 'none', paddingLg: '2, 1rem' })).toBe('lesson-display-md lesson-hidden-md lesson-padding-lg');
    });
    it('marks hidden content for authoring visibility without changing preview display values', () => {
        expect(slideAppearance({ display: 'none', displayMd: 'block' })).toContain('lesson-hidden-xs');
        expect(slideAppearance({ display: 'none', displayMd: 'block' })).not.toContain('lesson-hidden-md');
        expect(spacingStyles({ display: 'none' })['--lesson-display-xs']).toBe('none');
    });
    it('parses responsive shorthand with the same scale and exact units as base spacing', () => {
        const style = spacingStyles({ marginMd: '0, 1, 2rem, 3px' });
        expect(style['--lesson-margin-top-md']).toBe('0rem');
        expect(style['--lesson-margin-right-md']).toBe('0.25rem');
        expect(style['--lesson-margin-bottom-md']).toBe('2rem');
        expect(style['--lesson-margin-left-md']).toBe('3px');
    });
    it('does not apply malformed responsive spacing', () => {
        expect(spacingStyles({ paddingSm: 'expression(alert(1))' })['--lesson-padding-top-sm']).toBeUndefined();
    });
    it('applies sizing, opacity, overflow and flex settings without additional CSS', () => {
        expect(spacingStyles({ opacity: 50, maxWidth: '20rem', overflowY: 'auto', flexGrow: true, flexShrink: false, alignSelf: 'end' })).toMatchObject({ opacity: 0.5, maxWidth: '20rem', overflowY: 'auto', flexGrow: 1, flexShrink: 0, alignSelf: 'flex-end' });
    });
});
