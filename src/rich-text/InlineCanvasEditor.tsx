import { EditorActionIcon } from '../editor/chrome/EditorActionIcon';
import { MarkdownEditor } from './MarkdownEditor';

export function InlineCanvasEditor({
    type,
    text,
    headingLevel,
    onChange,
    onClose,
}: Readonly<{
    type: string;
    text: string;
    headingLevel?: number;
    onChange: (text: string) => void;
    onClose: () => void;
}>) {
    return (
        <fieldset

            aria-label="Inline text editor"
            tabIndex={-1}
            className="content-inline-editor"
            data-block-type={type}
            data-heading-level={headingLevel ?? 2}
            data-puck-overlay-portal="true"
            onPointerDown={(event) => event.stopPropagation()}
            onKeyDownCapture={(event) => {
                if (event.key === 'Escape') {
                    event.preventDefault();
                    event.stopPropagation();
                    onClose();
                }
            }}
        >
            <div role="presentation" onClick={(event) => event.stopPropagation()}>
            <MarkdownEditor
                toolbarEnd={
                    <button
                        type="button"
                        className="btn btn-sm btn-outline-primary ms-auto"
                        aria-label="Done editing"
                        title="Done editing"
                        onClick={onClose}
                    >
                        <EditorActionIcon action="done" />
                    </button>
                }
                hideLabel
                focusOnMount
                label={`Edit ${type.toLowerCase()} on canvas`}
                markdown={text}
                onChange={onChange}
            />
            </div>
        </fieldset>
    );
}
