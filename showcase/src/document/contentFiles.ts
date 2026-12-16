import type { ContentDocument } from '../../../src/page-editor/contentDocument';

export const MAX_IMPORT_BYTES = 4_000_000;
export function downloadText(text: string, filename: string, type = 'application/json'): void {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const link = document.createElement('a'); link.href = url; link.download = filename; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
export function exportDocument(document: ContentDocument, exampleId: string): void {
    const text = JSON.stringify(document);
    if (new Blob([text]).size > MAX_IMPORT_BYTES)
        throw new RangeError('This document exceeds the 4 MB portable file limit. Reduce its size before exporting, or copy the JSON from Source.');
    downloadText(text, `content-${exampleId}.json`);
}
export async function readImportFile(file: File): Promise<string> {
    if (file.size > MAX_IMPORT_BYTES) throw new Error('Choose a JSON file smaller than 4 MB.');
    try {
        return await file.text();
    } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') throw new Error('The JSON import was canceled.', { cause: error });
        throw new Error('Could not read the JSON file.', { cause: error });
    }
}
