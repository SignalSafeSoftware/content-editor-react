# Local readiness — 2026-11-25

## Editing parity

Reviewed against lesson authoring: action ownership, selection, focus, shared
keyboard/history commands, sibling drag feedback and read-only Preview. Fixed
Enter/F2 page-property focus being replaced by outline focus. The existing slide
list remains owned by lesson authoring; content documents retain their page list.
The behavior matrix is in EDITING_PARITY.md.

## Draft recovery and JSON transfer

Added local autosave/recovery and main-toolbar whole-document import/export.
Regression coverage includes page/selection/theme restoration, exit flush,
corrupt saved data, storage failures/retry, invalid/oversized files, undoable
imports and stale asynchronous reads. Undo history is session-only.

## GitHub Pages readiness

Production build and asset checker passed. Browser verification used
`/content-editor-react/` on a local preview: both themes, actual MDXEditor JSON,
two-page import, undo/redo, reload recovery, F2 focus, Preview restrictions and
377-pixel layout without horizontal overflow. No browser console errors occurred.
The default entry page remains the content editor with its examples side menu.

Package validation: 431 tests across 37 files passed; coverage was 97.51% statements,
94.62% branches, 100% functions and 98.64% lines. Strict showcase types, package
lint and static build passed. The Pages workflow now runs the asset checker.
Its referenced action tags were verified to exist.

The owning source directory is a local candidate without a Git checkout or remote.
A GitHub repository and Pages configured for GitHub Actions are still required
before publication. Remote CI and a deployed Pages URL have not been verified.
No publication, deployment or push was performed.

## Single-page showcase update

The current entry page combines all 17 existing examples in one editable document and removes the examples side menu. Its page canvas has an independent vertical scroll region beneath the pinned toolbar. The combined document has a separate saved-draft key; prior example drafts remain untouched and seed initial assembly. The browser suite includes explicit scrolling checks at desktop, tablet and mobile widths.

## Complete Sandstone reference

Replaced the simplified main-page examples with the ten-section official snapshot,
converted into 935 native editable blocks. Added portable navbar/navigation,
pagination, form labels/controls/selects/ranges, input addons, compound progress,
and dropdown parts. Source fixtures remain reproducible from the licensed snapshot.
The shared preference/theme options and both showcases now offer ten themes.
Earlier saved demonstration drafts remain untouched under their original keys.
