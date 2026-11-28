import { expect, it } from 'vitest';
import { applyEditorThemePalette, EDITOR_THEMES, themeColorMode } from '../src/editorThemes';
it.each(EDITOR_THEMES)('preserves the native %s palette independently of its visual color scheme', theme => {
    const root = document.createElement('div');
    root.dataset.bsTheme = 'dark';
    applyEditorThemePalette(root, theme);
    expect(root.dataset.bsTheme).toBe('light');
    expect(root.dataset.editorColorScheme).toBe(themeColorMode(theme));
});
