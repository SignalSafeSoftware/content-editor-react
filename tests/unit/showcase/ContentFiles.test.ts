import { afterEach, expect, it, vi } from 'vitest';
import { contentDocumentSchema, createContentDocument } from "../../../showcase/src/document/contentDocument";
import { exportDocument, MAX_IMPORT_BYTES, readImportFile } from "../../../showcase/src/document/contentFiles";
import { createBootstrapBlock } from "../../../src/blocks/bootstrap/bootstrapRegistry";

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
it('reads JSON text and rejects oversized files before reading their content', async () => {
    expect(await readImportFile(new File(['{"version":1}'], 'document.json'))).toBe('{"version":1}');
    const file = new File(['x'], 'too-large.json');
    Object.defineProperty(file, 'size', { value: MAX_IMPORT_BYTES + 1 });
    await expect(readImportFile(file)).rejects.toThrow('4 MB');
});

it('round-trips a valid document at the import byte limit, including multibyte text', async () => {
    const page = createContentDocument().pages[0];
    const blocks = Array.from({length: 128}, (_, i) => createBootstrapBlock('Text', String(i)));
    const document = { version: 1 as const, pages: [{ ...page, blocks }] };
    for (const block of blocks) block.props.text = '';
    const available = MAX_IMPORT_BYTES - new Blob([JSON.stringify(document)]).size;
    blocks.forEach((block, i) => {
        const bytes = Math.floor(available / blocks.length) + Number(i < available % blocks.length);
        block.props.text = 'é'.repeat(Math.floor(bytes / 2)) + 'x'.repeat(bytes % 2);
    });
    const createObjectURL = vi.fn<(blob: Blob) => string>(() => 'blob:boundary');
    const BrowserURL = URL;
    vi.stubGlobal('URL', class extends BrowserURL { static createObjectURL = createObjectURL; static revokeObjectURL = vi.fn(); });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    expect(contentDocumentSchema.safeParse(document).success).toBe(true);
    exportDocument(document, 'boundary');
    const blob = createObjectURL.mock.calls[0][0];
    expect(blob.size).toBe(MAX_IMPORT_BYTES);
    expect(JSON.parse(await readImportFile(new File([blob], 'boundary.json')))).toEqual(document);
    blocks[0].props.text += 'a';
    expect(() => exportDocument(document, 'oversize')).toThrow('4 MB');
    expect(createObjectURL).toHaveBeenCalledTimes(1);
});

it.each([
    [new DOMException('Canceled', 'AbortError'), 'The JSON import was canceled.'],
    [new Error('Disk read failed'), 'Could not read the JSON file.'],
])('preserves readable import failures for %s', async (failure, message) => {
    const file = new File(['{}'], 'document.json');
    vi.spyOn(file, 'text').mockRejectedValue(failure);
    const read = readImportFile(file);
    await expect(read).rejects.toThrow(message);
    await expect(read).rejects.toHaveProperty('cause', failure);
});
