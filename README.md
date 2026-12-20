# @signalsafe/content-editor-react

Published `0.1.21` uses API Philosophy runtime `0.4.0`. The public npm archive was verified against the qualified candidate, including all 330 file bytes and modes. See the [publication record](docs/changes/0.1.21.md).

The package manifest is the current version authority. React 18.3.1 and 19.3.1 remain the supported peer cohort; see [current state](docs/current-state-summary.md) and [verification](docs/verification.md) for maintained ownership and validation procedures. Dated publication receipts are preserved in [history](docs/history/pre-organization-current-state-summary.md).

[Documentation](docs/README.md) · [Current state](docs/current-state-summary.md) ·
[Live demo](https://signalsafesoftware.github.io/content-editor-react/) ·
[GitHub](https://github.com/SignalSafeSoftware/content-editor-react) · [MIT license](LICENSE)

Install with `npm install @signalsafe/content-editor-react` and provide the declared React, React DOM,
React Bootstrap and Bootstrap peers. Node 24 is used for development and builds.
Starting with 0.2.0, install `@puckeditor/core@0.24.3` directly if you use the Puck canvas or its types,
including `ContentEditor`, `ContentAuthoringWorkspace`, `ContentCanvasRendering`, `PropertyField`,
`contentEditorInput` and `contentEditorUpdate`. Markdown controls and standalone panels work without Puck.
The static demo uses synthetic example data and runs without a backend.
Publication status and validation scope are recorded in the current-state summary.


Reusable React Bootstrap content composition, extracted from lesson authoring. It owns
component definitions, Bootstrap rendering, the controlled Puck canvas, the component
outline and picker, property and responsive-layout controls, compound starter content,
selection/expansion state, subtree insertion/copy/removal/reordering helpers, and rich text.
It has no dependency on the lesson editor, simulator packages, application APIs or an
editor-shell package.

## Complete page workspace

Use `ContentPageEditor` to embed the full workspace shown in the demo, including
its element tree, canvas, properties and history. See the [host integration guide](docs/content-page-editor.md).
The demo itself consumes this package-owned editor; it has no parallel workspace.

## Embed and configure

Use `createComponentPolicy` from `componentPolicy` to select the supported component types
and optionally replace the editable property definitions for a type. Its palette groups,
containment checks and definitions reflect that selection. Use `ComponentPicker`,
`ContentOutline`, `BootstrapProperties`, `LayoutPropertyFields`, `useContentSelection`,
`bootstrapFamilies`, and `authoringActions` within the host's existing authoring layout.
All imports use their direct owning module; there are no forwarding exports.

`ContentEditor` accepts a typed Puck configuration and document, selected ID, callbacks,
and a rejection revision. The host owns document projection, validation, history and
persistence. Empty selection chooses the root; null represents a selection outside the
content canvas. External changes synchronize without another history entry. Increment
`rejectionRevision` when rejecting a canvas edit to restore the authoritative projection.
Accepted engine changes are not echoed back into Puck. A single component edit uses
`replace`; a root edit uses `replaceRoot` when its merge preserves every property.
Structural changes, multiple-node edits and removed root properties use one full
replacement through Puck's supported functional `setData` API. These replacements
still walk the entire document; they preserve one authoritative transaction rather
than dispatching partially applied documents. Every synchronization excludes Puck
history, so the host remains its owner.

Keep importing this package's `styles.css` for the content UI. Puck 0.24 loads its
own base stylesheet at runtime; a separate `@puckeditor/core/puck.css` import is
unnecessary. Puck shares that stylesheet across mounted editors and releases it
when the last editor unmounts.

Before Puck processes initial or controlled data, `ContentEditor` checks its component
property mappings. Use nested objects with literal, nonnumeric keys and actual dense
arrays. Canonical numeric field names remain supported directly on component
properties, including configured slot children. Nested numeric object keys,
noncanonical numeric names, dotted object keys, sparse arrays and circular mappings
throw a `TypeError` identifying the invalid path. This check preserves input data
and does not replace host document validation. Zone identifiers and document metadata
outside component properties remain opaque. Keep stored opaque maps outside the engine
projection and restore them through the host adapter.

`BootstrapProperties` uses the canonical generated component validators by default.
Hosts can supply `acceptsValue` to enforce their domain's property rules, a narrowed
`properties` list, and their permitted `actions`. Its default actions manipulate content;
slide navigation is enabled explicitly by the lesson host. `ContentInteractionProvider`
owns local component state and delegates host actions to `onAction`; `canExecute` controls
availability. `ContentRuntimeProvider` supports hosts with their own interaction session.

The current component data shapes are generated from the canonical Pydantic contract
closure. Generated names preserve existing saved-format compatibility, including legacy
`Slide*` names. Do not edit `src/contracts` by hand. DeliveryPlus's
`yarn lesson-editor:contracts` regenerates both package closures and
`yarn lesson-editor:check` detects drift. These are component schemas, not lesson workflow
or simulator schemas. Embedding domains remain responsible for full-document semantics.

## Composing an authoring workspace

`ContentAuthoringWorkspace` owns the Canvas/Settings/optional Source tabs, component
picker, outline and inspector portals, viewport controls, selection toolbar and
validated editing commands. Supply controlled `data` and `onChange`, a component
`policy`, parsing and validation callbacks, `maxBlocks`, and the canvas renderer.
The host keeps its document envelope, history, persistence, permissions, providers
and domain rules. `editing` controls authoring; `readOnly` identifies a learner-only
surface separately from editor Preview. Source appears only when `jsonEditor` is
provided. Genuine domain additions use the extension and rendering slots.

For a custom shell, `useContentCanvasController` supplies the same selection,
inline editing, outline navigation, subtree commands and focus restoration. Its
change callback returns whether the host accepted a mutation. `ContentCanvasRendering`
provides `ContentCanvasRenderingProvider` and editable/read-only block renderers;
`bootstrapCanvasConfig` registers the portable Bootstrap canvas surfaces. These
modules import directly from their owning package subpaths and share `styles.css`.

`copyContentFamily(source, target, id, { maxBlocks })` from `contentCopy` returns a
new combined content array, or `null` when the source, budget or resulting tree is
invalid. It duplicates the complete subtree with new identities, remaps internal
references and neutralizes references outside the copied family without mutating
either input. Canonical factories and containment rules reconstruct required owners.
Detached tab content receives a selected tab container and matching navigation;
tab, accordion and carousel items receive an active owner, and navbar toggle/collapse
parts receive their counterpart. Hosts must still parse and validate the resulting
full document against their persisted contract before accepting it.

`NumericDraftField` exports `projectNumericDraft`, `AuthoringNumbers` and
`AuthoringNumberField`. Hosts provide numeric rules; projection supplies safe render
values while `preserve(next)` restores unfinished numeric text after identity-aware
reordering. The context connects fields to the raw draft. `MarkdownContent` renders
GFM and sanitized embedded HTML (including underline); `headingMarkdown` maps
Markdown headings to an authored heading level. `ColumnResizeHandle` reports the
adjacent column IDs and proposed grid width through `onResize`; apply `resizeColumns`
from the same module through the host's accepted-change callback.

These composition APIs are included in the published package. See the
[current state](docs/current-state-summary.md) for publication and validation evidence.

## Rich text and styles

`MarkdownEditor`, `InlineCanvasEditor` and `BootstrapInlineCanvasEditor` provide rich text.
`BootstrapInlineText` owns safe rendering/sanitization and `inlineMarkup` owns authored
markup/URL checks. Plain text stays literal, executable content is rejected and initial
normalization does not emit an authored edit. Import `styles.css` for the shared text
styles; the embedding application supplies Bootstrap CSS and its surrounding layout.

## Slide and lesson integration

The reusable [slide-editor-react](https://github.com/SignalSafeSoftware/slide-editor-react)
package owns deck editing, playback and narration. Its
[live demo](https://signalsafesoftware.github.io/slide-editor-react/) exercises generic slides.
[learning-react](https://github.com/SignalSafeSoftware/learning-react) owns lesson-specific editor composition. The lesson editor selects its
palette through `slideContentPolicy`, adds its core slide components, adapts navigation
and playback to content interactions, and retains slide validation, narration, timing,
transitions, simulator integration, publication and recovery. The saved slide format is
unchanged. Other existing generic text fields may use their owning text primitives;
there is no parallel slide editor in DeliveryPlus.

Run `npm ci --ignore-scripts`, `npm run typecheck`, `npm run lint`, `npm run test:coverage`
and `npm run build`. `npm pack --ignore-scripts` produces portable ESM, declarations, CSS
and a source fingerprint manifest. Local candidate archives are not published releases.

## Sandstone showcase

The editable [component showcase](showcase/README.md) uses the official Bootswatch
Sandstone theme and the built package. Explore nested components, edit properties,
try interactions, change canvas width, and inspect/import/export JSON. Save draft
captures an explicit checkpoint; confirmed Cancel restores it separately from
automatic recovery drafts.
The Pages workflow deploys checked demo assets on main pushes or manual main runs;
pull requests build artifacts without deployment. See RELEASING.md.

## Shared editing contract

`contentEditingCommands` owns component navigation and safe history shortcut
routing. `useContentHistory` owns bounded snapshots and typing groups; hosts can
retain a captured history state across navigation. `contentInsertion` orders
structural families. `contentTreeValidation` owns common relationships, action
references, bounds, media and rich-text safety. `useContentReorderTarget` supplies
the same insertion feedback to native canvas surfaces and the shared outline.
Both the gallery and lesson editor use these owners. The lesson stylesheet imports
the shared editing guides. See [the parity matrix](showcase/EDITING_PARITY.md).

JsonTextEditor and JsonEditor.css own the shared raw JSON surface used by lesson authoring and the standalone content editor. Hosts supply the JSONEditor global; the standalone showcase bundles the pinned runtime locally. Incomplete drafts and the fallback textarea retain exact source text.

Shared editor chrome is rendered by `EditorPanel`, `EditorTabs`, `EditorCollectionRow` and `EditorCanvasToolbar`. Both page and lesson editors consume these components; document policy, workflow actions, content and persistence remain host-owned. Package-owned browser regressions exercise the canonical galleries; DeliveryPlus retains its real host integration tests. See the [browser ownership record](docs/deliveryplus-regression-migration.md). Successful local draft saves are silent; recovery failures retain their actions.

`EditorTabs` accepts an optional `getLabel(item)` callback for visible tab content. Keep `items` and `value` as unique stable IDs; selection, close callbacks, keyboard navigation and panel relationships use those IDs even when visible labels repeat. Omitting `getLabel` preserves string labels.


## Shared editor layout

Both editors use a compact command bar, Layout → Theme/Variant and Panels menus,
Canvas/Settings/Source tabs, and a page-level status bar containing selection
breadcrumbs and keyboard help. Canvas theme, light/dark variant and Bootstrap
width are available from the Canvas settings icon dropdown beside the Canvas tab, independent of site appearance. The content Elements
panel lists root children; page properties live in Settings without a page list row.

The picker groups icon tiles under family headings in Layout, Content, Forms and
Components tabs; lessons add their own Lesson tab. Outline and breadcrumb labels
share picker icons and omit redundant parent-family prefixes. Grid import and
saved-document migration recognize Row/Column classes while preserving responsive
values and ordinary Group wrappers. Inline formatting, including code, remains
editable in the surrounding text. Disclosure selection, authoring guides, overlays,
focus, internal scrollbars and theme-aware controls are shared with lessons.

See [the shared behavior contract](showcase/EDITING_PARITY.md) for ownership and
intentional host differences.

## Registry release

Version 0.1.1 owns the reusable read-only `JsonViewer` (including expand/collapse controls) and `useValidationFocus`, alongside the existing content editing modules.

## 0.1.2

Empty containers and columns use one native insertion guide. Guide actions retain their Puck event boundary, while cycle-safe `layoutSelectionPath` centralizes outline and insertion ancestry. Control observers share one event registration list. Coverage includes the real portable build, scoped theme generation, pointer/keyboard controls, rich-text formatting, and contrast cleanup; the existing thresholds are unchanged.

## GitHub maintenance and verified releases

The maintained source is [SignalSafeSoftware/content-editor-react](https://github.com/SignalSafeSoftware/content-editor-react).
Dependabot checks npm dependencies and GitHub Actions weekly, groups related
updates, and preserves the React 18 peer contract.

The combined React 18/19 coverage gate measures generated validators and the
authored showcase, including its build, reference-conversion and CI runner scripts.
Browser specifications and their Playwright-only fixtures/assertion helpers are
classified as tests. `npm test` and `npm run test:coverage` build the portable
package first so contrast-inventory checks discover the actual package-backed
browser cases. Sonar analysis runs in CI after both peer reports are combined;
the scanner imports that LCOV report only after verifying its source revision.
Automatic Sonar analysis cannot import external coverage reports and must remain
disabled for this project.
The required completion job also checks every eligible executable file against
the native reports, then verifies exact-revision Sonar code findings, hotspot
review, raw overall/new uncovered counts and dependency risks. Missing evidence
fails completion. The shared Python verifier is source-indexed and requires 100%
line and branch coverage itself. Release archive identity guards are maintained
in `scripts/release-artifact.mjs` and exercised by the tooling suite.

Tag workflows retain their existing verification and publication sequence; the
non-tag completion check qualifies the source revision. A tag-only verification
run does not independently establish a fresh Sonar analysis.

Pushes to `main`, pull requests and manual runs enforce strict types, lint, the
unchanged coverage thresholds, the package build, showcase assets and reference
fixtures. A `v<VERSION>` tag runs the same checks and packs one archive. The release
job verifies its SHA-256, package identity and version against the tag, then publishes
that exact archive using npm OIDC trusted publishing and provenance. No long-lived
npm publishing token is needed. The npm trusted publisher is bound to this
repository and `.github/workflows/release.yml`.

Version `0.1.2` was published before this repository existed. Its npm artifact remains
unchanged; provenance applies to future versions released by this workflow. Bump the
package version and commit the change before creating a new matching release tag.

## 0.1.3

Publishes the existing tested editor through the verified GitHub release workflow
with npm trusted publishing and provenance. Runtime behavior, dependencies and
coverage thresholds are unchanged.

## Integrating staged edits and restricted palettes

Wrap the inspector and its workflow buttons in one `InspectorDraftProvider` from
`@signalsafe/content-editor-react/InspectorDrafts`. The standard Save and Review
buttons commit valid staged properties before reading the host document and focus
unresolved edits. Apply controls also remain available. Custom workflow handlers
can use `useCommitInspectorDrafts` and read their current accepted document after
a successful commit.

For a restricted palette, use `policy.createFamily(type, parent, imageFactory)`
after `policy.canContain(parent?.type, type)`. This uses the same policy for the
starter and all its descendants. The standalone family helper retains its full
catalog defaults for callers without a policy.

### Shared editor chrome spacing

`content-editor.css` defines the `--editor-panel-padding`, `--editor-panel-gap`,
`--editor-column-gap`, `--editor-field-gap`, `--editor-label-gap`, row-padding,
and border tokens on `.content-editor-shell`. Content and slide panels consume
these tokens directly; the graph Bootstrap theme consumes the same values with
standalone fallbacks. Field stacks own their gaps, so nested Markdown editors
must not add Bootstrap margin utilities. Canvas-authored padding and selection
outlines remain separate from editor chrome.

`MarkdownEditor` accepts `showLinkControl={false}` to omit link insertion from compact field toolbars while preserving the default toolbar elsewhere.
