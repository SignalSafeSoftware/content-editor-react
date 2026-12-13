import { readFile } from 'node:fs/promises';
import { themeStylesheet, type EditorTheme } from '../../../src/appearance/editorThemes';

/** Read the same locked, package-owned theme source used by the production gallery. */
export function readThemeReferenceCss(theme: EditorTheme): Promise<string> {
    return readFile(new URL(`../../../assets/public/${themeStylesheet(theme)}`, import.meta.url), 'utf8');
}
