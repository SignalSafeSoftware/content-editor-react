import { expect, it } from 'vitest';
import { slideAppearance, spacingStyles } from "../../../src/document/appearance/slideAppearance";
it('keeps absent and explicitly undefined optional presentation values equivalent', () => {
    const absent = {};
    const cleared = { display: undefined, displayMd: undefined, marginLg: undefined, opacity: undefined, objectPosition: undefined, overflowX: undefined };
    expect(slideAppearance(cleared)).toEqual(slideAppearance(absent));
    expect(spacingStyles(cleared)).toEqual(spacingStyles(absent));
});
