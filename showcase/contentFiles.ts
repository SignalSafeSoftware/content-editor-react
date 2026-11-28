import type { ContentDocument } from './contentDocument';

export const MAX_IMPORT_BYTES = 4_000_000;
export function downloadText(text: string, filename: string, type = 'application/json'): void {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const link = document.createElement('a'); link.href = url; link.download = filename; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
export function exportDocument(document: ContentDocument, exampleId: string): void {
    downloadText(JSON.stringify(document, null, 2), `content-${exampleId}.json`);
}
export function readImportFile(file: File): Promise<string> {
    if (file.size > MAX_IMPORT_BYTES) return Promise.reject(new Error('Choose a JSON file smaller than 4 MB.'));
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Could not read the JSON file.'));
        reader.onerror = () => reject(new Error('Could not read the JSON file.'));
        reader.onabort = () => reject(new Error('The JSON import was canceled.'));
        reader.readAsText(file);
    });
}
