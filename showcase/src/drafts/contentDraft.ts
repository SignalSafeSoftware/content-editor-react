import { sanitizeBootstrapHtml } from '@signalsafe/content-editor-react/BootstrapInlineText';
import { EDITOR_THEMES } from '@signalsafe/content-editor-react/editorThemes';
import { z } from 'zod';
import { contentDocumentSchema, type ContentDocument } from '../../../src/page-editor/contentDocument';
import type { BootstrapBlock } from '@signalsafe/content-editor-react/bootstrapRegistry';

const STORAGE_PREFIX = 'signalsafe.content-editor.v1';
export const DRAFT_SAVE_DELAY_MS = 250;
const selectionSchema = z.object({ activePageId: z.string(), selectedId: z.string() }).strict();
const draftSchema = z.object({ version: z.literal(1), savedAt: z.iso.datetime(), document: contentDocumentSchema, selection: selectionSchema }).strict();
const preferencesSchema = z.object({ version: z.literal(1), exampleId: z.string(), theme: z.enum(EDITOR_THEMES) }).strict();
export type DraftSelection = z.infer<typeof selectionSchema>;
export type ContentDraft = z.infer<typeof draftSchema>;
export type DraftLoad = { kind: 'empty' } | { kind: 'saved'; draft: ContentDraft } | { kind: 'invalid'; raw: string } | { kind: 'unavailable' };
export type DraftSave = { kind: 'saved'; savedAt: string } | { kind: 'unavailable' };
function storageScope(): string {
    try { return new URL('./', document.baseURI).pathname; } catch { return '/'; }
}
export function draftStorageKey(exampleId: string): string {
    return `${STORAGE_PREFIX}:${encodeURIComponent(storageScope())}:draft:${exampleId}`;
}
function preferencesKey(): string { return `${STORAGE_PREFIX}:${encodeURIComponent(storageScope())}:preferences`; }
/** Repair the original importer's split paragraphs without replacing authored text. */
function restoreSandstoneInlineCode(exampleId: string, document: ContentDocument): ContentDocument {
    if (exampleId !== 'sandstone-reference-v3') return document;
    const fragments = new Map([['sandstone-881', 'sandstone-878'], ['sandstone-886', 'sandstone-883'], ['sandstone-891', 'sandstone-888']]);
    const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    return { ...document, pages: document.pages.map(page => {
        const removed = new Set<string>();
        const replacements = new Map<string, string>();
        for (const [codeId, parentId] of fragments) {
            const codeNumber = Number(codeId.slice('sandstone-'.length));
            const ids = [codeNumber - 2, codeNumber - 1, codeNumber, codeNumber + 1].map(id => `sandstone-${id}`);
            const parts = page.blocks.filter(block => ids.includes(block.props.id) && block.props.parentId === parentId);
            if (parts.length !== 4 || !parts.every((block, index): block is Extract<BootstrapBlock, { type: 'Text' }> => block.type === 'Text' && block.props.element === 'span' && block.props.id === ids[index])) continue;
            const html = parts.map((block, index) => {
                const text = block.props.format === 'html' ? sanitizeBootstrapHtml(block.props.text) : escape(block.props.text);
                if (index === 2 && block.props.text === '.accordion-body') return `<code>${text}</code>`;
                if (index === 0 && /^This is the (first|second|third) item's accordion body\.$/.test(block.props.text)) return `<strong>${text}</strong>`;
                return text;
            }).join(' ').replace(/(<\/code>)\s+,/g, '$1,');
            replacements.set(ids[0], html);
            ids.slice(1).forEach(id => removed.add(id));
        }
        return { ...page, blocks: page.blocks.filter(block => !removed.has(block.props.id)).map(block => {
            if (block.type === 'NavLink' && ['sandstone-12', 'sandstone-31', 'sandstone-50', 'sandstone-69'].includes(block.props.id) && block.props.text === 'Home (current)') return { ...block, props: { ...block.props, text: 'Home', ariaLabel: 'Home (current)' } };
            if (block.type !== 'Text') return block;
            const merged = replacements.get(block.props.id);
            if (merged) return { ...block, props: { ...block.props, format: 'html' as const, text: merged } };
            if (block.props.text !== '.accordion-body' || block.props.element !== 'span' || fragments.get(block.props.id) !== block.props.parentId || !page.blocks.some(parent => parent.type === 'AccordionItem' && parent.props.id === block.props.parentId)) return block;
            return { ...block, props: { ...block.props, format: 'html' as const, text: '<code>.accordion-body</code>' } };
        }) };
    }) };
}
function loadStoredDraft(exampleId: string, key: string): DraftLoad {
    try {
        const raw = localStorage.getItem(key);
        if (raw === null) return { kind: 'empty' };
        try {
            const result = draftSchema.safeParse(JSON.parse(raw));
            if (!result.success) return { kind: 'invalid', raw };
            const restored = restoreSandstoneInlineCode(exampleId, result.data.document);
            const page = restored.pages.find(page => page.id === result.data.selection.activePageId) ?? restored.pages[0];
            const selectedId = page.blocks.some(block => block.props.id === result.data.selection.selectedId) ? result.data.selection.selectedId : '';
            return { kind: 'saved', draft: { ...result.data, document: restored, selection: { activePageId: page.id, selectedId } } };
        } catch { return { kind: 'invalid', raw }; }
    } catch { return { kind: 'unavailable' }; }
}
function saveStoredDraft(key: string, document: ContentDocument, selection: DraftSelection): DraftSave {
    try {
        const savedAt = new Date().toISOString();
        const draft = draftSchema.parse({ version: 1, savedAt, document, selection });
        localStorage.setItem(key, JSON.stringify(draft));
        return { kind: 'saved', savedAt };
    } catch { return { kind: 'unavailable' }; }
}
export function loadContentDraft(exampleId: string): DraftLoad { return loadStoredDraft(exampleId, draftStorageKey(exampleId)); }
export function saveContentDraft(exampleId: string, document: ContentDocument, selection: DraftSelection): DraftSave { return saveStoredDraft(draftStorageKey(exampleId), document, selection); }
/** Explicit checkpoints are separate from automatic recovery drafts. */
export function loadContentCheckpoint(exampleId: string): DraftLoad { return loadStoredDraft(exampleId, `${draftStorageKey(exampleId)}:checkpoint`); }
export function saveContentCheckpoint(exampleId: string, document: ContentDocument, selection: DraftSelection): DraftSave { return saveStoredDraft(`${draftStorageKey(exampleId)}:checkpoint`, document, selection); }
export function loadEditorPreferences() {
    try { return preferencesSchema.parse(JSON.parse(localStorage.getItem(preferencesKey()) ?? 'null')); }
    catch { return { version: 1, exampleId: 'buttons', theme: 'Sandstone' } as const; }
}
export function saveEditorPreferences(exampleId: string, theme: string): void {
    try { localStorage.setItem(preferencesKey(), JSON.stringify(preferencesSchema.parse({ version: 1, exampleId, theme }))); }
    catch { /* Document saving reports unavailable browser storage through the draft status. */ }
}
