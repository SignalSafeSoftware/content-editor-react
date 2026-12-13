import { describe, expect, it } from 'vitest';
import { dropdownTextContrast, readableDropdownColor, type DropdownRgb } from "../../../src/appearance/contrast/dropdownContrast";

describe('theme dropdown text contrast', () => {
    it('preserves native colors that already meet text contrast', () => {
        expect(readableDropdownColor([62, 63, 58], [255, 255, 255])).toBeNull();
        expect(readableDropdownColor([255, 255, 255], [55, 90, 127])).toBeNull();
    });
    it.each<readonly [DropdownRgb, DropdownRgb]>([
        [[142, 140, 132], [255, 255, 255]],
        [[136, 136, 136], [255, 255, 255]],
        [[255, 255, 255], [243, 150, 154]],
        [[255, 255, 255], [120, 194, 173]],
        [[0, 0, 0], [34, 34, 34]],
    ])('corrects insufficient theme text %j on %j without changing the surface', (ink, surface) => {
        const corrected = readableDropdownColor(ink, surface);
        expect(corrected).not.toBeNull();
        if (!corrected) throw new Error('Expected corrected text');
        expect(dropdownTextContrast(corrected, surface)).toBeGreaterThanOrEqual(4.5);
    });
});

it('uses the non-text contrast threshold for existing outline borders', () => {
    expect(readableDropdownColor([120,120,120],[255,255,255],3)).toBeNull();
    const corrected=readableDropdownColor([68,68,68],[33,37,41],3);
    expect(corrected).not.toBeNull();
    if (!corrected) throw new Error('Expected a corrected outline');
    expect(dropdownTextContrast(corrected,[33,37,41])).toBeGreaterThanOrEqual(3);
});
