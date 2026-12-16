import type { BootstrapBlock } from '../blocks/bootstrap/bootstrapRegistry';
import type { ContentDocument } from './contentDocument';
export type PageEditorSelection = Readonly<{ activePageId: string; selectedId: string }>;
export type PageEditorDraftLoad = { kind: 'empty' } | { kind: 'saved'; draft: { document: ContentDocument; selection: PageEditorSelection; savedAt: string } } | { kind: 'invalid'; raw: string } | { kind: 'unavailable' };
export type PageEditorDraftSave = { kind: 'saved'; savedAt: string } | { kind: 'unavailable' };
export interface PageEditorPersistence {
 load(): PageEditorDraftLoad;
 loadCheckpoint(): PageEditorDraftLoad;
 save(document: ContentDocument, selection: PageEditorSelection): PageEditorDraftSave;
 checkpoint(document: ContentDocument, selection: PageEditorSelection): PageEditorDraftSave;
}
export type PageEditorSeed = Readonly<{ id: string; create?: () => BootstrapBlock[]; document?: ContentDocument }>;
