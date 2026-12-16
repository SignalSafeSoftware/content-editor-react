# Complete content page editor

`ContentPageEditor` is the same workspace used by the public content-editor demo.
It owns the element tree, Canvas/Settings/Source views, properties, component
picker, history, keyboard commands and preview. A host embeds this workspace
rather than rebuilding it from separate editor controls or a slide editor.

```tsx
import { ContentPageEditor } from '@signalsafe/content-editor-react/ContentPageEditor';
import { createContentDocument } from '@signalsafe/content-editor-react/contentDocument';
import '@signalsafe/content-editor-react/styles.css';

const seed = { id: 'mock-website', document: createContentDocument([]) };

<ContentPageEditor
    seed={seed}
    onChange={(document) => saveUnsavedDocument(document)}
/>;
```

The seed supplies the initial document. Give each opened document a stable ID and
mount a new editor instance when switching documents. `onChange` reports editing
transactions, including undo and redo; it does not run merely because the editor
mounted. Hosts retain loading, save/reopen behavior, permissions and transport.
Use `validate` to reject edits that exceed host-specific document limits.

Without a `persistence` adapter, editing is memory-only and does not write browser
storage. Optional `PageEditorPersistence` supplies draft/checkpoint load and save
operations; the demo owns its local-storage adapter. `PageEditorSessions` can
retain in-memory history and selection across host navigation. These capabilities
remain separate from publishing a saved Page.

`commands`, `status` and `footer` integrate genuine host actions and status without
replacing the workspace. `disabled` prevents editing. The `usePageEditor` and
`pageEditorPersistence` subpaths expose the owning state and adapter contracts for
hosts that need those slots. No application API, authentication or simulator
provider is imported by this editor.
