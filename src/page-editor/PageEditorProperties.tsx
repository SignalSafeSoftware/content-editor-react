import { EditorContainerFields } from '../editor/inspector/EditorContainerFields';
import type { PageEditorState } from './usePageEditor';

export function PageEditorProperties({ editor }: Readonly<{ editor: PageEditorState }>) {
    const { page, preview, pageRef } = editor;
    return <fieldset className="page-properties editor-panel-fields border-0 m-0" aria-label="Page settings">
        <legend className="h6">Page</legend>
        <fieldset disabled={preview} className="border-0 m-0 p-0"><EditorContainerFields title="Page" name={<label>Page name<input ref={pageRef} className="form-control" maxLength={120} value={page.title} onChange={event => editor.updatePage({ title: event.currentTarget.value })} /></label>}
            width={page.width}
            padding={page.padding} background={page.background}
            onWidth={width => editor.updatePage({ width })}
            onPadding={padding => editor.updatePage({ padding })} onBackground={background => editor.updatePage({ background })} /></fieldset>
    </fieldset>;
}
