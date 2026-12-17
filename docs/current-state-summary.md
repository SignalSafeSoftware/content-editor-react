# Current package state: 0.1.21

Content Editor `0.1.21` is publicly available from npm. It uses exact API Philosophy
runtime `0.4.0`; generated content contracts do not import API compiler tooling.
The dependency refresh preserves editor features, styling, public exports and
content document contracts.

Publication source is `f49b0a20de2828dc16b5fd8c7b2e5dbdf7112806`, tagged `v0.1.21`.
The public archive matches the qualified candidate, including all 330 file bytes
and modes. See the [publication record](changes/0.1.21.md) for digest and workflow
links. This documentation follow-up describes the published release; its updated
documentation is a subsequent repository revision, not a replacement archive or tag.

## Ownership

`ContentPageEditor` is the complete workspace used by the public demo, including
its canvas, element tree, page settings, source editing, history and keyboard
behavior. `contentDocument`, `usePageEditor` and `pageEditorPersistence` are
exported from their declaring owners. Hosts retain persistence, authentication,
domain workflows and extension fields. Hosted editing defaults to memory-only
state, with optional explicit draft/checkpoint persistence and host validation.

Source ownership is organized under `src/document`, `src/blocks/bootstrap`,
`src/editor`, `src/rich-text`, `src/runtime`, `src/appearance` and `src/internal`.
Generated `src/contracts` retains its generator authority. Public exports map
directly to declaring modules.

## Verification

React 18/19 package and installed-consumer checks passed with zero uncovered
statements, branches or functions. Fresh exact-source main analysis covers all
174 eligible executable files. It reports no active code issues or hotspots;
seven existing contextual Safe dependency records were revalidated. The full PR
browser matrix passed all 381 scheduled cases, including 120 contrast cases.

The maintained consumer configuration passes. Supplemental `skipLibCheck=false`
probes reproduce three React Bootstrap 2.10.10 declaration errors in both peer
cohorts, including upstream-only imports without this package. Those probes are
retained as failures; no dependency patch or compiler-flag change hides them.

The existing Pages deployment passed its separate full browser matrix and
aggregate gate. All 148 live files match the qualified artifact from source
`f49b0a20de2828dc16b5fd8c7b2e5dbdf7112806`; its dated workflow is linked in the
showcase record. Later main deployments require their own verification.

See [verification](verification.md), [source ownership](architecture/source-ownership.md),
[release guidance](../RELEASING.md) and the [showcase deployment record](../showcase/README.md).
Earlier dated receipts remain in [history](history/pre-organization-current-state-summary.md).
