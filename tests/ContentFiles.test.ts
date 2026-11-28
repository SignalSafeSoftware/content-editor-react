import { afterEach, expect, it, vi } from 'vitest';
import { createContentDocument } from '../showcase/contentDocument';
import { exportDocument, MAX_IMPORT_BYTES, readImportFile } from '../showcase/contentFiles';

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });
it('exports the complete portable document and releases the download URL', async () => {
    const createObjectURL = vi.fn<(blob: Blob) => string>(() => 'blob:content-export');
    const revokeObjectURL = vi.fn();
    const BrowserURL = URL;
    vi.stubGlobal('URL', class extends BrowserURL { static createObjectURL = createObjectURL; static revokeObjectURL = revokeObjectURL; });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const document = createContentDocument();
    exportDocument(document, 'buttons');
    expect(click.mock.contexts[0]).toHaveProperty('download', 'content-buttons.json');
    const blob = createObjectURL.mock.calls[0]?.[0];
    if (!blob) throw new Error('Missing export blob');
    expect(JSON.parse(await readImportFile(new File([blob], 'export.json')))).toEqual(document);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:content-export');
});
it('reads JSON text and rejects oversized files before allocating a reader', async () => {
    expect(await readImportFile(new File(['{"version":1}'], 'document.json'))).toBe('{"version":1}');
    const file = new File(['x'], 'too-large.json');
    Object.defineProperty(file, 'size', { value: MAX_IMPORT_BYTES + 1 });
    await expect(readImportFile(file)).rejects.toThrow('4 MB');
});
