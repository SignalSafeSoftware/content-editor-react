# content-editor-react current state

## Version 0.1.6 — release authorized 2026-11-29

The current source preserves the DeliveryPlus installed published runtime baseline and qualifies React 18.3.1 and 19.3.1. New lower dependencies use the already-consumed core 0.7.4, simulator theme 0.13.6 and editor theme 0.3.9 where applicable. The sealed archives identify the original review cohort. Publication was authorized on 2026-11-29; matching release workflows and verified registry archives establish availability. No deployment is included. Older dated release receipts below retain their original versions and publication context.

## Historical November 28, 2026 release and ownership update

The current release is `@signalsafe/content-editor-react@0.1.5`. The repository aligns
GitHub metadata, MIT licensing, published-file contents, documentation and a static
Pages demo. It does not republish an existing npm version. Future runtime releases
must use a new version and pass the package and consumer gates.

Content owns reusable Bootstrap composition, rich text, picker, outline, properties, history primitives, themes, overlays and editor chrome. It has no lesson, simulator, host API or authentication dependency.

Both editors share compact commands, Layout appearance/panel menus, independent
canvas Theme/Variant/Width settings, a page-level breadcrumb status bar, editable
inline code, grid recognition/migration, keyboard focus and edit/Preview guides.
The picker groups families under Layout, Content, Forms and Components; lessons
add their Lesson tools. Host-specific data and workflows stay in adapters.

The demo includes the licensed ten-section Bootswatch Sandstone kitchen sink converted to editable elements, all ten bundled themes, six Bootstrap widths, local recovery drafts, explicit Save draft/Cancel checkpoints, and JSON import/export.

The preceding DeliveryPlus browser checkpoint passed 630 tests in one clean local
run, including all 240 editor/theme/mode/size contrast cases. That result predates
this metadata/Pages preparation and is not a hosted-CI claim. Fresh standalone
checks and actual Pages deployment status are recorded below after verification.

## Publication boundaries

GitHub repository: https://github.com/SignalSafeSoftware/content-editor-react

Expected demo URL: https://signalsafesoftware.github.io/content-editor-react/

Pages uses GitHub Actions; the successful deployments below are the deployment evidence. The repository's visibility is preserved.
Third-party theme, icon, JSONEditor and reference licenses remain separate from
this package's MIT license. No customer records or credentials belong in the demo.

## Fresh standalone checks

Strict types, lint, 661 tests across 73 files, coverage gates, portable build,
showcase types/build and relative-asset/license checks, reference reproducibility,
and npm pack inspection passed on November 28. The manifest and archive include
MIT licensing and maintained docs. Pages is enabled for Actions. The first successful deployment is
[run 46170619974](https://github.com/SignalSafeSoftware/content-editor-react/actions/runs/46170619974),
and its public demo returned HTTP 200. The later 0.1.4 npm release is published; this ownership update changes documentation only.

GitHub initially exposed a transition-end timer surviving jsdom teardown and a
workflow test rendering the full reference unnecessarily. Test-only fixes drain
transition timers and use a minimal valid workflow fixture. All 661 tests and
coverage gates passed again locally; no assertions or coverage thresholds were
removed. Subsequent hosted runs are the deployment authority.

## Editor migration verification

The reusable slide owner is [slide-editor-react](https://github.com/SignalSafeSoftware/slide-editor-react); DeliveryPlus owns lesson contracts, persistence, validation and simulator adapters. Content remains independently reusable. No compatibility forwarding package is introduced.

The 0.1.4 inspector-save, accessible feedback, restricted-starter, page-switching and JSON round-trip release passed 670 package tests. The subsequent full DeliveryPlus browser matrix passed 631/631 tests in one run with four workers and zero retries, failures or skips, including all 240 contrast cases. This documentation-only update does not republish 0.1.4.

## 0.1.5 dependency and lifecycle release

The merged dependency upgrades include Puck 0.24.2, API Philosophy 0.3.5, TypeScript 6 and React Hooks 7. All 673 package tests, strict types, lint, coverage gates, portable and showcase builds pass together. Focus, pending edits, media callbacks and external subscriptions retain their existing behavior. DeliveryPlus adoption and hosted browser verification are separate release gates.
