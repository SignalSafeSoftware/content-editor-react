// @vitest-environment node
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { EDITOR_THEMES, themeStylesheet } from '../../src/appearance/editorThemes';
import { readThemeReferenceCss } from '../browser/support/theme-assets';

const manifest = JSON.parse(readFileSync(new URL('../../assets/theme-integrity.json', import.meta.url), 'utf8'));
it.each(EDITOR_THEMES)('reads the locked production %s theme from its real owner after browser-file moves', async theme => {
    const css = await readThemeReferenceCss(theme);
    expect(createHash('sha256').update(css).digest('hex')).toBe(manifest.files[themeStylesheet(theme)]);
    expect(css.slice(0, 512)).toMatch(/Bootstrap\s+v\d+\.\d+\.\d+/);
});
