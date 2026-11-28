import { z } from 'zod';
import { EDITOR_THEMES } from './editorThemes';

export type CanvasEditorKind = 'content' | 'lesson';
const preferencesSchema = z.object({
    version: z.literal(1),
    theme: z.enum(EDITOR_THEMES),
    colorMode: z.enum(['light', 'dark']).default('light'),
    width: z.number().int().min(240).max(7680).nullable(),
}).strict();
export type CanvasPreferences = z.infer<typeof preferencesSchema>;
const DEFAULT_PREFERENCES: CanvasPreferences = { version: 1, theme: 'Sandstone', colorMode: 'light', width: null };
export function canvasPreferencesKey(editor: CanvasEditorKind): string { return `signalsafe.editor-canvas.v1:${editor}`; }
export function loadCanvasPreferences(editor?: CanvasEditorKind): CanvasPreferences {
    if (!editor) return DEFAULT_PREFERENCES;
    try {
        const raw: unknown = JSON.parse(localStorage.getItem(canvasPreferencesKey(editor)) ?? 'null');
        const parsed = preferencesSchema.safeParse(raw);
        return parsed.success ? parsed.data : DEFAULT_PREFERENCES;
    } catch { return DEFAULT_PREFERENCES; }
}
export function saveCanvasPreferences(editor: CanvasEditorKind, preferences: CanvasPreferences): void {
    try { localStorage.setItem(canvasPreferencesKey(editor), JSON.stringify(preferencesSchema.parse(preferences))); }
    catch { /* Editing remains available if browser preference storage is unavailable. */ }
}
