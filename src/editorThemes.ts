export const EDITOR_THEMES = ['Sandstone', 'Bootstrap', 'Flatly', 'Darkly', 'Litera', 'Lux', 'Minty', 'Slate', 'Superhero', 'Cyborg'] as const;
export type EditorTheme = typeof EDITOR_THEMES[number];
export function isEditorTheme(value: string): value is EditorTheme { return EDITOR_THEMES.some(theme => theme === value); }
export function themeStylesheet(theme: EditorTheme): string { return `${theme.toLowerCase()}.min.css`; }
const DARK_THEMES: ReadonlySet<EditorTheme> = new Set(['Darkly', 'Slate', 'Superhero', 'Cyborg']);
export function themeColorMode(theme: EditorTheme): 'light' | 'dark' { return DARK_THEMES.has(theme) ? 'dark' : 'light'; }

/** Bootswatch's named palettes use Bootstrap's default slot, including visually dark themes. */
export function applyEditorThemePalette(root: HTMLElement, theme: EditorTheme): void {
    root.dataset.bsTheme = 'light';
    root.dataset.editorColorScheme = themeColorMode(theme);
}

export type EditorColorMode = 'light' | 'dark';
export function isEditorColorMode(value: string): value is EditorColorMode { return value === 'light' || value === 'dark'; }
export function editorColorScheme(theme: EditorTheme, mode: EditorColorMode): EditorColorMode { return mode === 'dark' ? 'dark' : themeColorMode(theme); }
