import { EditorActionIcon } from '../../../src/editor/chrome/EditorActionIcon';
import { ReadableDropdownToggle } from '../../../src/appearance/contrast/ReadableDropdownToggle';
import { ReadableDropdownSurface } from '../../../src/appearance/contrast/ReadableDropdownSurface';
import { Dropdown } from 'react-bootstrap';
import { useEffect, useRef, useState } from 'react';
import { parseContentDocument } from '../../../src/page-editor/contentDocument';
import { exportDocument, readImportFile } from './contentFiles';
import type { PageEditorState } from '../../../src/page-editor/usePageEditor';

export function DocumentTransfer({ editor, exampleId }: Readonly<{ editor: PageEditorState; exampleId: string }>) {
    const input = useRef<HTMLInputElement>(null);
    const latest = useRef(editor);
    const mounted = useRef(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    useEffect(() => { latest.current = editor; }, [editor]);
    useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
    const importFile = async (file: File) => {
        if (busy || editor.preview) return;
        const base = JSON.stringify(editor.document);
        setBusy(true); setError('');
        try {
            const text = await readImportFile(file);
            if (!mounted.current) return;
            if (latest.current.preview || JSON.stringify(latest.current.document) !== base) {
                setError('The document changed while the file was being read. Choose the file again to import it.'); return;
            }
            const result = parseContentDocument(JSON.parse(text));
            if (!result.success) { setError('This file is not a valid content pages document. Your current pages were kept.'); return; }
            latest.current.changeDocument(result.data, 'JSON imported');
            latest.current.restoreOutlineFocus();
        } catch (error) {
            if (mounted.current) setError(importFailureMessage(error));
        } finally { if (mounted.current) setBusy(false); }
    };
    return <>
        <input ref={input} type="file" accept="application/json,.json" aria-label="Import JSON file" className="visually-hidden" disabled={editor.preview || busy} tabIndex={-1}
            onChange={event => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ''; if (file) void importFile(file); }} />
        <Dropdown>
            <Dropdown.Toggle as={ReadableDropdownToggle} size="sm" variant="outline-secondary" aria-label="Data" title="Data"><EditorActionIcon action="data" /></Dropdown.Toggle>
            <Dropdown.Menu as={ReadableDropdownSurface} role="menu" aria-label="Data">
                <Dropdown.Item as="button" role="menuitem" disabled={editor.preview || busy} onClick={() => input.current?.click()}>{busy ? 'Importing JSON…' : 'Import JSON'}</Dropdown.Item>
                <Dropdown.Item as="button" role="menuitem" onClick={() => { setError(''); try { exportDocument(editor.document, exampleId); } catch (error) { setError(error instanceof RangeError ? error.message : 'Could not export this document. Copy its JSON from Source.'); } }}>Export JSON</Dropdown.Item>
            </Dropdown.Menu>
        </Dropdown>
        {error && <p role="alert" className="transfer-error text-danger m-0">{error}</p>}
    </>;
}

function importFailureMessage(error: unknown): string {
    if (error instanceof SyntaxError) return 'Enter valid JSON. Your current pages were kept.';
    return error instanceof Error ? error.message : 'Could not import the JSON file. Your current pages were kept.';
}
