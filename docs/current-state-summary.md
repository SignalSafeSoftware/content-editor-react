# Current package state: 0.1.20

The manifest declares the prepared `0.1.20` release. Registry publication,
installed host adoption and GitHub Pages deployment are separate verification
steps; no completed publication is claimed by this source update.

Extract the complete demo content editor into the reusable `ContentPageEditor` workspace, with package-owned canvas, element tree, page settings, source editing, history and keyboard behavior. The public demo now embeds that same editor instead of maintaining a second workspace.

Expose `contentDocument`, `usePageEditor` and `pageEditorPersistence` from their declaring owners. Hosted editing defaults to memory-only state, with explicit optional draft/checkpoint persistence and host document validation. Preserve authored content, preview and save/reopen integration.


The complete editor and simulator behavior is owned in these packages. Hosts keep
transport, authentication, content retention and persistence. Existing active tests
and retained content are not rewritten by these presentation changes.

See the package README for integration and the owning test/build commands in
`package.json`. The coordinated release report records the exact local checks,
packed artifact identities and any remaining publishing or coverage gaps.

## Earlier state and release evidence

The following dated source records are historical; current versions come from the
manifest and current availability comes from the registry/release workflows.

# Current package state

Read the version from `package.json`; release authorization and old validation counts belong to dated history, not this page.

This package owns portable content documents, Bootstrap block definitions/rendering, editor chrome, authoring workspace, rich text, runtime interactions and appearance. Hosts own persistence, authentication, domain workflows, full-document parsing and genuine extension fields.

The implementation is organized by ownership under `src/document`, `src/blocks/bootstrap`, `src/editor`, `src/rich-text`, `src/runtime`, `src/appearance` and `src/internal`. Generated `src/contracts` retains its external generator authority and public names. Public imports remain the established package subpaths; explicit package exports map them directly to their declaring modules.

See [source ownership](architecture/source-ownership.md), [verification](verification.md), [evaluation reconciliation](evaluation.md) and [dated earlier receipts](history/pre-organization-current-state-summary.md). This document makes no package publication or deployment claim.
