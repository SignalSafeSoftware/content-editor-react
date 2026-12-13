# Current package state

Read the version from `package.json`; release authorization and old validation counts belong to dated history, not this page.

This package owns portable content documents, Bootstrap block definitions/rendering, editor chrome, authoring workspace, rich text, runtime interactions and appearance. Hosts own persistence, authentication, domain workflows, full-document parsing and genuine extension fields.

The implementation is organized by ownership under `src/document`, `src/blocks/bootstrap`, `src/editor`, `src/rich-text`, `src/runtime`, `src/appearance` and `src/internal`. Generated `src/contracts` retains its external generator authority and public names. Public imports remain the established package subpaths; explicit package exports map them directly to their declaring modules.

See [source ownership](architecture/source-ownership.md), [verification](verification.md), [evaluation reconciliation](evaluation.md) and [dated earlier receipts](history/pre-organization-current-state-summary.md). This document makes no package publication or deployment claim.
