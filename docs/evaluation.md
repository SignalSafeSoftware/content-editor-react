# Implementation reconciliation — December 13, 2026

This section supersedes historical line locations and pending implementation instructions below. The preserved handoff remains an audit receipt. Reconciled against remote `c3bf0026e037e05dfd5c8edd0d4787e097dfc283` plus the existing user-owned closable-tab work; remote-only gallery, tests, licensing, release and source-bound coverage changes were retained. See [ownership](architecture/source-ownership.md) and [verification](verification.md).

| Finding | Current implementation disposition | Concrete evidence / decision |
| --- | --- | --- |
| M01 flat source ownership | Implemented | 111 modules moved into domain/feature owners; generated contracts and public CSS paths stable; explicit package mappings preserve imports. |
| M02 large mixed components | Implemented | Static renderer reduced to dispatch plus private rendering families; interactive component reduced to dispatch plus compound/action/hint/overlay/practice/media families; inspector split into property input, options and action owners. Workspace palette/focus is extracted; the workspace intentionally remains the composition owner rather than a mega-hook. |
| M03 pure definitions import UI | Implemented | Pure image defaults factory; registry runtime closure guarded against React/editor/showcase dependencies. |
| M04 duplicated block knowledge | Implemented | Canonical registry inventory derives portable canvas registration; typed factory/property owners retain exhaustive public contracts. Renderer dispatch stays explicit because rendering behavior differs by family. |
| M05 wildcard public exports | Implemented | 114 established JavaScript/CSS subpath specifiers explicitly target declaring outputs; new private owners do not leak. Installed archive gate covers declarations, all runtime modules and both CSS entries. |
| M06 demo-owned generation inputs | Implemented | Shared licensed asset owner, SHA-256 provenance manifest, shared theme inventory, check-only ordinary build and explicit generation command. |
| M07 cross-owner tests | Implemented | Feature unit/integration folders; ContentComposition split into outline, selection, reorder, family mutation and visual-order suites; workspace's controller/registration/property cases moved to their owners while complete host flows remain integration coverage. |
| M08 source aliases hide package defects | Implemented | Unit aliases derive from explicit exports; separate isolated normal archive consumer installs the locked graph and compiles/bundles every exported module plus representative typed calls. |
| M09 unchecked test types | Implemented | Strict test/browser-fixture tsconfig wired into verify; required positive fixture fields, optional prop omissions, typed union narrowing and Testing Library options corrected without loosening compiler checks. |
| M10 showcase mixes roles | Implemented | Application under showcase/src; browser cases and helpers separated by owner, recursive Playwright discovery and explicit config passed to unchanged protected shard producers. Existing named tooling entry paths are retained because workflow calls/tests own them; this is not a library runtime dependency. |
| M11 unreachable copied browser case | Implemented | Removed dead collection flow after unconditional return; retained the genuine single-page settings/focus assertions with an accurate title. Collection behavior remains in its owning slide host. |
| M12 generated contract workflow | Canonically regenerated and checked | Root found pre-existing canonical drift on both preserved original and candidate. The authoritative DeliveryPlus extractor regenerated the stable paths; exact check passes 421 declarations. AST comparison expanding private helpers proved 163 types + 163 validators + 2 semantic statements behaviorally identical; only private helper order/numbering changed. Final artifacts/peer reports are rebuilt from these canonical bytes. |
| L01 shallow boundary guard | Implemented | Recursive TypeScript AST import/export analysis; nested valid/invalid fixtures; runtime definition closure check. |
| L02 CSS ownership/cascade | Reconciled without runtime rewrite | Existing public aggregate CSS and cascade are contractual; source feature ownership is documented. No arbitrary theme/cascade shuffle is justified by folder count, and generated themes keep one owner. |
| L03 stale current-state receipts | Implemented | Version-neutral current state and verification procedure; old release statements preserved as explicitly historical receipts. |
| L04 embed policy duplication | Implemented | Shared document validation policy consumed by renderer and validator; HTTPS/platform/path/credential/port/hash rules have one implementation. |
| L05 browser fixture/artifact conventions | Implemented | Typed fixture/support folders; horizontal-scroll screenshot uses testInfo.outputPath; existing diagnostics fixture remains shared. |
| L06 inline CI logic and orchestration | Implemented | React19 peer replacement extracted into named script with immutable input/graph assertions; producer names, peer coverage, actual browser execution and combined gate retained. |
| L07 theme notice mismatch | Already resolved upstream; strengthened | Remote notice and CSS headers both 5.3.8; shared integrity inputs retain exact MIT notice. No invented version/license change. |

Validation receipts follow this table. CI/merge/publication status is coordinated by the parent agent and is not implied by this reconciliation.

## Final local verification receipt — December 13, 2026

- Source strict types, strict test/browser types, lint and `git diff --check` passed on the frozen implementation. Exact prior export comparison retained all 112 module specifiers and both public CSS specifiers.
- React 18.3.1 canonical-source coverage: 136 files passed, 1 Activity-only file skipped; 1,254 tests passed and 4 React19-only cases skipped. Statements 99.95%, branches 99.94%, functions/lines 100%.
- React 19.3.1 canonical-source coverage: 137 files and 1,258 tests passed; every coverage metric 100%. The peer installer proved unchanged source/tests/manifests/assets, unrelated installed graph and original scheduler; ReactDOM19 resolves its isolated scheduler0.28.0.
- The two peer builds produced identical source fingerprint maps. Combined reports passed the unchanged **100% per-file** gate: 6,409 statements, 5,164 branches, 1,825 functions and 5,005 lines; 166 files fully covered and 5 empty files skipped.
- Focused browser execution passed 21 distinct behaviors covering workspace settings, inline editing/undo, responsive authoring, native tabs/accordions/dropdowns, theme isolation and empty embeds. Balanced-shard/discovery tests passed and the contrast inventory contains120 cases. Full protected browser-shard execution remains a separate CI producer required before merge.
- Canonical generated-contract check passed421declarations after root used the authoritative extractor to resolve pre-existing private-helper ordering drift. Exported AST equivalence proved163type/163validator/2semantic statements unchanged in behavior. Root current-backend drift check passed exact temporary customer/staff/probe generation against111customer and48staff routes; no host sources edited.
- Normal installed archive, final showcase/reference/theme checks and final archive identity are recorded in the parent integration handoff after this documentation is sealed. No package tag, registry publication or host deployment is implied by these local checks.

---

# Content Editor React: exhaustive evaluation and implementation handoff

## Purpose and scope

This document hands the evaluated organization and correctness work to a future implementation agent. It records the complete pinned audit, reconciles that audit with the subsequently supplied working checkout, and proposes bounded work packages. The present task writes documentation only. It does not perform the source moves, fixes, dependency changes, releases, or generated-artifact updates described below.

The package already contains substantial working separation between document transforms, the canvas engine bridge, React controls, rendering, contracts, and host adapters. The main organizational problem is that those distinctions are difficult to navigate and selectively enforce: 116 source-root files, 130 flat test files, and 80 direct showcase files share directories despite having distinct owners. A few central modules also combine several responsibilities. The remedy is an incremental ownership refactor with public-contract protection, rather than combining small files or introducing additional packages.

The file inventory at the end covers every original audited file, including generated CSS, vendor assets, workflows, documentation, source, browser tests, and fixtures. Its recommended destinations are proposals. A destination does not authorize overwriting a newer file or indicate that a move has already occurred. Files absent from the current checkout require reconciliation rather than automatic restoration.

## Evidence identity and baseline reconciliation

The exhaustive audit evaluated [SignalSafeSoftware/content-editor-react at commit 88a549d8043fee1dd38617a876bb2a8f2029a4d9](https://github.com/SignalSafeSoftware/content-editor-react/tree/88a549d8043fee1dd38617a876bb2a8f2029a4d9). All 375 tracked audit files were obtained from the pinned Git blobs and matched their remote hashes. Source and other inventories were combined into a single 375-file map. Source responsibilities were read fully; the wider audit structurally reviewed the complete repository and inspected high-risk implementations and tests in depth. Inventory coverage is not a claim that every possible runtime path was executed.

The supplied current baseline is HEAD `9a848e1e995e9560dbab1e61cfd6bbd1c81e6c6c` on branch `codex/content-exact-optional-analysis-20261204`. Its package version is `0.1.19`; the audited manifest was `0.1.18`. Against the audit manifest, 285 original files have identical bytes, 28 have different bytes, and 62 are absent. There is one newly tracked path, `.sonarcloud.properties`, outside the original manifest. There are no additional untracked paths outside the original audit manifest. The exact lists and the independently captured Git working-tree status appear before the full inventory.

Two comparisons are intentionally kept distinct. “Matches audited bytes” compares file content with the pinned remote audit. Git's modified/untracked status compares the working tree with the supplied current HEAD. A file can match the audit and still be locally modified against HEAD. Preserve both axes when planning changes. Never use the audit version to reset a file merely because it has the same name, and never assume a missing audit file should be recreated. Recheck the current checkout and its applicable instructions before implementation because this baseline is a captured observation, not a lock on future work.

Every finding below has high confidence for the pinned evidence and **current status unverified**. Newer work may have resolved, partially resolved, replaced, or intentionally retired an affected implementation. The first implementation task records a current disposition for each finding with concrete references and checks. A resolved finding needs evidence and no duplicate fix. A superseded finding needs an explanation of the replacement boundary. A partial finding needs only its remaining work. The original severity and IDs remain stable so independent agents can coordinate without silently renumbering the evaluation.

## Documentation-only artifact impact

The current manifest's `files` allowlist includes the entire `docs` directory. Consequently `docs/evaluation.md` will be included in a future normal npm archive unless that policy changes. Adding this handoff therefore changes future package contents and archive bytes even though runtime source is untouched. This task does not build, reseal, bump versions, alter release fingerprints, or modify package metadata. Any later release must generate its own normal archive and provenance after all intended changes, and account for the added documentation through the existing release procedure.

No root or nested `docs` instructions were present in the supplied current reconciliation. Future work must read whichever instructions exist at that time. This portable package should follow its own React, packaging, generated-contract, accessibility, and peer-dependency conventions. DeliveryPlus-specific SQL, backend CRUD, resource routing, and simulator rules do not become package requirements merely because the audit was coordinated from another workspace.

## Architecture to preserve

### Document and contract ownership

Document-tree operations, default creation, copying, validation, and appearance projection should remain usable without mounting an editor or depending on React component implementations. Generated transport contracts retain their canonical external authority. The generated files are outputs rather than a second handwritten schema source. Folder organization must preserve saved document shapes, IDs, ordering, optional-property behavior, and schema semantics. In particular, moving files does not authorize renaming saved Slide fields, changing accepted document versions, or translating host wire envelopes.

The shared model should represent content-editor concepts. A host's page envelope, persistence protocol, file import/export policy, authentication, storage location, and application commands remain with that host. The showcase is one such host. Move its runtime model rules apart from sample fixtures, but keep those host rules out of the portable document core.

### Block definition and rendering ownership

Bootstrap family definitions may own typed defaults, metadata, layout projections, inspector descriptions, factories, and registration facts where those facts describe the same block family. Keep React renderers and inspector views separate from data-only definitions. A small assembly registry can compose the family definitions into the canvas engine's configuration. Derive mechanically identical lists; retain intentional differences between catalog inventory, insertion recipes, starter compositions, picker categories, and renderer dispatch. They answer different questions and should not be forced into one oversized universal object.

Static rendering and interactive runtime behavior are separate execution modes with shared family semantics. Preserve one deliberate dispatch point in each renderer. Extract existing family helpers into owners when they can move without changing behavior. Avoid introducing a class hierarchy, plugin framework, generic controller framework, service locator, or an additional package simply to hold these files. Small cohesive modules are useful; file count alone is not a reason to merge them.

### Editor and host ownership

The editor owns canvas selection and engine adaptation, inspector composition, outline and palette interactions, history grouping, source editing, rich-text tools, and reusable workspace chrome. Host extensions remain typed slots and callbacks. Preserve controlled and uncontrolled contracts, command availability, selection restoration, focus behavior, accessibility announcements, and callback argument ordering. Workspace extraction must not create a second state authority or move host persistence into a reusable control.

Feature hooks belong with their feature implementation. A hook used only by the canvas controller should move with the canvas owner, not into a broad shared hooks folder. A helper used by unrelated features can have a shared owner only after tracing actual callers. An `internal` directory is not a destination for everything difficult to classify. The appendix provides starting owners; current caller and dependency tracing decides final placement.

### Public imports and peer ownership

The audited wildcard export map makes all 112 emitted module paths reachable, including implementation and generated modules. Existing consumers use direct subpaths. Physical source moves and public API retirement are separate operations. Before moving a module, inventory supported and known consumer imports, then map the existing published subpath to the new emitted file through explicit package export/build mapping. Preserve both runtime and declaration targets. Do not leave forwarding-only source modules or add a root barrel to mask a move.

An explicit public map can improve ownership without immediately shrinking the public contract. Removing previously reachable paths requires a separately scoped compatibility decision and verified consumers. Preserve React, React DOM, React Bootstrap, and Bootstrap peer ownership rather than bundling host copies. Runtime source tests with aliases are useful for iteration; only an actual packed-package consumer verifies the published export map, declarations, CSS, and peer resolution together.

### Styles, assets, and generated ownership

Keep `styles.css` as the supported aggregate stylesheet contract. Internal splitting should preserve import order, specificity, cascade, custom properties, public classes, and authored-content presentation. The generated theme CSS is 2,355,877 bytes, not a handwritten component requiring decomposition. Its organization issue is input ownership and reproducibility. Third-party themes need an explicit shared asset owner and provenance, while truly demo-only JSON editor assets can remain with the demo.

Current host-derived selectors are real integration contracts even when their names are undesirable. Introduce neutral shared classes only through a coordinated migration of actual consumers. A folder refactor must not quietly remove lesson, slide, graph, or showcase selectors and hope downstream styling survives. Shared primitives belong in content-editor; slide-specific composition belongs in slide-editor; database-graph application state belongs in its host.

## Proposed target structure

This is a responsibility map rather than a requirement to create every empty directory. Preserve useful module basenames during mechanical moves. Reconcile it with current files and actual callers before creating destinations.

```text
src/
  document/                 # commands, tree operations, validation, appearance projection
  blocks/bootstrap/
    catalog/                # pure family definitions, defaults, small assembling registries
    layout/                 # layout family data and rendering
    content/                # text, image, media and content families
    forms/                  # form family owners
    navigation/             # navigation family owners
    interactive/            # runtime-interactive family owners
  runtime/                  # portable interaction state and runtime adapters
  editor/
    workspace/              # shell composition, host slots, workspace dialogs
    canvas/                 # engine controller, selection, scroll, settings
    inspector/              # inspector composition and field owners
    outline/                # outline behavior and controls
    palette/                # picker and insertion presentation
    chrome/                 # editor chrome commands and controls
    history/                # authoring/history integration
    collection/             # shared collection primitives only
    source/                 # source editing and validation presentation
  rich-text/                # rich-text editing and tool ownership
  appearance/               # themes, contrast, appearance projections
  ui/                       # only controls with demonstrated cross-feature reuse
  contracts/                # generated canonical outputs, never hand edited
  styles/                   # handwritten style owners, aggregate stylesheet retained
assets/themes/              # shared production vendor inputs and provenance manifest
showcase/
  src/                      # host app, document model, persistence and file adapters
  public/                   # demo-only public assets
  reference/                # retained reference fixture inputs if still current
scripts/
  ci/                       # peer cohorts and reusable verification orchestration
  browser/                  # shard and artifact tooling
  reference/                # conversion/check tooling where still current
  build.mjs                 # existing build entrypoint remains discoverable
tests/
  unit/                     # feature-owned pure and component tests
  integration/              # meaningful cross-feature workflows
  package/                  # installed-archive exports, declarations, CSS and peers
  browser/                  # browser specifications and support fixtures
  fixtures/                 # explicit fixture owners
  support/                  # genuinely reusable test infrastructure
docs/
  architecture/             # ownership, dependency and public-contract decisions
  integrations/             # host adapter and package consumption guidance
  quality/                  # check and coverage procedure
  history/                  # dated receipts and release evidence
```

Folder depth should follow cohesion and navigation value. The tree does not require tiny files for each object. The generated contracts remain grouped, family modules may contain several related definitions, and the assembled public styles entry remains available. A deliberate direct import from an owning module is preferable to a forwarding index. A generated emitted file can still be targeted by a preserved explicit public subpath.

## Complete folder assessment

The following assessment concerns the original audit manifest. Counts are direct tracked files, so parent totals should not be added to child counts as though all were recursive totals. The per-file appendix gives the disposition for all 375 original paths.

| Original owner | Assessment and implementation direction |
| --- | --- |
| Repository root | Eleven direct files define manifest, compiler, lint, test, release and documentation entrypoints. Keep conventional configuration discoverable; extract substantial executable orchestration into named scripts only when it improves testing and removes real duplication. Preserve package identity and historical release namespaces. |
| `.github` and `.github/workflows` | One direct policy file plus three workflow files. Preserve effective required checks, event permissions, supported peer cohorts, Pages behavior, provenance and publication controls while reducing duplicated preparation. Current versions are changed and must be reread. |
| `docs` | Five audited documents mix current procedure and historical migration/release status. Separate current truth from dated records; one audited guide is now absent. Do not reconstruct it without confirming intended ownership. The new handoff itself is shipped under current manifest policy. |
| `scripts` | Two direct build/theme tools already handle important production work. The source build is already recursive; do not report it as a nested-folder blocker. Theme generation currently reads demo inputs and writes generated source. Preserve build fingerprints and source identity while changing input ownership. |
| `src` | 116 direct files contain useful existing modules but conceal document, renderer, engine, inspector, runtime, appearance and chrome owners. Use mechanical feature moves first, then independently review central-file extraction. Do not merge cohesive modules merely to lower file count. |
| `src/contracts` | Three generated contract files form an externally owned generation boundary. Keep canonical authority and generator metadata explicit. Review generation and drift checks at the owning source, not by editing generated output. |
| `src/themes` | One generated CSS bundle. Classify generated bytes separately from handwritten complexity. Its generator should be reproducible and its vendor inputs should have a production owner. |
| `tests` | 130 direct files include coherent feature suites, integration tests, boundary cases, package/build tests and broad regression buckets. Group by owner and level, preserving unique malformed-input and lifecycle coverage. Several original tests are now absent; current coverage ownership must be traced before any restoration or deletion. |
| `showcase` | 80 direct files combine runtime host code, examples, browser specifications, browser helpers, and CI tools. Separate these owners, and trace missing current paths instead of copying the old browser organization wholesale. |
| `showcase/public` | Thirteen direct assets/notices plus four JSON editor files and one sprite below nested directories, for 18 recursive files. Some themes feed production generation; other assets support only the demo. Preserve notices, relative URLs and source versions as the owners separate. |
| `showcase/reference` | Five original reference files support conversion and browser fixtures. Determine current reference ownership and usage, including the now-absent original navigation fixture. Retain only justified current fixtures and keep their conversion/check workflow reproducible. |

## Historical verification and limits

The audit verified all 375 remote hashes and parsed 322 TypeScript/TSX/MJS files without syntax diagnostics, five JSON files, and 19 CSS files. It regenerated scoped themes into isolated output and obtained an exact byte match with the committed generated stylesheet. This supports the existing theme generator's reproducibility on those audited inputs; it does not resolve its demo-to-production input ownership.

The static import analysis found no runtime static-import strongly connected component. There was one **type-inclusive** component involving `spacingShorthand`, `bootstrapRegistry`, `responsiveLayout`, `slideAppearance`, and `ContentImage`. Do not describe this as a runtime import cycle. The meaningful dependency-direction issue is that pure catalog/copy/default paths import a React image implementation for a default value. Dynamic behavior, consumer bundler behavior, and all possible module-loader conditions were not exhaustively proven by the graph.

Strict source compiler options, hooks/accessibility linting, generated/output fingerprints, browser peer cohorts, and release safeguards exist. The source project includes `exactOptionalPropertyTypes`; preserve this contract during moves. The source configuration includes source files, not tests. The build is already recursive, whereas the package boundary test scans only immediate source children. These are different mechanisms and require different changes.

The content-editor audit did **not** run a full runtime test suite, a full authoritative typecheck, lint, browser suite, fresh dependency installation, full package build, or publication. Available local dependencies differed from the frozen lock graph; borrowing another package's dependency graph would not support an authoritative pass claim. The report therefore gives static and reproducibility evidence where applicable, and explicitly leaves runtime qualification to implementation. Historical command names below are examples from the audited manifest and must be checked against the current `0.1.19` scripts before use.

No live GitHub branch-protection settings, security advisory service, npm publication state, or actual external host deployment was independently verified. Workflow text demonstrates configured intent, not a claim that every remote protection is enabled. No source change, release, push, deployment, or generated-contract mutation was performed by this documentation task.

## Finding implementation contracts

Each finding is a task candidate after current-baseline reconciliation. The quoted evidence is pinned to the audit revision. Steps are intentionally bounded so an implementation agent can produce reviewable changes without also redesigning unrelated modules. The order and dependency plan later in this document decides which tasks can proceed together.

### M01 — 116 source files share one directory

**Severity:** Medium. **Confidence:** high for pinned evidence. **Current status:** unverified. **Category:** Source ownership.

**Pinned evidence:** [src/ContentAuthoringWorkspace.tsx:95](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/ContentAuthoringWorkspace.tsx#L95). The source root mixes canvas engine adapters, document commands, runtime state, inspectors, appearance and chrome. Only generated contracts and generated theme CSS have subdirectories.

**Why this matters:** Flat placement hides already-existing conceptual boundaries. The goal is faster navigation and enforceable dependency direction; a reduction in source-file count is neither necessary nor an acceptance metric.

**Impacted owners:** Source architecture owner, with feature owners for document, blocks, runtime and editor; packaging owner coordinates public mappings.

**Recommendation:** Move modules into responsibility folders; colocate feature hooks and support. Keep tiny cohesive modules rather than merging by size.

**Bounded implementation steps:**

1. Map current imports and known downstream subpaths before selecting a first family. Record feature hooks and local helpers with the implementation that uses them.

2. Complete recursive boundary and installed-export safeguards first. Move one cohesive owner at a time, retaining module names where useful and updating internal imports directly.

3. Update explicit public subpath targets and declaration targets in the same mechanical slice. Adjust test discovery and configuration paths that follow physical source locations.

4. Keep behavioral extraction out of the move diff; inspect generated output and avoid a collection of forwarding modules at old paths.

**Verification and edge cases:** Run source types, lint, recursive boundary checks, affected feature and integration tests, then installed-archive imports and a declaration consumer. Include nested sibling and parent-relative internal imports, CSS-relative imports, and a host that uses an existing direct module subpath.

**Acceptance criteria:** Every original public path selected for preservation resolves to its new owner; every moved module has a documented responsibility; feature hooks remain colocated; no runtime behavior or saved shape changes. The import graph has no new runtime cycle.

**Current-baseline reconciliation:** Matches audited bytes; independently preserve any dirty work against current HEAD. Most source files match audited bytes, but several are modified against current HEAD. The audit remains a map, not a reset source. Record actual current ownership and reconcile newly introduced controls before selecting move batches. First classify resolved, partial, superseded, retired, or still applicable with current evidence; implement only remaining assigned work.

### M02 — Several central implementations need decomposition

**Severity:** Medium. **Confidence:** high for pinned evidence. **Current status:** unverified. **Category:** Mixed responsibilities.

**Pinned evidence:** [src/ContentAuthoringWorkspace.tsx:95](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/ContentAuthoringWorkspace.tsx#L95). The workspace component spans lines 95–908. InteractiveBootstrapBlocks spans 1,496 physical lines; BootstrapBlockRenderer 794; BootstrapProperties 592. Existing helper functions already expose extraction seams.

**Why this matters:** The large implementations combine composition, dialogs, commands, rendering families and fields that change for different reasons. Existing helpers are concrete seams. A line-count target alone would encourage arbitrary fragmentation.

**Impacted owners:** Workspace, Bootstrap renderer-family, and inspector owners; one integration reviewer follows focus, selection, history and host-slot behavior across the slices.

**Recommendation:** Extract workspace inspector/dialogs/commands, block renderer families, and inspector field owners separately after mechanical moves. Keep one dispatcher and existing host extension slots.

**Bounded implementation steps:**

1. After mechanical placement, list workspace-owned state, callbacks, dialogs, inspector sections and extension slots. Choose an existing coherent section with explicit inputs and outputs.

2. Extract workspace panels/dialogs and command binding without adding another controller or a second source of state. Preserve callback arity, event ordering, keyboard handling and focus restoration.

3. Move existing static and interactive renderer-family helpers into family owners, leaving one intentional dispatcher in each execution mode.

4. Move inspector field owners separately from renderer extraction. Keep mixed cross-feature integration tests and review each slice before combining it with additional extraction.

**Verification and edge cases:** Exercise selection changes, inspector updates, dialogs opening and closing, history grouping, source/visual switching, keyboard focus restoration and host extension slots. Cover controlled/uncontrolled paths, absent optional callbacks, malformed boundary inputs and static versus interactive rendering of the same family.

**Acceptance criteria:** Extracted owners have explicit contracts and a single state authority; existing dispatch semantics and host slots remain available; affected behavior is unchanged under focused integration and package consumption. No generic abstraction is introduced without multiple demonstrated callers.

**Current-baseline reconciliation:** Matches audited bytes; independently preserve any dirty work against current HEAD. The primary workspace still matches audit bytes in the supplied reconciliation, while adjacent controls and callbacks include current dirty work. Re-read all extracted sections and their callers. Do not transplant the old whole workspace over current edits. First classify resolved, partial, superseded, retired, or still applicable with current evidence; implement only remaining assigned work.

### M03 — Data-only catalog operations pull in React rendering

**Severity:** Medium. **Confidence:** high for pinned evidence. **Current status:** unverified. **Category:** Dependency direction.

**Pinned evidence:** [src/bootstrapRegistry.ts:1](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/bootstrapRegistry.ts#L1). bootstrapRegistry imports IMAGE_DEFAULT_PROPS from ContentImage, which imports React and React Bootstrap. Document copy/factory operations therefore depend on a UI implementation.

**Why this matters:** A default value is data. Importing the image component to obtain it makes otherwise pure document factory/copy paths load React rendering dependencies and obscures the lower-level owner.

**Impacted owners:** Pure Bootstrap catalog/default owner, with ContentImage and document-copy maintainers as consumers.

**Recommendation:** Put image defaults and shared block metadata in a data-only owner consumed by both factory and renderer. Separate pure layout projections from inspector metadata where they are mixed.

**Bounded implementation steps:**

1. Trace IMAGE_DEFAULT_PROPS readers and the default-value type. Identify whether it contains mutable nested data and preserve construction/copy semantics.

2. Declare the data defaults in a React-free family definition and import that definition from both the image implementation and catalog/factory owner.

3. Separate pure layout projections from inspector descriptions only where actual mixed dependencies exist; do not combine unrelated layout and UI policies in the new default module.

4. Update public mappings if the declaration location changes while retaining existing supported image imports. Remove the now-reversed component import rather than adding a wrapper.

**Verification and edge cases:** Verify factory output, copy identity and nested-value isolation, default image rendering, missing optional image properties, and document operations imported without editor components. Check the graph for React-free pure owners and differentiate erased type references from runtime edges.

**Acceptance criteria:** Catalog/factory/document operations no longer require a React renderer merely for defaults; the component consumes the same authoritative typed defaults; default documents and rendering remain equivalent.

**Current-baseline reconciliation:** Matches audited bytes; independently preserve any dirty work against current HEAD. The finding is about dependency direction, not a proven runtime cycle. Recheck current imports and value ownership; the supplied source graph had no runtime static-import cycle. First classify resolved, partial, superseded, retired, or still applicable with current evidence; implement only remaining assigned work.

### M04 — Block knowledge is scattered across catalog and adapters

**Severity:** Medium. **Confidence:** high for pinned evidence. **Current status:** unverified. **Category:** Metadata ownership.

**Pinned evidence:** [src/bootstrapCanvasConfig.ts:3](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/bootstrapCanvasConfig.ts#L3). The complete Puck registration list repeats catalog inventory. Labels, inspector definitions, factories, insertion recipes, icons and picker families are spread across separate root modules.

**Why this matters:** Repeated inventory and scattered metadata make adding a family require coordinated edits in many locations. Some parallel lists intentionally serve different purposes and should remain distinct.

**Impacted owners:** Bootstrap family-definition owners and canvas registration owner; palette and insertion recipe owners retain their own distinct presentation choices.

**Recommendation:** Keep family-owned typed definitions and a small assembling registry. Derive mechanically identical registration lists; preserve deliberately distinct picker categories and starter recipes.

**Bounded implementation steps:**

1. For one family, inventory defaults, types, label, inspector data, factory, renderer, engine registration, icon, picker category and starter recipes. Mark each repeated fact as identical or intentional variation.

2. Place identical family facts with the family definition and make a small assembling registry consume them. Derive complete registration membership only where type relationships preserve each component contract.

3. Retain purpose-owned picker ordering, curated recipe combinations and category labels instead of forcing every operation through one universal metadata object.

4. Migrate remaining families in small groups, checking catalog/schema/renderer/inspector completeness after each group.

**Verification and edge cases:** Use the existing schema-to-family-to-renderer matrix, registration coverage, starter composition checks and insertion behavior. Include an omitted registration, duplicate family key and unsupported family as negative cases. Test category order only where it is a product contract.

**Acceptance criteria:** One authoritative definition owns each identical fact, complete registration is mechanically checked, and curated catalog/picker differences remain explicit. Adding a family has a documented finite owner checklist.

**Current-baseline reconciliation:** Matches audited bytes; independently preserve any dirty work against current HEAD. Reconcile current metadata and registry consumers before generalizing. Existing handwritten modules may already represent useful families and should not be merged wholesale. First classify resolved, partial, superseded, retired, or still applicable with current evidence; implement only remaining assigned work.

### M05 — Wildcard exports couple published imports to filesystem layout

**Severity:** Medium. **Confidence:** high for pinned evidence. **Current status:** unverified. **Category:** Public contract.

**Pinned evidence:** [package.json:69](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/package.json#L69). All 112 emitted source module paths are reachable through wildcard exports, including generated and implementation modules. Current hosts use many direct module subpaths.

**Why this matters:** Filesystem reachability currently acts as the public contract. Moving a file can break an otherwise unchanged host unless runtime and declaration export targets are preserved together.

**Impacted owners:** Package export/build maintainer, with known host and downstream package consumers participating in import inventory.

**Recommendation:** Inventory supported paths before moving source. Map existing public subpaths explicitly to new emitted owners and verify declarations/assets through an installed archive. Narrowing the public API is a separately reviewed migration; no forwarding source barrels are needed.

**Bounded implementation steps:**

1. Enumerate current wildcard-reachable emitted modules and known consumer imports, including generated modules and CSS. Classify preservation, documented private intent and any separately scoped retirement.

2. Add an explicit export mapping for preserved subpaths that targets declaring emitted owners. Keep types and runtime conditions aligned and verify any build layout assumptions.

3. Introduce a packed-archive consumer outside source alias resolution before moving modules. Exercise each preserved export and a representative typed import.

4. Treat shrinking formerly reachable exports as separate compatibility work; do not infer authorization from a folder cleanup. Avoid forwarding-only source files and a new root barrel.

**Verification and edge cases:** Pack the actual build, install it into an isolated consumer, import preserved modules, compile declarations with supported module resolution, and resolve styles and peer packages. Include case sensitivity, nested targets, missing targets, generated contracts and downstream direct imports.

**Acceptance criteria:** All preserved published subpaths continue to resolve with their declarations and assets after physical moves. The documented public contract is explicit, and unknown consumer risk is recorded rather than silently discarded.

**Current-baseline reconciliation:** Changed since pinned audit; reread current content and callers. package.json changed from the audit and current version is 0.1.19. Reread the actual current export map before implementing. This handoff makes no claim that the audited wildcard still has identical conditions today. First classify resolved, partial, superseded, retired, or still applicable with current evidence; implement only remaining assigned work.

### M06 — Library build reads inputs from the demo and writes into source

**Severity:** Medium. **Confidence:** high for pinned evidence. **Current status:** unverified. **Category:** Build ownership.

**Pinned evidence:** [scripts/canvas-themes.mjs:8](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/scripts/canvas-themes.mjs#L8). The generator reads showcase/public theme files and overwrites src/themes/canvas-themes.css on every build. scripts/build.mjs invokes generation before compilation. Theme lists are separately maintained here and in src/editorThemes.ts.

**Why this matters:** A reusable production build should not depend on the location of demo-owned assets or rewrite source incidentally. The existing exact generation match is a useful safeguard to retain.

**Impacted owners:** Production build/theme owner, with showcase asset maintainer and provenance/license reviewer as consumers.

**Recommendation:** Give third-party themes a shared asset owner with provenance/notices and one manifest. Add an explicit reproducibility check; decide whether generated CSS is checked in or build output and enforce that policy.

**Bounded implementation steps:**

1. Create a shared production asset owner and a small typed or validated manifest naming theme identity, source revision/version, source file, integrity and required notices. Keep demo-only resources separate.

2. Choose and document one generated-output policy: committed CSS with a check-only regeneration mode, or emitted CSS generated during build. Do not mix the two silently.

3. Make build, generator and theme-selection consumers read the same manifest where their facts are identical. Preserve intentional UI ordering or labels as explicit presentation data.

4. Regenerate in isolated output and compare exact bytes before and after the ownership move. Ensure clean builds and check-only commands leave tracked sources unchanged under the selected policy.

**Verification and edge cases:** Verify deterministic bytes, missing/unknown theme rejection, theme selector coverage, relative asset paths, license presence, CSS scoping and production build without a showcase tree. Include repeated clean generation and failure paths that do not leave partial source updates.

**Acceptance criteria:** Production generation consumes a production-owned manifest and inputs; output policy is enforced; all supported themes and notices survive; check-only mode reports drift without mutating tracked source.

**Current-baseline reconciliation:** Matches audited bytes; independently preserve any dirty work against current HEAD. The audited generated CSS matched exactly at 2,355,877 bytes. That is historical evidence only. Reconcile current generator/theme inputs and do not reseal release metadata during the documentation task. First classify resolved, partial, superseded, retired, or still applicable with current evidence; implement only remaining assigned work.

### M07 — Catch-all suites mix unrelated behavior owners

**Severity:** Medium. **Confidence:** high for pinned evidence. **Current status:** unverified. **Category:** Test organization.

**Pinned evidence:** [tests/RuntimeInputBoundaries.test.mjs:2](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/RuntimeInputBoundaries.test.mjs#L2). RuntimeInputBoundaries spans markup, spacing, grid, tree order, appearance and commands. EditorControlRegressions similarly combines independent control, image, runtime and contrast cases. All 130 test files are flat.

**Why this matters:** Broad regression buckets make ownership and focused selection difficult. Runtime-invalid inputs and workflow matrices remain valuable even when their file names are generic.

**Impacted owners:** Test owners for document, appearance, runtime, controls and renderer families, with integration owner preserving cross-feature workflows.

**Recommendation:** Group tests by owner and test level, splitting only independent sections. Preserve coherent workflow and schema→family→renderer matrices; do not remove tests on names alone.

**Bounded implementation steps:**

1. Classify individual cases by actual production owner and test level. Identify shared setup and genuine cross-owner workflows before splitting broad suites.

2. Move independent markup, spacing, grid, tree, appearance and command sections into their owning suites. Keep schema-family-renderer and end-to-end workflows intact.

3. Replace duplicated setup only where behavior is actually shared; retain locally scoped malformed-input setup and cleanup. Update discovery, coverage and any selectors in the same slice.

4. Record a before/after case mapping, including each currently missing audit suite and any current replacement. Delete no case solely because a similarly named upstream test exists.

**Verification and edge cases:** Run affected suites and related integration selectors, then coverage with current thresholds and per-file ownership. Include malformed values, browser lifecycle cleanup, failure callbacks and test-order isolation. Compare unique behavior rather than only test totals.

**Acceptance criteria:** Each moved case has a clear owner and continues to execute; meaningful integration remains; discovery and coverage include all new locations; no unique regression is lost or replaced by implementation-mirroring tests.

**Current-baseline reconciliation:** Matches audited bytes; independently preserve any dirty work against current HEAD. Several audit suites are absent today and other tests are dirty or untracked against HEAD. Find current successors and preserve their work rather than copying the old flat directory wholesale. First classify resolved, partial, superseded, retired, or still applicable with current evidence; implement only remaining assigned work.

### M08 — Source aliases do not verify the installed export contract

**Severity:** Medium. **Confidence:** high for pinned evidence. **Current status:** unverified. **Category:** Verification boundary.

**Pinned evidence:** [vitest.config.ts:13](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/vitest.config.ts#L13). All package self-imports are redirected to src. Twenty-five suites use those aliases. BuildTooling verifies emitted files, while some actual bundle tests do exercise dist; neither establishes every installed-tarball subpath/declaration.

**Why this matters:** Aliases deliberately bypass package exports. Passing source tests does not establish that an installed consumer can load declarations, stylesheet assets and peers from the archive.

**Impacted owners:** Package qualification/test infrastructure owner, with release maintainer verifying the actual archive boundary.

**Recommendation:** Keep source tests and add separate installed-package qualification without aliases. Test the existing supported module imports, declarations, CSS and peer resolution before refactoring exports.

**Bounded implementation steps:**

1. Keep fast source tests and their intended aliases. Add an independent installed-package test project with no self-import aliases or direct source imports.

2. Build normally, pack the intended archive, install it into an isolated consumer and resolve each preserved module plus stylesheet targets. Record the exact package and peer versions used.

3. Compile a real TypeScript consumer and exercise React rendering for representative public components. Keep archive inspection separate from source coverage and avoid counting borrowed dependencies as frozen-install proof.

4. Add the qualification to the relevant verification/release path without weakening existing bundle, source fingerprint, coverage or peer checks.

**Verification and edge cases:** Cover supported React peer cohorts, runtime ESM imports, declaration consumption, CSS resolution, export condition differences, generated type paths and a known downstream direct import. Include a deliberately missing export target so the check demonstrates failure sensitivity.

**Acceptance criteria:** A committed repeatable check catches broken public runtime, type and asset paths in the packed package without aliases. Source tests still provide fast feature feedback, and archive qualification reports its exact peer graph.

**Current-baseline reconciliation:** Changed since pinned audit; reread current content and callers. vitest.config.ts and BuildTooling tests changed from the audit. Current package qualification may already cover part of this need; inspect actual installed-archive checks before adding another mechanism. First classify resolved, partial, superseded, retired, or still applicable with current evidence; implement only remaining assigned work.

### M09 — The tests directory is outside TypeScript checking

**Severity:** Medium. **Confidence:** high for pinned evidence. **Current status:** unverified. **Category:** Type verification.

**Pinned evidence:** [tsconfig.json:20](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tsconfig.json#L20). Root TypeScript includes src only; showcase/tsconfig.json includes showcase files only. Vitest transforms TS/TSX tests without the missing no-emit test check.

**Why this matters:** Vitest transpilation executes TypeScript tests but does not replace the strict compiler. The configuration gap is confirmed; existing test compilation errors were not established.

**Impacted owners:** Type-checking/test infrastructure owner, with test maintainers resolving genuine resulting diagnostics.

**Recommendation:** Add a strict test tsconfig/check to CI. JavaScript boundary suites can remain JavaScript deliberately; do not infer existing compile errors from this configuration gap.

**Bounded implementation steps:**

1. Add a dedicated no-emit test compiler configuration that inherits the source strictness and includes current TS/TSX test owners and necessary test types. Avoid changing production emit.

2. Handle test-only DOM/Node types and module aliases explicitly. Keep deliberately runtime-invalid JavaScript cases as JavaScript instead of suppressing meaningful TypeScript errors globally.

3. Run the new check to discover actual diagnostics, then fix types at their owner with precise narrowing and fixtures rather than broad casts or disabled strictness.

4. Wire the check into current CI and document how it differs from source typecheck, showcase typecheck and runtime tests.

**Verification and edge cases:** Compile tests across nested folders, JSX, Vitest APIs, setup files and public package imports. Include a small deliberate type-invalid fixture in check tooling only if needed to prove discovery; do not add tests mirroring compiler configuration without value.

**Acceptance criteria:** All intended TS/TSX test files are in a strict no-emit project and current CI executes it. Production emit and source strict flags remain intact; deliberate runtime-invalid JS coverage remains executable.

**Current-baseline reconciliation:** Matches audited bytes; independently preserve any dirty work against current HEAD. Root source-only scope was the audited evidence. Recheck current compiler projects and CI before declaring a missing check or adding a duplicate one. First classify resolved, partial, superseded, retired, or still applicable with current evidence; implement only remaining assigned work.

### M10 — Demo app, browser tests, fixtures and CI tools share one folder

**Severity:** Medium. **Confidence:** high for pinned evidence. **Current status:** unverified. **Category:** Showcase ownership.

**Pinned evidence:** [showcase/composition.ts:9](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/composition.ts#L9). showcase has 80 direct files, 18 public files and five reference files. Runtime composition imports validTree from catalog, which also owns 17 example fixtures. The actual App uses the Sandstone example, while tests consume the broader catalog.

**Why this matters:** App composition importing rules from a fixture catalog ties runtime host behavior to example maintenance. Browser specs and CI tools make runtime navigation harder when they share the same directory.

**Impacted owners:** Showcase host maintainer, browser test/tooling owner and reference fixture owner; production package maintainer reviews boundary imports.

**Recommendation:** Use showcase/src for host code; tests/browser for browser specs/helpers; scripts/browser for CI tooling; retained reference fixtures under a clear fixture owner. Separate runtime document rules from test examples. Keep page envelopes, persistence and file transfer host-owned.

**Bounded implementation steps:**

1. Trace runtime imports, starting with composition validTree and the catalog examples, and separate host document validation/creation from sample fixture data.

2. Move runtime app, document model, persistence and file adapters under showcase/src while keeping host envelopes and Save/Cancel/file transfer outside the portable package.

3. Move actual current browser specs/support to tests/browser and shard/orchestration code to scripts/browser; update Playwright discovery and Vite/TypeScript paths together.

4. Keep vendor public paths stable or update all relative resource consumers. Reconcile missing reference/spec files and intentional current removals rather than recreating the entire audited tree.

**Verification and edge cases:** Build the showcase, run host document/persistence tests, verify default Sandstone startup and sample selection, and exercise browser editing, Source, import/export, Save/Cancel and reload. Check fixture-free runtime imports and browser test discovery counts.

**Acceptance criteria:** Runtime host rules no longer depend on example fixture collections; app, browser and tooling owners are discoverable; public demo assets still resolve; persistence and page-envelope semantics remain host-owned.

**Current-baseline reconciliation:** Matches audited bytes; independently preserve any dirty work against current HEAD. The showcase differs substantially: several host modules changed and many original browser files are missing. The target layout is conditional on the current app and active test strategy. First classify resolved, partial, superseded, retired, or still applicable with current evidence; implement only remaining assigned work.

### M11 — Copied collection test assertions never execute

**Severity:** Medium. **Confidence:** high for pinned evidence. **Current status:** unverified. **Category:** Test correctness.

**Pinned evidence:** [showcase/shared-behaviors.spec.ts:308](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/shared-behaviors.spec.ts#L308). An unconditional return at line 316 leaves lines 318–332 unreachable, despite the test title promising collection keyboard/last-item coverage. Preview assertions also count data-outline-collection nodes absent from the current app.

**Why this matters:** Unreachable assertions cannot prove the named behavior. Copied host selectors can also create a false sense of coverage when the showcase has no such nodes.

**Impacted owners:** Current content-editor browser test owner; collection keyboard behavior belongs to the actual collection host and relevant upstream collection primitive owner.

**Recommendation:** Remove obsolete slide-only branches through an intentional test correction, and assert the actual page/document behavior. Restore collection scenarios only in their owning host; do not count unreachable code as coverage.

**Bounded implementation steps:**

1. Locate the current successor of the audited shared-behaviors case or document its intentional retirement. The original path is absent from the supplied current checkout.

2. For any surviving equivalent, correct the title and assertions to actual page/document behavior. Remove obsolete branches through a clear test correction rather than preserving unreachable code for familiarity.

3. Place collection keyboard/last-item scenarios in a host that actually mounts the collection. Retain shared primitive behavior at its package owner and test this showcase only for its actual integration.

4. Demonstrate the relevant case executes its final meaningful assertion and fails if the expected behavior is broken.

**Verification and edge cases:** Exercise the actual current preview/outline selectors, keyboard navigation and last-item behavior in the proper host, and document the browser case counts before/after. Check absence/empty states without writing assertions after unconditional exits.

**Acceptance criteria:** No active test claims coverage for unreachable branches or nonexistent selectors; each retained collection scenario has a real owning host; retirement or replacement is supported with current evidence.

**Current-baseline reconciliation:** Absent from supplied current checkout; locate replacement/retirement before acting. This audit file is missing today. Do not restore it merely to fix the historical bug. Mark resolved, retired, superseded or remaining after inspecting current browser coverage. First classify resolved, partial, superseded, retired, or still applicable with current evidence; implement only remaining assigned work.

### M12 — Generated contracts depend on an external host generation workflow

**Severity:** Medium. **Confidence:** high for pinned evidence. **Current status:** unverified. **Category:** Contract reproducibility.

**Pinned evidence:** [README.md:66](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/README.md#L66). The three generated contract files name yarn lesson-editor:contracts, a DeliveryPlus-owned command. This repository documents external generation but has no local contract regeneration/drift command in package scripts or its verify workflow.

**Why this matters:** Generated outputs with only an external command reference are difficult to reproduce and drift-check independently. Creating a second handwritten schema would worsen authority ambiguity.

**Impacted owners:** Canonical contract/model generator owner in the upstream host workflow, with content-editor contract consumer and package CI maintainers.

**Recommendation:** Keep one canonical model authority and document its revision/input hashes. Provide a reproducible owner-level generation or check command usable by this package; do not handwrite a second schema or rename saved Slide fields during folder work.

**Bounded implementation steps:**

1. Identify the canonical source revision, generator version, exact inputs and generated output ownership for all three contracts. Document the owner command and access prerequisites in repository-relative or public references.

2. Provide an owner-level reproducible generation/check interface that this package can invoke or consume through a pinned artifact. Include input hashes or equivalent revision evidence.

3. Add a check-only drift path and CI integration that distinguishes unavailable authority from clean generated outputs. Keep generated files immutable to ordinary feature edits.

4. When moving generated contracts or public paths, update build/export mappings and consumers without changing saved model fields or duplicating validators.

**Verification and edge cases:** Regenerate from documented pinned inputs into isolated output and compare, run schema/runtime validator parity cases, and verify both successful and drifted checks. Compile the installed contract imports and test canonical optional/unknown/version semantics.

**Acceptance criteria:** A maintainer can reproduce or check each generated contract from one named authority with revision evidence. Drift is detectable in CI, and file organization preserves current wire and saved-document contracts.

**Current-baseline reconciliation:** Changed since pinned audit; reread current content and callers. README changed from the audit and the host generation workflow may have evolved. Verify current canonical ownership and scripts first; this package handoff cannot authorize edits in an external authority by itself. First classify resolved, partial, superseded, retired, or still applicable with current evidence; implement only remaining assigned work.

### L01 — Boundary test silently misses nested source

**Severity:** Low. **Confidence:** high for pinned evidence. **Current status:** unverified. **Category:** Migration guardrail.

**Pinned evidence:** [tests/packageBoundaries.test.mjs:14](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/packageBoundaries.test.mjs#L14). The test scans only immediate src children and treats parent-relative imports as forbidden. New feature folders would disappear from the scan; a naive recursive extension would reject legitimate internal imports.

**Why this matters:** The existing guard both misses nested files and assumes parent-relative paths leave ownership. A naive recursive scan would create false positives immediately after sensible feature moves.

**Impacted owners:** Package boundary/test infrastructure owner, coordinated with source architecture owner.

**Recommendation:** Resolve imports recursively and enforce actual package ownership/layer direction, with explicit generated-source treatment, before moving modules.

**Bounded implementation steps:**

1. Make file discovery recursive and resolve internal imports against actual file/module rules. Define package/layer ownership rather than forbidding a textual path prefix.

2. Handle generated contracts and styles intentionally. Cover sibling and parent imports that remain inside the package plus actual imports that leave the owned boundary.

3. Add focused fixtures for allowed nested imports, forbidden ownership crossings and unresolved targets. Run the guard before the first mechanical move and after each batch.

**Verification and edge cases:** Demonstrate detection of a forbidden nested file, acceptance of valid nested parent-relative imports, deterministic generated treatment and useful diagnostics for unresolved imports.

**Acceptance criteria:** All source depths are scanned and rules enforce genuine ownership without rejecting legitimate internal feature imports. The guard remains useful after the proposed structure is introduced.

**Current-baseline reconciliation:** Matches audited bytes; independently preserve any dirty work against current HEAD. Recheck the current boundary test. Source build recursion already exists and should not be replaced or blamed for this separate test gap. First classify resolved, partial, superseded, retired, or still applicable with current evidence; implement only remaining assigned work.

### L02 — Styles mix editor chrome, authored content and host-derived selectors

**Severity:** Low. **Confidence:** high for pinned evidence. **Current status:** unverified. **Category:** Style ownership.

**Pinned evidence:** [src/content-editor.css:327](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/content-editor.css#L327). The entry stylesheet imports all themes, then combines rich-text, guides, chrome, scrolling and workspace rules. Layout/workspace rules retain lesson/slide/graph/showcase selectors. The 2,355,877-byte theme bundle is generated, not handwritten complexity.

**Why this matters:** The aggregate stylesheet is a public integration boundary. Separating internal style ownership can improve maintenance, but cascade and host-derived selectors make an unmeasured split risky.

**Impacted owners:** Shared editor style owner, with runtime rendering and downstream slide/data-graph host maintainers for selector coordination.

**Recommendation:** Separate tokens, rich text, shell/panels, engine affordances and authored layout while preserving the aggregate styles.css contract and cascade order. Establish neutral shared classes before any separately scoped host selector migration.

**Bounded implementation steps:**

1. Map rules into tokens, rich text, shell/panels, engine affordances, scrolling and authored layout; record import order and external selector consumers.

2. Split handwritten sections while keeping one aggregate styles.css entry and unchanged rule order initially. Keep generated themes separate from handwritten modules.

3. Introduce neutral shared classes only with counterpart host adapters and a deliberate migration. Preserve existing selectors until their known consumers have moved under that scope.

4. Measure representative editor, static content and downstream layouts after each style slice rather than relying only on CSS parse success.

**Verification and edge cases:** Check theme isolation, rich text, engine guides, inspector/canvas scrolling, selected states, responsive widths, overlays and keyboard focus. Verify 320/430px and increased text sizing where existing supported layouts require it; compare actual child bounds as well as outer containers.

**Acceptance criteria:** Aggregate stylesheet imports continue working, cascade and authored content remain stable, shared classes have explicit owners, and coordinated hosts pass their relevant visual/integration checks.

**Current-baseline reconciliation:** Changed since pinned audit; reread current content and callers. content-editor.css changed from the audit and is dirty against HEAD. Preserve current fixes and reclassify its actual rules before splitting. Do not regenerate or hand-edit the generated theme bundle as a style refactor. First classify resolved, partial, superseded, retired, or still applicable with current evidence; implement only remaining assigned work.

### L03 — Current instructions contain old release status and one-off authorizations

**Severity:** Low. **Confidence:** high for pinned evidence. **Current status:** unverified. **Category:** Documentation authority.

**Pinned evidence:** [README.md:3](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/README.md#L3). The manifest is 0.1.18 while README opens with 0.1.6. Current-state summary leads with 0.1.6 and states 0.1.5 is current; RELEASING includes a 0.1.11 correction and historical authorization.

**Why this matters:** Current usage and dated release receipts answer different questions. Mixed stale version/status text can mislead maintainers and turn a one-time authorization into apparent standing policy.

**Impacted owners:** Package documentation/release procedure owner.

**Recommendation:** Keep current usage/procedure separate from dated records. Put versions in changelog/release metadata and move historical receipts into an explicitly historical section.

**Bounded implementation steps:**

1. Read current manifest, release procedure, README and current-state guide together. Identify authoritative current installation/toolchain/composition guidance.

2. Move historical version receipts and authorizations into dated history or a clearly historical section without deleting provenance. Keep package identity and predecessor namespaces accurate.

3. Avoid scattering a hard-coded current release number through guides where the manifest/changelog already provides authority. Check relative links in the shipped archive.

**Verification and edge cases:** Review documented commands against current scripts, validate local links in repository and archive, and verify dated records cannot be mistaken for current publishing authorization.

**Acceptance criteria:** Current instructions agree with current manifest/toolchain, historical facts remain dated and findable, and no old authorization is presented as permission for a future release.

**Current-baseline reconciliation:** Changed since pinned audit; reread current content and callers. Current version is 0.1.19 and README/docs changed after the audit. The old 0.1.18-versus-0.1.6 mismatch may be resolved or changed; recheck before editing. First classify resolved, partial, superseded, retired, or still applicable with current evidence; implement only remaining assigned work.

### L04 — Validation and rendering differ on embed URL ports

**Severity:** Low. **Confidence:** high for pinned evidence. **Current status:** unverified. **Category:** Policy duplication.

**Pinned evidence:** [src/contentTreeValidation.ts:25](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/contentTreeValidation.ts#L25). validEmbedSource allows approved HTTPS hosts/pathnames without a nondefault-port check, while InteractiveBootstrapBlocks safeEmbedUrl explicitly rejects url.port. An accepted document can therefore render a rejected placeholder.

**Why this matters:** Validation and rendering disagree on URL port acceptance. A document can pass validation but display a rejected placeholder; this is a consistency issue, with no claim of a demonstrated vulnerability.

**Impacted owners:** Pure embed-source policy owner, with document validation and interactive rendering as separate boundary consumers.

**Recommendation:** Use one pure embed-source policy for shared decisions, retaining domain validation messages and safe rendering at their own boundaries.

**Bounded implementation steps:**

1. Compare current validator and renderer policies for the same ordinary document inputs, including approved HTTPS hosts/pathnames and explicit ports. Record intended acceptance semantics before choosing which existing behavior to preserve.

2. Extract one React-free decision function with a precise typed result or predicate. Keep validation messages and rendering fallbacks in their existing boundary owners.

3. Make both consumers call the shared decision function, retaining defensive rendering behavior for untrusted input and avoiding duplicate host/path/port logic.

**Verification and edge cases:** Use a table of permitted and rejected URL shapes, explicit/default/nondefault port decisions, unsupported protocols, malformed values and missing inputs. Assert validation acceptance and renderer acceptance agree on the shared policy while each keeps its own diagnostics/fallback behavior.

**Acceptance criteria:** One pure authority owns the common embed decision, both boundaries agree for supported inputs, and invalid inputs remain handled without losing useful diagnostics. No unrelated embed feature or wire change is introduced.

**Current-baseline reconciliation:** Matches audited bytes; independently preserve any dirty work against current HEAD. Both relevant implementations have current working-tree edits against HEAD even where bytes match the audit. Review current policy and tests; do not overwrite them with a copied audit function. First classify resolved, partial, superseded, retired, or still applicable with current evidence; implement only remaining assigned work.

### L05 — Browser fixtures and screenshot output conventions vary

**Severity:** Low. **Confidence:** high for pinned evidence. **Current status:** unverified. **Category:** Browser diagnostics.

**Pinned evidence:** [showcase/controls.spec.ts:2](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/controls.spec.ts#L2). controls.spec.ts imports raw Playwright test rather than the diagnostic-enforcing visual fixture. Several specs write screenshots to fixed temporary location paths rather than test-scoped artifacts.

**Why this matters:** Diagnostics checked inconsistently across cases leave ordinary failures poorly explained. Fixed temporary screenshot names can collide across workers and do not reliably attach to retained CI results.

**Impacted owners:** Browser diagnostics/support fixture owner, with each spec owner responsible for deliberate exceptions.

**Recommendation:** Move browser support into one owner and consistently use the fixture unless a spec deliberately owns diagnostics. Use testInfo.outputPath/attach so artifacts are isolated and uploaded.

**Bounded implementation steps:**

1. Consolidate browser context/page diagnostics in the current browser support owner. Apply it to ordinary specs and document narrowly scoped tests that intentionally own expected diagnostics.

2. Use testInfo.outputPath and attachments for screenshots or other retained artifacts. Preserve existing meaningful visual outputs and update upload configuration if necessary.

3. When moving specs, update Playwright discovery and shard membership so fixture adoption does not omit previously active cases.

**Verification and edge cases:** Verify console errors, page errors and unexpected warnings fail or attach evidence according to policy; verify an intentional expected-error case remains explicit. Run two workers/retries to confirm output isolation and retention.

**Acceptance criteria:** Ordinary browser cases have consistent diagnostics, deliberate exceptions are local and readable, and artifacts are unique and discoverable through test results.

**Current-baseline reconciliation:** Changed since pinned audit; reread current content and callers. controls.spec.ts and Playwright config changed, and many audited browser helpers are absent. Reuse the current fixture if present instead of recreating the old support layer. First classify resolved, partial, superseded, retired, or still applicable with current evidence; implement only remaining assigned work.

### L06 — Verification orchestration is duplicated and embeds substantial scripts

**Severity:** Low. **Confidence:** high for pinned evidence. **Current status:** unverified. **Category:** CI maintainability.

**Pinned evidence:** [.github/workflows/verify.yml:49](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/.github/workflows/verify.yml#L49). Pages and verification workflows both run installation/build/lint/tests and additional builds occur through pretest hooks. React 19 cohort preparation is a substantial inline Node program.

**Why this matters:** Repeated preparation and substantial inline code increase drift risk. Consolidation is useful only if event permissions, required checks, peer coverage and source provenance remain equivalent.

**Impacted owners:** CI/peer-cohort tooling owner and release maintainer.

**Recommendation:** Extract tested peer/browser tooling and reuse verification jobs where event and permission requirements align. Preserve required checks, complete matrices, exact-source coverage and release provenance.

**Bounded implementation steps:**

1. Compare current Pages, verification and release event/permission needs and identify genuinely identical preparation. Keep separate privileged jobs where those requirements differ.

2. Extract substantial React peer/browser cohort preparation into a named tested script with explicit inputs and outputs. Reuse verification jobs or scripts only where execution semantics align.

3. Account for pretest build hooks when reducing duplicate builds. Preserve exact-source coverage merge inputs, all supported peer cohorts, archive fingerprints and release provenance.

4. Check effective required check names before changing workflow presentation; do not claim live branch protection settings from YAML alone.

**Verification and edge cases:** Validate workflow syntax and run extracted tooling with each supported cohort, incomplete report inputs and failure paths. Compare matrix membership and build/source identity before/after; verify artifact names and merge completeness.

**Acceptance criteria:** Duplicated orchestration is reduced without dropping checks, cohorts, diagnostics or provenance. Each reused unit has explicit responsibilities and failures remain visible.

**Current-baseline reconciliation:** Changed since pinned audit; reread current content and callers. All affected workflow files are changed and dirty against HEAD. Reconcile current security/permission work before restructuring; no release or push is part of this documentation task. First classify resolved, partial, superseded, retired, or still applicable with current evidence; implement only remaining assigned work.

### L07 — Theme notice does not match the bundled Bootstrap version

**Severity:** Low. **Confidence:** high for pinned evidence. **Current status:** unverified. **Category:** Asset provenance.

**Pinned evidence:** [showcase/public/THEME-LICENSE.txt:5](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/public/THEME-LICENSE.txt#L5). The theme notice identifies Bootstrap 5.3.8, whereas the bundled bootstrap.min.css header identifies 5.3.9. Notices and vendor ownership otherwise exist and should be retained.

**Why this matters:** The notice and bundled header identify different Bootstrap versions. Correct provenance is necessary even where rendering bytes are unchanged.

**Impacted owners:** Vendor theme asset/provenance owner.

**Recommendation:** Correct version/source provenance as assets move to their shared owner. Keep copyright and license text with the distributed assets.

**Bounded implementation steps:**

1. Read the current bundled asset header and its documented source, then correct the notice to the actual pinned version. Preserve all copyright and license text.

2. As part of the shared theme manifest work, record the source/version/integrity relationship and ensure production and demo notices follow the assets they describe.

3. Keep an asset update distinct from a notice correction; do not fetch a newer vendor release merely to match a guessed version.

**Verification and edge cases:** Check manifest/header/notice agreement, required notice presence in distributed artifacts and relative resource resolution. Verify that a notice-only correction leaves theme CSS bytes unchanged.

**Acceptance criteria:** Each distributed theme identifies its actual source/version and retains required notices. No silent vendor upgrade is bundled with organization work.

**Current-baseline reconciliation:** Matches audited bytes; independently preserve any dirty work against current HEAD. The pinned mismatch was 5.3.8 in the notice versus 5.3.9 in the CSS header. Recheck current assets before applying that exact textual correction. First classify resolved, partial, superseded, retired, or still applicable with current evidence; implement only remaining assigned work.

## Dependency plan and reviewable implementation slices

These slices describe future assigned implementation. They do not create a series of user-approval prompts for routine decisions. The implementing agent follows its assignment and the current repository instructions, preserves other work, and completes authorized reversible changes with appropriate evidence. Breaking public changes, publishing, deployment, pushes, and unrelated external authority changes remain bounded by their actual authorization. A task can be marked resolved without source changes when current evidence proves newer work already addressed it.

Each slice should identify its owned files before editing. When multiple agents work, declare ownership by feature or module and coordinate shared manifest/export/style files explicitly. Independent slices can proceed in parallel after reconciliation; only work that depends on an unsettled contract needs to wait. Keep mechanical moves, policy changes, extracted behavior, and generated updates reviewable rather than combining all of them into one large diff.

### CE-0: reconcile the current work before implementing findings

**Owner:** implementation coordinator and repository maintainer. **Dependencies:** none. **Findings:** all.

Read current instructions, HEAD, branch, manifest, lockfile, scripts and Git status. Compare the exact changed/missing/new lists below with current contents. Build a finding ledger with original ID, current owner, current evidence, status, remaining work and intended check. Trace source callers, test replacements, source aliases, current export paths and downstream uses. The captured audit is not a command to reconstruct missing tests or overwrite current edits. A changed file requires a fresh read; an identical file can still contain intentional uncommitted work relative to HEAD.

**Deliverable:** a current scope map and small task set, including resolved/superseded findings supported by references. Record `.sonarcloud.properties` as UNMAPPED by the original audit, then inspect it only if it falls within the implementation scope. Record the future packaging impact of this documentation file without altering release metadata.

**Acceptance:** every original finding has a disposition, no dirty file has been reset, and each proposed source change has a current owner. **Rollback:** this slice should primarily produce notes and checks; revert only the implementing agent's own optional documentation changes if needed. Do not roll back pre-existing files to the audit revision.

### CE-1: establish migration safeguards and public-path evidence

**Owner:** package/test infrastructure maintainer. **Dependencies:** CE-0. **Findings:** M05, M08, M09 and L01.

Implement or verify the recursive resolution-aware boundary guard, strict no-emit test project, supported export inventory, and alias-free installed-archive consumer. These guardrails make subsequent file moves measurable. Preserve existing source tests and default build recursion. Public mapping must name runtime and declaration targets together; a migration that leaves a compiling source tree but breaks a consumer's direct import is incomplete.

**Deliverable:** repeatable current checks plus a public-path preservation list tied to known consumers. If an existing current check satisfies a requirement, extend or document it rather than duplicating mechanisms. Add meaningful failure fixtures where the check needs proof of discovery or rejection, while avoiding tests that simply mirror implementation details.

**Acceptance:** nested forbidden ownership is detected, valid nested internal paths pass, intended test TS/TSX compiles strictly, and the actual packed archive can be consumed without source aliases. **Rollback:** remove only the new safeguard/config changes as a unit if they are unsound; do not weaken existing checks to accommodate a speculative target layout. Downstream feature moves wait until their required safeguards are usable.

### CE-2: correct small pure ownership and shared policy seams

**Owner:** pure document/catalog maintainer with image/rendering reviewers. **Dependencies:** CE-0; use CE-1 packaging evidence if public declaration targets move. **Findings:** M03 and L04.

Move image defaults into a data-only family owner and make catalog/factory and rendering consume it. Separately decide and centralize the common embed-source acceptance policy while keeping validation messages and rendering fallback at their boundaries. These are distinct reviewable changes; they can have separate commits and checks. Preserve object copying and optional-property semantics, and avoid silently accepting or rejecting new saved documents while extracting policy.

**Deliverable:** no renderer import for a pure default, and one explicit shared embed decision. Include focused negative and boundary cases rather than a broad framework or a change to all URL policies. Any intended compatibility change in embed acceptance needs its own documented scope and tests, not accidental behavior inherited from whichever copy was moved first.

**Acceptance:** document creation/copy remains equivalent, invalid inputs remain handled, and validator/renderer decisions align for the agreed input table. **Rollback:** each seam is independently reversible by restoring its own imports and tests, while preserving current adjacent edits. A rollback should not restore a divergent security or correctness policy without recording why the new policy was rejected.

### CE-3: make mechanical feature moves with public mappings

**Owner:** source architecture maintainer, one feature owner per batch. **Dependencies:** CE-1 and any CE-2 defaults needed by the first batch. **Findings:** M01, with bounded portions of M04.

Choose a coherent owner such as document transforms or canvas controls. Move files, local hooks and local helpers together; update direct internal imports and explicit public target mapping. Preserve useful names and behavior. Run affected checks and package consumption before starting the next owner. A move diff should not also rename saved fields, replace state machines, adjust appearance policy or restructure unrelated tests.

**Deliverable:** a series of navigable feature folders with a before/after path map, no forwarding-only compatibility modules, and all preserved public subpaths resolving. Update tests and compiler/discovery patterns where physical paths require it. Keep generated files and vendor assets out of ordinary handwritten refactor commits unless that slice explicitly owns them.

**Acceptance:** moves are behavior-preserving, no nested file escapes checks, declaring-module public targets work in the archive, and the static runtime graph has no new cycle. **Rollback:** revert one move slice and its path/export updates together. Never mix that rollback with unrelated current dirty fixes or use a broad reset. Independent pure/rendering/test ownership work can continue while a different feature's move is reviewed.

### CE-4: resolve theme and generated-contract provenance

**Owner:** production asset/build maintainer for themes; canonical model/generator maintainer for contracts. **Dependencies:** CE-0, and CE-1 archive evidence for changed output paths. **Findings:** M06, M12 and L07.

These are separate authorities and may proceed in parallel. For themes, establish a production input manifest, correct actual asset provenance and enforce a clear generated-output policy. For contracts, identify the real source revision and generator interface and make drift checkable without handwritten replacement schemas. Do not make the theme asset move depend on changes to the external contract authority, or vice versa.

**Deliverable:** documented reproducible inputs and check-only behavior for both generated boundaries, with clean outputs and preserved notices/contracts. The generator change should demonstrate exact theme bytes or explicitly document and test a deliberate output difference. A canonical contract change must be generated from its authority and preserve documented compatibility unless that migration is assigned.

**Acceptance:** repeatable isolated generation, useful drift failures, correct distributed notices, and a normal archive that contains all intended outputs. **Rollback:** revert one manifest/generator/output-policy slice together; keep original vendor licenses and canonical outputs intact. Do not hand-edit generated CSS or contract files to force a comparison to pass, and do not reseal publication metadata as part of this documentation work.

### CE-5: decompose central implementations and consolidate identical metadata

**Owner:** workspace, renderer-family and inspector maintainers. **Dependencies:** relevant CE-3 placement and CE-2 pure defaults; CE-1 guardrails. **Findings:** M02 and remaining M04.

Extract one existing helper family, dialog, panel or command-binding section at a time. Define inputs and outputs around the current behavior and preserve one state authority. Keep static and interactive render dispatch explicit. For metadata, distinguish identical facts from intentionally curated picker/recipe differences and consolidate only the identical facts. Do not turn the family definition into a universal UI framework.

**Deliverable:** reviewable extracted owners with tests that exercise actual behavior, including cross-feature selection/history/focus flow. Avoid updating many snapshots merely because extraction changed internal markup; verify which markup is a public or style integration contract first.

**Acceptance:** existing host slots and callback arguments survive, family completeness remains checked, and end-to-end editor workflows behave as before. **Rollback:** return only the extracted section and its imports to the prior owner if the contract is not stable; keep independent pure defaults and mechanical organization already verified. A smaller extraction is preferable to adding wrapper layers to rescue a broad one.

### CE-6: organize tests, showcase, browser tooling and styles

**Owner:** feature test owners, showcase host owner, browser infrastructure owner and shared style owner. **Dependencies:** CE-0 and current owner map; specific code moves only where relevant. **Findings:** M07, M10, M11, L02, L05 and bounded documentation/CI work in L03/L06.

Independent test grouping, current browser diagnostics, and documentation corrections can proceed alongside code extraction. Move actual active browser specifications and support into their owner and update discovery/sharding together. Separate runtime host document rules from example fixtures. Correct obsolete assertions only in current active equivalents. Split styles in cascade-preserving slices and coordinate neutral selector adoption with real downstream consumers.

**Deliverable:** a clear app/test/tooling structure, a case migration ledger, consistent browser artifacts and diagnostics, current docs, and an unchanged supported stylesheet entry. Preserve host envelopes, persistence and file transfer. Keep generated theme bytes separate from handwritten style organization.

**Acceptance:** current browser discovery includes intended cases, unique malformed/lifecycle coverage remains, showcase builds and workflows pass, and downstream visual checks remain stable. **Rollback:** revert one test/discovery or style/import slice together; never restore a missing historical suite just to restore a count. If a shared selector migration is incomplete, retain the existing contract until counterpart consumers are ready.

### CE-7: integrated package and downstream qualification

**Owner:** package/release qualification maintainer and named counterpart owners in slide-editor-react and data-graph. **Dependencies:** only the implemented preceding slices that affect the qualified artifact.

Build and pack through the normal package workflow, then run the alias-free consumer and relevant peer cohorts. Provide the resulting normal built/packed artifact to downstream integration owners. Verify slide-editor's shell/DOM/style protocol and history callback flow; verify data-graph's content-editor composition, appearance and direct import paths. Downstream hosts should adapt to the owning package's public contract rather than copy shared editor controls or load this repository's source files.

**Deliverable:** a concise result ledger naming source revision, lock graph, normal archive identity, commands, affected downstream modules, results and exclusions. This is qualification evidence, not automatic release authorization. A downstream integration can proceed independently where its imports and behavior are unchanged, and waits only for the particular upstream contract or artifact it consumes.

**Acceptance:** all preserved public paths and declared peers work from the actual archive, affected source/integration/browser checks pass, and relevant downstream owners confirm their boundary. **Rollback:** use the prior known-good normal artifact in the consuming integration or revert the individual source slice that caused regression. Do not patch a host copy of shared source or conceal failures with aliases. Publishing, pushing, deploying and version/seal changes occur only within separately assigned authority.

## Cross-repository coordination and sequencing

Content-editor-react is upstream of slide-editor-react and the data-graph host. Shared canvas controls, editor primitives, style contracts and document defaults should be fixed in content-editor's declaring owner. The normal sequence is **owning source change → ordinary build and packed artifact → downstream installed integration check**. A host-specific adapter or layout remains in its host. Avoid importing sibling repository source to make the integration appear fixed; that bypasses both exports and publication ownership.

For slide-editor, coordinate with its workspace shell/style owner for `.slide-authoring`/active-tab DOM expectations, and with the gallery history adapter owner for the optional history group argument. The slide evaluation identifies a gallery adapter that drops this group; that host fix need not wait for a content-editor folder reorganization when the current upstream callback contract already supports it. Conversely, a content-editor class/state protocol change must supply a compatible contract or a scoped counterpart update before slide visual acceptance can finish.

For data-graph, coordinate with the host's editor composition, appearance and package integration owners. Do not move graph-specific application state, data access, persistence or route behavior into this reusable package. If shared source imports change physically, preserve existing published subpaths so the downstream application does not require a simultaneous source rewrite. Keep current `0.x` dependency ranges and lock behavior under explicit review: do not assume semver ranges automatically consume a new minor or that installing a source checkout proves compatibility.

Generated contract authority may be external to all three packages. Only the assigned canonical model/generation owner changes it. This package can improve recorded provenance and a check interface while another agent handles unrelated source organization. Record the exact upstream input revision and generated output identity at the interface. Do not make every independent task wait for that external workflow; block only tasks that actually change the generated contract or depend on new generated shapes.

## Acceptance matrix for the completed assigned implementation

The implementation does not need to perform every optional refactor in this document to complete a smaller assigned slice. For each implemented or declared-resolved finding, report the relevant acceptance evidence and any exclusions. Preserve current check strength, including peer coverage and exact-source provenance, rather than lowering thresholds because files moved.

| Boundary | Required evidence for affected work | Edge cases and limits |
| --- | --- | --- |
| Current baseline | Finding ledger, current instruction read, changed/missing/new reconciliation and preserved dirty work | A byte-identical audit file can still be modified against HEAD; a missing file may have a valid replacement. |
| Public imports | Installed actual archive resolves every preserved module, runtime/type condition and asset target | Case-sensitive paths, generated modules, nested emitted targets and unknown consumer risk. |
| Peer ownership | Supported React/React DOM cohorts and React Bootstrap/Bootstrap peer resolution from consumer | Do not accidentally bundle another React or treat a borrowed dependency graph as lock verification. |
| Source compiler | Current strict source check passes with existing optional-property semantics | Nested files, type-only edges and no broad casts or ignored diagnostics introduced for moves. |
| Test compiler | Intended TS/TSX tests are included in a strict no-emit project | Runtime-invalid JavaScript fixtures remain deliberate; setup and aliases have accurate types. |
| Package boundary guard | Recursive discovery and resolved ownership rules demonstrated | Valid internal parent imports pass; forbidden nested external ownership and unresolved targets fail usefully. |
| Document core | Creation, copying, ordering, IDs and validation behavior remain stable | Shared mutable defaults, missing fields, unknown/runtime-invalid inputs and saved model compatibility. |
| Renderer families | Static/interactive family completeness and existing schema-to-renderer matrices pass | Unsupported families, optional handlers, safe fallbacks and deliberate family mode differences. |
| Workspace integration | Host slots, selection, focus, dialogs, source switching and history remain correct | Controlled/uncontrolled paths, absent optional callbacks and command availability. |
| Metadata | Family facts have one authority and curated lists retain explicit intent | Missing/duplicate registrations and recipe/category ordering where documented. |
| Embed policy | Validator and renderer agree on shared acceptance decisions | Malformed source, protocol, approved host/path and explicit/default/nondefault ports. |
| Themes/contracts | Regeneration/check-only behavior, drift failures and source provenance | Missing inputs, partial failure cleanup, canonical authority availability and generated-output immutability. |
| Styles | Aggregate entry works with stable cascade and affected downstream views | Host selector protocol, theme isolation, responsive dimensions, focus and child clipping. |
| Showcase/browser | Runtime examples are separate, real workflows pass, diagnostics/artifacts are consistent | Test discovery/shards, Save/Cancel, reload/import/export, expected-error exceptions and parallel screenshots. |
| CI/docs | Required check intent, cohorts, current procedure, packed local links and dated history remain clear | Live protection settings are a separate observation; documentation ships in future content-editor archives. |

## Fresh verification commands and reporting requirements

These commands document the audited entrypoints. They were **not run by this documentation task**, and the audit did not establish authoritative runtime/type/lint passes for this package. Before executing them in implementation, reread current `package.json`, lockfile, runtime requirements and scripts; some original test/browser/reference files are absent. If a script was superseded, identify its current equivalent rather than restoring obsolete tooling solely to match this list.

The audited toolchain declared Node `>=24` and `npm@11.21.2`. Prepare the current frozen dependency graph using its actual lockfile and normal installation policy. Do not silently update dependencies for an organization task, and do not use another package's installation as evidence that this lockfile is valid. Installation and required environments need their own result entry.

```sh
npm run typecheck
npm run lint
npm test
npm run test:coverage
npm run build
npm run reference:check
npm run showcase:build
npm run showcase:check
npm run showcase:test
npm run showcase:contrast:check
```

The audited `test` and `test:coverage` have pretest build hooks. Account for that when reporting duration and duplicate work; do not infer separate build proof from an unexecuted hook. Root source typecheck does not replace the proposed test typecheck. A showcase production build includes its own compiler and asset checks, and neither substitutes for browser behavior or actual downstream integration.

Peer report merging requires the complete intended cohort inputs. The audited merge script imposed 100% thresholds per file; the ordinary coverage configuration and merge policy have different roles. Preserve the current policy and report exact inputs rather than running an empty or partial merge and claiming peer qualification.

```sh
npm run test:coverage:merge
npm run showcase:contrast:results
```

Run the new strict test typecheck, recursive boundary command and packed-consumer qualification through their actual names after implementation. The audit did not invent existing script names for these new checks. For folder changes, verify discovery lists and configuration includes before trusting a green suite. For theme/contract changes, run check-only regeneration and compare outputs from pinned inputs. For style or shell changes, run relevant browser and downstream package/host checks. For documentation changes, validate relative links from the actual packed documentation set.

The implementation result should name revision and lock graph, each executed command and result, package/archive identity when used, relevant consumer imports, generated/input comparisons, and exclusions with reasons. Say “not run” for a missing environment or unexecuted check. Historical passes from another audit or a different revision are context, not a current green result. Broaden checks when a shared change or failure justifies it, and avoid repeated full suites once the required evidence is complete without new changes.

## Residual decisions and assumptions

The audit did not establish the complete external consumer set for all 112 wildcard-reachable modules. Until that set is known, preserve existing paths where feasible and classify any narrowing separately. Explicit export/build mapping is the preferred compatibility mechanism for file moves; forwarding-only source wrappers are unnecessary. The exact current export conditions and supported subpaths still require fresh inspection because the manifest changed.

The generated contract authority and accessible regeneration workflow must be confirmed with its owner. This document cannot guarantee that a public package checkout alone has every external input. Record that limitation explicitly while making provenance/check interfaces reproducible. It is not a reason to handwrite parallel schemas or silently accept generated drift.

The current reason for the 62 missing original files is not known from byte reconciliation alone. They may be intentional removals, work that was never present on the local branch, or relocated coverage. Review active replacements and ownership. The exact original count is evidence about the audit snapshot, not a target file count for a future tree.

The theme output policy and final asset manifest format remain implementation decisions. Choose a small mechanism matching current build conventions and demonstrate determinism. Do not introduce a monorepo or asset package without a real distribution requirement. Likewise, proposed folder depth is a navigation aid, not a mandate to fragment every feature.

The desired embed port policy needs explicit current contract evidence. The confirmed issue is disagreement, not a predetermined requirement to broaden acceptance. Keep the common function pure, retain safe boundary handling, and test the selected supported semantics. No vulnerability claim or offensive reproduction follows from this audit observation.

Historical workflow text does not prove current remote branch protections, publication permissions, hosted advisory state, or deployment health. Live service checks, if needed by a later assigned task, should be recorded separately. Preserve historical Sonar and release identifiers rather than renaming external identities as incidental cleanup.


## Appendix A: exact current-baseline reconciliation

This appendix is a captured baseline comparison, not a direction to reset files. “Changed” means bytes differ from the pinned audit; “absent” means the original path was not present in the supplied current checkout. The Git status list below is a separate comparison against current HEAD. Recheck both before editing. Paths newly created by later work are outside this original manifest until reviewed.

### A.1 Changed original paths — 28

- `.github/dependabot.yml`
- `.github/workflows/pages.yml`
- `.github/workflows/release.yml`
- `.github/workflows/verify.yml`
- `CHANGELOG.md`
- `README.md`
- `docs/README.md`
- `docs/dependency-security.md`
- `eslint.config.mjs`
- `package-lock.json`
- `package.json`
- `showcase/DraftStatus.tsx`
- `showcase/README.md`
- `showcase/ShowcaseJsonPanel.tsx`
- `showcase/contentDocument.ts`
- `showcase/contentDraft.ts`
- `showcase/controls.spec.ts`
- `showcase/playwright.config.ts`
- `showcase/useShowcaseEditor.ts`
- `src/EditorTabs.tsx`
- `src/content-editor.css`
- `src/contentEditorUpdate.ts`
- `tests/BuildTooling.test.mjs`
- `tests/ContentEditorUpdate.test.ts`
- `tests/EditorChrome.test.tsx`
- `tests/WorkspaceHostBoundaries.test.mjs`
- `tests/authoringActions.test.ts`
- `vitest.config.ts`


### A.2 Original paths absent from the current checkout — 62

The audit did not establish why each path is absent. Determine whether the behavior or artifact was retired, moved, replaced, or never introduced on this branch. Do not recreate these files merely to satisfy the old inventory. This is particularly important for the unreachable original browser case in M11 and the missing browser/contrast/reference tooling.

- `docs/deliveryplus-regression-migration.md`
- `showcase/canvas-horizontal-scroll.spec.ts`
- `showcase/canvas-menu.ts`
- `showcase/canvas-preferences.spec.ts`
- `showcase/canvas-width.ts`
- `showcase/carousel-guide-edges.spec.ts`
- `showcase/catalog-completion.spec.ts`
- `showcase/check-contrast-matrix.mjs`
- `showcase/ci-shards.mjs`
- `showcase/color-modes.spec.ts`
- `showcase/command-status-bar.spec.ts`
- `showcase/component-guide-fixture.ts`
- `showcase/component-guide-inspection.ts`
- `showcase/component-guides.spec.ts`
- `showcase/component-picker.spec.ts`
- `showcase/component-picker.ts`
- `showcase/compound-fixture.ts`
- `showcase/content-workflow.spec.ts`
- `showcase/control-icons.ts`
- `showcase/data-menu.spec.ts`
- `showcase/dropdown-guides.spec.ts`
- `showcase/dropdown-readability.spec.ts`
- `showcase/dropdown-selection.spec.ts`
- `showcase/editor-fixtures.ts`
- `showcase/editors.spec.ts`
- `showcase/empty-columns.spec.ts`
- `showcase/image-row-picker.spec.ts`
- `showcase/imported-grid.spec.ts`
- `showcase/inspector-scroll.spec.ts`
- `showcase/layout-presets.spec.ts`
- `showcase/native-themes.spec.ts`
- `showcase/outline-names.spec.ts`
- `showcase/overlay-browser.ts`
- `showcase/overlay-matrix.spec.ts`
- `showcase/page-settings.spec.ts`
- `showcase/panels-menu.ts`
- `showcase/property-control-contrast.spec.ts`
- `showcase/reference-fixture.ts`
- `showcase/reference/navbars.html`
- `showcase/run-ci-shard.mjs`
- `showcase/sandstone.spec.ts`
- `showcase/saved-grid-migration.spec.ts`
- `showcase/shared-behaviors.spec.ts`
- `showcase/sidebar-panels.spec.ts`
- `showcase/site-menu.ts`
- `showcase/spinner-grid.spec.ts`
- `showcase/submenus.spec.ts`
- `showcase/text-contrast.ts`
- `showcase/theme-isolation.spec.ts`
- `showcase/themes.spec.ts`
- `showcase/toolbar-geometry.ts`
- `showcase/visual-test.ts`
- `sonar-project.properties`
- `tests/ContrastCLI.test.mjs`
- `tests/ContrastMatrix.test.mjs`
- `tests/DependencyBoundaries.test.mjs`
- `tests/GeneratedValidators.test.ts`
- `tests/ReferenceCLI.test.mjs`
- `tests/ReferenceConverterBoundaries.test.mjs`
- `tests/ShowcaseAppBoundaries.test.tsx`
- `tests/ShowcaseCoverageBoundaries.test.tsx`
- `tests/ShowcaseEntrypoint.test.tsx`


### A.3 New paths outside the original audit — explicitly UNMAPPED

- **UNMAPPED — New tracked:** `.sonarcloud.properties`. Inspect current responsibility and applicable instructions before including it in an implementation slice. No pinned audit finding is asserted for this file.
- New untracked: none outside the original manifest at the captured baseline.

The newly written `docs/evaluation.md` is also outside the original 375-file audit manifest. It is an implementation handoff, not an audited runtime module. Its documentation-only creation is the authorized change in this task, and the current `docs` allowlist means it enters a future ordinary npm archive. Do not represent its contents as a fresh audit of new current files.

### A.4 Preserved working-tree status against current HEAD

The following entries were captured before documentation installation. They belong to existing work and must be preserved. The first column retains Git porcelain's two status positions; an untracked path can still be part of the original remote audit manifest. Paths not listed here may still differ from the remote audit, as A.1 shows.

| Captured Git status | Path | Preservation rule |
| --- | --- | --- |
| ` M` | `.github/dependabot.yml` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `.github/workflows/pages.yml` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `.github/workflows/release.yml` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `.github/workflows/verify.yml` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `.gitignore` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `CHANGELOG.md` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `README.md` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `package-lock.json` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `package.json` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `showcase/contentFiles.ts` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `src/ContentOutline.tsx` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `src/EditorCanvasScroll.tsx` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `src/EditorCanvasSettings.tsx` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `src/EditorSidebarLayout.tsx` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `src/EditorTabs.tsx` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `src/InteractiveBootstrapBlocks.tsx` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `src/authoringActions.ts` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `src/bootstrapGridMigration.ts` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `src/content-editor.css` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `src/contentEditorInput.ts` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `src/contentEditorUpdate.ts` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `src/contentTreeValidation.ts` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `src/useContentCanvasController.tsx` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `tests/BootstrapGridMigration.test.ts` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `tests/ContentEditorBoundary.test.tsx` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `tests/ContentFiles.test.ts` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `tests/EditorChrome.test.tsx` | Preserve existing work; reconcile targeted edits rather than resetting. |
| ` M` | `tests/SandstoneShowcase.test.tsx` | Preserve existing work; reconcile targeted edits rather than resetting. |
| `??` | `tests/CanvasControllerBoundaries.test.mjs` | Preserve existing work; reconcile targeted edits rather than resetting. |
| `??` | `tests/CanvasScrollPointerBoundaries.test.mjs` | Preserve existing work; reconcile targeted edits rather than resetting. |
| `??` | `tests/ContrastFallbackBoundaries.test.mjs` | Preserve existing work; reconcile targeted edits rather than resetting. |
| `??` | `tests/CopyPolicyFailures.test.mjs` | Preserve existing work; reconcile targeted edits rather than resetting. |
| `??` | `tests/EditorControlFailureBoundaries.test.tsx` | Preserve existing work; reconcile targeted edits rather than resetting. |
| `??` | `tests/EditorControlRegressions.test.mjs` | Preserve existing work; reconcile targeted edits rather than resetting. |
| `??` | `tests/EditorPropertyBoundaryInputs.test.mjs` | Preserve existing work; reconcile targeted edits rather than resetting. |
| `??` | `tests/EngineSelectionBridge.test.mjs` | Preserve existing work; reconcile targeted edits rather than resetting. |
| `??` | `tests/InteractiveFallbackRegressions.test.mjs` | Preserve existing work; reconcile targeted edits rather than resetting. |
| `??` | `tests/InteractiveOptionalContracts.test.mjs` | Preserve existing work; reconcile targeted edits rather than resetting. |
| `??` | `tests/MarkdownToolbarBranches.test.mjs` | Preserve existing work; reconcile targeted edits rather than resetting. |
| `??` | `tests/MinimalBootstrapContracts.test.mjs` | Preserve existing work; reconcile targeted edits rather than resetting. |
| `??` | `tests/NavigationCallbackContract.test.mjs` | Preserve existing work; reconcile targeted edits rather than resetting. |
| `??` | `tests/React19ActivityLifecycle.test.mjs` | Preserve existing work; reconcile targeted edits rather than resetting. |
| `??` | `tests/RenderingFallbackContracts.test.mjs` | Preserve existing work; reconcile targeted edits rather than resetting. |
| `??` | `tests/ResizeAndHelpBoundaries.test.mjs` | Preserve existing work; reconcile targeted edits rather than resetting. |
| `??` | `tests/RuntimeFallbackRegressions.test.mjs` | Preserve existing work; reconcile targeted edits rather than resetting. |
| `??` | `tests/RuntimeInputBoundaries.test.mjs` | Preserve existing work; reconcile targeted edits rather than resetting. |
| `??` | `tests/RuntimeOwnershipBoundaries.test.mjs` | Preserve existing work; reconcile targeted edits rather than resetting. |
| `??` | `tests/SelectionViewportBoundaries.test.mjs` | Preserve existing work; reconcile targeted edits rather than resetting. |
| `??` | `tests/WorkspaceHostBoundaries.test.mjs` | Preserve existing work; reconcile targeted edits rather than resetting. |


## Appendix B: complete original-file responsibility map

**Coverage:** all 375 original audited paths appear exactly once in the map below. Each linked path targets the pinned audited commit. Responsibility, destination, disposition and notes are retained from the original file-by-file inventory. “Current comparison” is only the supplied audit-byte reconciliation, not a new code review or a Git cleanliness claim.

The map is a detailed proposal rather than a mandate to create every destination immediately. First use its current owner to plan a bounded slice. For Bootstrap families, the initial map places existing modules under `blocks/bootstrap`; finer family directories in the architecture sketch are optional later navigation refinements, not an instruction to combine moves and extraction. `editor/chrome` is the common chrome owner used in these file mappings. `internal/externalSnapshot` is a specific shared snapshot utility proposal rather than a general holding area for unclassified code. Public import preservation uses explicit runtime/declaration export mapping regardless of physical destination. Missing paths remain historical evidence until current replacement/retirement is known.

### B: Repository root — 11 original files

| Audited path | Responsibility | Recommended destination | Disposition | Notes | Current comparison |
| --- | --- | --- | --- | --- | --- |
| [.gitignore](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/.gitignore) | Generated and local artifact exclusions | `.gitignore` | update-with-moves | Retain ignored outputs; update only for deliberate new output locations. | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [CHANGELOG.md](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/CHANGELOG.md) | Versioned durable release history | `CHANGELOG.md` | normalize | Keep release facts here; normalize heading hierarchy and move historical status commentary out of current usage guides. | CHANGED — reread current implementation and callers. |
| [LICENSE](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/LICENSE) | First-party MIT license | `LICENSE` | keep | Retain independently of third-party theme and JSONEditor notices. | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [README.md](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/README.md) | Usage, public modules, architecture and accumulated release commentary | `README.md` | trim-and-refresh | Keep installation and first embed example; move detailed composition/API guidance to docs and historical release material to changelog/history. Version 0.1.6 introduction differs from manifest 0.1.18. | CHANGED — reread current implementation and callers. |
| [RELEASING.md](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/RELEASING.md) | Release procedure mixed with historical one-off authorization | `RELEASING.md` | split-history | Keep current verification and release procedure; move 0.1.11 correction and 2026-11-29 historical authorization to dated history. | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [eslint.config.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/eslint.config.mjs) | Lint and direct-owner import policy | `eslint.config.mjs` | update-with-moves | Preserve strict hooks/accessibility rules and no-forwarding-exports policy. Make Node tooling glob recursive when scripts move under showcase subfolders. | CHANGED — reread current implementation and callers. |
| [package-lock.json](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/package-lock.json) | Locked npm dependency graph | `package-lock.json` | keep-generated | Parsed all 804 package records; do not hand edit or upgrade dependencies as part of layout work. | CHANGED — reread current implementation and callers. |
| [package.json](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/package.json) | Package identity, scripts, peers and export contract | `package.json` | define-public-contract | Replace implicit file-layout API with explicit build/export mappings while retaining supported current module paths; avoid forwarding source wrappers. | CHANGED — reread current implementation and callers. |
| [sonar-project.properties](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/sonar-project.properties) | First-party source/test/third-party ownership classification | `sonar-project.properties` | simplify-with-test-moves | Replace enumerated Playwright helper lists with directory ownership globs after relocation; preserve generated-validator and authored implementation coverage. | ABSENT — trace replacement or retirement; no automatic restore. |
| [tsconfig.json](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tsconfig.json) | Strict source declarations and compilation | `tsconfig.json` | extend-checks | Keep strict compiler settings and recursive source include; add separate no-emit test configuration, not weaker settings. | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [vitest.config.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/vitest.config.ts) | Source tests, source self-import aliases, coverage and support | `vitest.config.ts` | separate-test-projects | Keep fast source tests; separate packed-export verification without aliases and update support/coverage patterns after moves. | CHANGED — reread current implementation and callers. |

### B: .github — 1 original files

| Audited path | Responsibility | Recommended destination | Disposition | Notes | Current comparison |
| --- | --- | --- | --- | --- | --- |
| [.github/dependabot.yml](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/.github/dependabot.yml) | Dependency-update policy | `.github/dependabot.yml` | keep | Keep update policy; align stale React-18-only commentary with supported peer matrix. | CHANGED — reread current implementation and callers. |

### B: .github/workflows — 3 original files

| Audited path | Responsibility | Recommended destination | Disposition | Notes | Current comparison |
| --- | --- | --- | --- | --- | --- |
| [.github/workflows/pages.yml](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/.github/workflows/pages.yml) | Demo build, browser shards and Pages deployment | `.github/workflows/pages.yml` | simplify | Retain deploy policy; reuse verification orchestration and relocate browser tooling with its test owner. | CHANGED — reread current implementation and callers. |
| [.github/workflows/release.yml](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/.github/workflows/release.yml) | Verified npm archive publication | `.github/workflows/release.yml` | keep | Keep separate from Pages; no publication is authorized by this audit. | CHANGED — reread current implementation and callers. |
| [.github/workflows/verify.yml](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/.github/workflows/verify.yml) | Types, lint, peer tests, coverage, pack and Sonar gates | `.github/workflows/verify.yml` | simplify | Extract inline React-peer qualification code into tested scripts/ci tooling; retain all gates and exact-archive release semantics. | CHANGED — reread current implementation and callers. |

### B: docs — 5 original files

| Audited path | Responsibility | Recommended destination | Disposition | Notes | Current comparison |
| --- | --- | --- | --- | --- | --- |
| [docs/README.md](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/docs/README.md) | Documentation navigation | `docs/README.md` | refresh | Index current usage, architecture, contracts, testing and release procedure; distinguish dated records. | CHANGED — reread current implementation and callers. |
| [docs/current-state-summary.md](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/docs/current-state-summary.md) | Historical release and verification receipts | `docs/history/release-checkpoints.md` | reclassify-history | Current-state heading points to 0.1.6/0.1.5; preserve factual dated results but stop using them as current state. | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [docs/deliveryplus-regression-migration.md](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/docs/deliveryplus-regression-migration.md) | Browser test ownership and host migration evidence | `docs/integrations/deliveryplus.md` | consolidate | Keep durable package/host responsibilities and real-host gates; move dated command results to history where necessary. | ABSENT — trace replacement or retirement; no automatic restore. |
| [docs/dependency-security.md](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/docs/dependency-security.md) | Dependency-specific reachability and advisory review | `docs/dependency-security.md` | keep | Retain boundary reasoning and linked tests; this organization audit does not independently verify advisory status or current vulnerability inventory. | CHANGED — reread current implementation and callers. |
| [docs/sonar-scope.md](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/docs/sonar-scope.md) | Analysis ownership and reviewed exceptions | `docs/quality/sonar-scope.md` | move | Preserve vendor provenance, generated-source scope and reviewed exception rationale. | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |

### B: scripts — 2 original files

| Audited path | Responsibility | Recommended destination | Disposition | Notes | Current comparison |
| --- | --- | --- | --- | --- | --- |
| [scripts/build.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/scripts/build.mjs) | Portable ESM/declarations, asset copying and fingerprints | `scripts/build.mjs` | decouple-assets | Recursive source traversal already supports folders. Preserve .js declaration rewrites and fingerprints; consume owned theme assets, not demo internals. | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [scripts/canvas-themes.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/scripts/canvas-themes.mjs) | Scoped Bootstrap/Bootswatch CSS generation | `scripts/canvas-themes.mjs` | decouple-assets | Read themes from an asset owner shared with demo; one machine-readable theme manifest; explicit generation/check mode and deliberate output ownership. | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |

### B: showcase — 80 original files

| Audited path | Responsibility | Recommended destination | Disposition | Notes | Current comparison |
| --- | --- | --- | --- | --- | --- |
| [showcase/App.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/App.tsx) | Demo shell and editor composition | `showcase/src/app/App.tsx` | Split | Separate App from ExampleEditor | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/DocumentTransfer.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/DocumentTransfer.tsx) | Document import/export UI | `showcase/src/document/DocumentTransfer.tsx` | Move | Use package API imports | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/DraftStatus.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/DraftStatus.tsx) | Draft recovery notices | `showcase/src/drafts/DraftStatus.tsx` | Move | Host-owned recovery | CHANGED — reread current implementation and callers. |
| [showcase/EDITING_PARITY.md](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/EDITING_PARITY.md) | Behavior contract and dated receipts | `docs/architecture/editing-behavior.md + docs/history/` | Split | Separate current contract from historical results | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/PageCommands.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/PageCommands.tsx) | Page switcher, templates, review | `showcase/src/pages/PageCommands.tsx` | Split | Separate cohesive page workflows | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/PageProperties.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/PageProperties.tsx) | Page settings adapter | `showcase/src/pages/PageProperties.tsx` | Move | Keep host fields | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/PageTree.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/PageTree.tsx) | Outline integration | `showcase/src/editor/PageTree.tsx` | Move | Retain shared ContentOutline | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/READINESS.md](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/READINESS.md) | Dated verification receipt | `docs/history/showcase-readiness-2026-11-28.md` | Archive | Preserve original scope | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/README.md](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/README.md) | Demo guide | `showcase/README.md` | Keep/update | Use npm consistently; sync menu ownership | CHANGED — reread current implementation and callers. |
| [showcase/ShowcaseCanvas.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/ShowcaseCanvas.tsx) | Block tree and authoring adapter | `showcase/src/editor/ShowcaseCanvas.tsx` | Refactor | Share compatible selection/input responsibilities | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/ShowcaseJsonPanel.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/ShowcaseJsonPanel.tsx) | Staged document JSON editor | `showcase/src/document/ShowcaseJsonPanel.tsx` | Move | Preserve stale-draft protection | CHANGED — reread current implementation and callers. |
| [showcase/canvas-horizontal-scroll.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/canvas-horizontal-scroll.spec.ts) | canvas horizontal scroll browser regression | `tests/browser/canvas/canvas-horizontal-scroll.spec.ts` | Move | Replace hardcoded screenshot path with testInfo output path | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/canvas-menu.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/canvas-menu.ts) | Canvas menu test helper | `tests/browser/support/canvas-menu.ts` | Move | One interaction helper | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/canvas-preferences.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/canvas-preferences.spec.ts) | canvas preferences browser regression | `tests/browser/appearance/canvas-preferences.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/canvas-width.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/canvas-width.ts) | Breakpoint label test adapter | `tests/browser/support/canvas-width.ts` | Consolidate | Reuse declared viewport presets | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/carousel-guide-edges.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/carousel-guide-edges.spec.ts) | carousel guide edges browser regression | `tests/browser/guides/carousel-guide-edges.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/catalog-completion.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/catalog-completion.spec.ts) | catalog completion browser regression | `tests/browser/blocks/catalog-completion.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/catalog.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/catalog.ts) | Example fixtures and live editing validation | `tests/fixtures/exampleCatalog.ts + showcase/src/editor/blockEdits.ts` | Split | Separate test fixtures from active validation | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/check-build.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/check-build.mjs) | Built demo asset checker | `scripts/showcase/check-build.mjs` | Move | Update path references together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/check-contrast-matrix.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/check-contrast-matrix.mjs) | Matrix inventory/result validation and CLI | `scripts/browser/check-contrast-matrix.mjs` | Split | Separate discovery, report validation, CLI | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/ci-shards.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/ci-shards.mjs) | Browser case interleaving | `scripts/browser/ci-shards.mjs` | Move | Preserve scheduled identities | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/color-modes.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/color-modes.spec.ts) | color modes browser regression | `tests/browser/appearance/color-modes.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/command-status-bar.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/command-status-bar.spec.ts) | command status bar browser regression | `tests/browser/chrome/command-status-bar.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/component-guide-fixture.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/component-guide-fixture.ts) | Complete block guide fixture and batching | `tests/fixtures/component-guides.ts` | Move | Retain all-family coverage | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/component-guide-inspection.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/component-guide-inspection.ts) | Browser edit-guide inspection | `tests/browser/support/component-guide-inspection.ts` | Move | Test-only geometry support | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/component-guides.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/component-guides.spec.ts) | component guides browser regression | `tests/browser/guides/component-guides.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/component-picker.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/component-picker.spec.ts) | component picker browser regression | `tests/browser/editor/component-picker.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/component-picker.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/component-picker.ts) | Picker navigation helper | `tests/browser/support/component-picker.ts` | Move | Test-only support | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/composition.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/composition.ts) | Containment-aware insert/move helpers | `showcase/src/editor/composition.ts` | Refactor | Remove dependency on fixture catalog | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/compound-fixture.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/compound-fixture.ts) | Stable compound component test fixtures | `tests/fixtures/compound-families.ts` | Move | Preserve identities and authored cases | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/content-workflow.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/content-workflow.spec.ts) | content workflow browser regression | `tests/browser/documents/content-workflow.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/contentDocument.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/contentDocument.ts) | Page schema and legacy import | `showcase/src/document/contentDocument.ts` | Split | Separate current schema and versioned migration | CHANGED — reread current implementation and callers. |
| [showcase/contentDraft.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/contentDraft.ts) | Storage, checkpoints, preferences, reference repair | `showcase/src/drafts/contentDraft.ts` | Split | Separate IO, preferences, migrations | CHANGED — reread current implementation and callers. |
| [showcase/contentFiles.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/contentFiles.ts) | File size rules and browser IO | `showcase/src/document/contentFiles.ts` | Move | Keep demo IO and 4MB symmetry | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/control-icons.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/control-icons.ts) | Painted icon contrast assertion | `tests/browser/support/control-icons.ts` | Move | Test-only measurement | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/controls.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/controls.spec.ts) | controls browser regression | `tests/browser/chrome/controls.spec.ts` | Refactor | Use diagnostics fixture and scoped artifacts | CHANGED — reread current implementation and callers. |
| [showcase/data-menu.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/data-menu.spec.ts) | data menu browser regression | `tests/browser/documents/data-menu.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/dropdown-guides.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/dropdown-guides.spec.ts) | dropdown guides browser regression | `tests/browser/guides/dropdown-guides.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/dropdown-readability.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/dropdown-readability.spec.ts) | dropdown readability browser regression | `tests/browser/appearance/dropdown-readability.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/dropdown-selection.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/dropdown-selection.spec.ts) | dropdown selection browser regression | `tests/browser/editor/dropdown-selection.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/editor-fixtures.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/editor-fixtures.ts) | Real JSON import and Source test support | `tests/browser/support/editor-fixtures.ts` | Move | Keep production IO path | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/editors.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/editors.spec.ts) | editors browser regression | `tests/browser/editor/editors.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/embed-safety.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/embed-safety.spec.ts) | embed safety browser regression | `tests/browser/blocks/embed-safety.spec.ts` | Move | Retain explicit diagnostics assertion | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/empty-columns.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/empty-columns.spec.ts) | empty columns browser regression | `tests/browser/layout/empty-columns.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/image-row-picker.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/image-row-picker.spec.ts) | image row picker browser regression | `tests/browser/blocks/image-row-picker.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/imported-grid.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/imported-grid.spec.ts) | imported grid browser regression | `tests/browser/layout/imported-grid.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/index.html](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/index.html) | Vite shell and vendor script loading | `showcase/index.html` | Keep | Update source entry path | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/inspector-scroll.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/inspector-scroll.spec.ts) | inspector scroll browser regression | `tests/browser/chrome/inspector-scroll.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/layout-presets.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/layout-presets.spec.ts) | layout presets browser regression | `tests/browser/layout/layout-presets.spec.ts` | Move | Replace hardcoded screenshot path with testInfo output path | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/main.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/main.tsx) | Browser entrypoint | `showcase/src/main.tsx` | Move | Retain package stylesheet consumption | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/native-themes.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/native-themes.spec.ts) | native themes browser regression | `tests/browser/appearance/native-themes.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/outline-names.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/outline-names.spec.ts) | outline names browser regression | `tests/browser/editor/outline-names.spec.ts` | Move | Replace hardcoded screenshot path with testInfo output path | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/overlay-browser.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/overlay-browser.ts) | Overlay fixtures, matrix data, browser helpers | `tests/browser/support/overlays.ts + tests/fixtures/overlays.ts` | Split | Separate data from assertions | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/overlay-matrix.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/overlay-matrix.spec.ts) | overlay matrix browser regression | `tests/browser/overlays/overlay-matrix.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/page-settings.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/page-settings.spec.ts) | page settings browser regression | `tests/browser/documents/page-settings.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/pageTemplates.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/pageTemplates.ts) | Page starter templates | `showcase/src/pages/pageTemplates.ts` | Move | Separate user templates from test fixtures | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/panels-menu.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/panels-menu.ts) | Panel-menu browser helper | `tests/browser/support/panels-menu.ts` | Move | Test-only navigation | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/playwright.config.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/playwright.config.ts) | Browser runner/server/artifact config | `tests/browser/playwright.config.ts` | Move | Update recursive discovery and cwd | CHANGED — reread current implementation and callers. |
| [showcase/property-control-contrast.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/property-control-contrast.spec.ts) | property control contrast browser regression | `tests/browser/appearance/property-control-contrast.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/reference-fixture.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/reference-fixture.ts) | Node reference reader/guard | `tests/support/reference-fixture.ts` | Move | Update reference path | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/run-ci-shard.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/run-ci-shard.mjs) | CI browser shard runner | `scripts/browser/run-ci-shard.mjs` | Move | Update config and report callers | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/sandstone.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/sandstone.spec.ts) | sandstone browser regression | `tests/browser/reference/sandstone.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/sandstoneExample.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/sandstoneExample.ts) | Reference document adapter | `showcase/src/examples/sandstoneExample.ts` | Move | Preserve draft key and placeholder URL | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/saved-grid-migration.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/saved-grid-migration.spec.ts) | saved grid migration browser regression | `tests/browser/documents/saved-grid-migration.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/shared-behaviors.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/shared-behaviors.spec.ts) | shared behaviors browser regression | `tests/browser/editor/shared-behaviors.spec.ts` | Refactor | Remove unreachable slide code and inert document assertions | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/showcase.css](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/showcase.css) | Demo layout and shared-looking edit visuals | `showcase/src/showcase.css` | Review ownership | Move genuinely shared visuals to owning package | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/sidebar-panels.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/sidebar-panels.spec.ts) | sidebar panels browser regression | `tests/browser/chrome/sidebar-panels.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/site-menu.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/site-menu.ts) | Site appearance browser helpers | `tests/browser/support/site-menu.ts` | Move | Reuse from controls spec | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/siteTheme.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/siteTheme.ts) | Raw site theme loader | `showcase/src/appearance/siteTheme.ts` | Move | Update Vite glob with assets | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/spinner-grid.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/spinner-grid.spec.ts) | spinner grid browser regression | `tests/browser/blocks/spinner-grid.spec.ts` | Move | Replace hardcoded screenshot path with testInfo output path | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/submenus.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/submenus.spec.ts) | submenus browser regression | `tests/browser/chrome/submenus.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/text-contrast.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/text-contrast.ts) | Painted text/border contrast assertion | `tests/browser/support/text-contrast.ts` | Move | Preserve alpha compositing | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/theme-isolation.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/theme-isolation.spec.ts) | theme isolation browser regression | `tests/browser/appearance/theme-isolation.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/themes.spec.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/themes.spec.ts) | themes browser regression | `tests/browser/appearance/themes.spec.ts` | Move | Preserve distinct browser coverage; update discovery and matrix references | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/toolbar-geometry.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/toolbar-geometry.ts) | Toolbar/tab geometry assertions | `tests/browser/support/toolbar-geometry.ts` | Move | Test-only support | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/tsconfig.json](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/tsconfig.json) | Demo and browser-test type project | `showcase/tsconfig.json` | Refactor | Scope demo src; separate browser-test project | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/useContentDraft.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/useContentDraft.ts) | Autosave lifecycle | `showcase/src/drafts/useContentDraft.ts` | Move | Preserve exit flush and invalid-data retention | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/useShowcaseEditor.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/useShowcaseEditor.ts) | Commands, focus, history, pages, drafts | `showcase/src/editor/useShowcaseEditor.ts` | Split | Separate reusable controller and host workflows | CHANGED — reread current implementation and callers. |
| [showcase/visual-test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/visual-test.ts) | Context-wide browser diagnostics | `tests/browser/support/test.ts` | Standardize | Use for all ordinary specs | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/vite.config.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/vite.config.ts) | Demo build configuration | `showcase/vite.config.ts` | Keep | Update entrypoint and moved assets coherently | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |

### B: showcase/public — 13 original files

| Audited path | Responsibility | Recommended destination | Disposition | Notes | Current comparison |
| --- | --- | --- | --- | --- | --- |
| [showcase/public/EDITOR-LICENSE.txt](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/public/EDITOR-LICENSE.txt) | Editor MIT notice | `showcase/public/EDITOR-LICENSE.txt` | Keep/generated-copy | Keep equal to root LICENSE | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/public/THEME-LICENSE.txt](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/public/THEME-LICENSE.txt) | Theme copyright/provenance | `assets/themes/THEME-LICENSE.txt` | Keep/update | Correct Bootstrap version metadata; copy notice into deployed showcase | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/public/bootstrap.min.css](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/public/bootstrap.min.css) | Vendored Bootstrap/Bootswatch theme CSS | `assets/themes/bootstrap.min.css` | Retain/vendor | Update production generator, showcase loaders and deployed public copying; preserve notices | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/public/cyborg.min.css](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/public/cyborg.min.css) | Vendored Bootstrap/Bootswatch theme CSS | `assets/themes/cyborg.min.css` | Retain/vendor | Update production generator, showcase loaders and deployed public copying; preserve notices | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/public/darkly.min.css](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/public/darkly.min.css) | Vendored Bootstrap/Bootswatch theme CSS | `assets/themes/darkly.min.css` | Retain/vendor | Update production generator, showcase loaders and deployed public copying; preserve notices | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/public/flatly.min.css](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/public/flatly.min.css) | Vendored Bootstrap/Bootswatch theme CSS | `assets/themes/flatly.min.css` | Retain/vendor | Update production generator, showcase loaders and deployed public copying; preserve notices | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/public/litera.min.css](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/public/litera.min.css) | Vendored Bootstrap/Bootswatch theme CSS | `assets/themes/litera.min.css` | Retain/vendor | Update production generator, showcase loaders and deployed public copying; preserve notices | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/public/lux.min.css](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/public/lux.min.css) | Vendored Bootstrap/Bootswatch theme CSS | `assets/themes/lux.min.css` | Retain/vendor | Update production generator, showcase loaders and deployed public copying; preserve notices | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/public/minty.min.css](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/public/minty.min.css) | Vendored Bootstrap/Bootswatch theme CSS | `assets/themes/minty.min.css` | Retain/vendor | Update production generator, showcase loaders and deployed public copying; preserve notices | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/public/sandstone-placeholder.svg](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/public/sandstone-placeholder.svg) | Generated upstream placeholder | `showcase/public/sandstone-placeholder.svg` | Retain/generated | Keep converter drift check | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/public/sandstone.min.css](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/public/sandstone.min.css) | Vendored Bootstrap/Bootswatch theme CSS | `assets/themes/sandstone.min.css` | Retain/vendor | Update production generator, showcase loaders and deployed public copying; preserve notices | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/public/slate.min.css](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/public/slate.min.css) | Vendored Bootstrap/Bootswatch theme CSS | `assets/themes/slate.min.css` | Retain/vendor | Update production generator, showcase loaders and deployed public copying; preserve notices | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/public/superhero.min.css](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/public/superhero.min.css) | Vendored Bootstrap/Bootswatch theme CSS | `assets/themes/superhero.min.css` | Retain/vendor | Update production generator, showcase loaders and deployed public copying; preserve notices | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |

### B: showcase/public/jsoneditor — 4 original files

| Audited path | Responsibility | Recommended destination | Disposition | Notes | Current comparison |
| --- | --- | --- | --- | --- | --- |
| [showcase/public/jsoneditor/LICENSE](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/public/jsoneditor/LICENSE) | Vendored JSONEditor asset or provenance/notice | `showcase/public/jsoneditor/LICENSE` | Retain/vendor | Preserve pinned 9.10.0 provenance, Apache notice and CSS-relative sprite dependency | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/public/jsoneditor/README.md](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/public/jsoneditor/README.md) | Vendored JSONEditor asset or provenance/notice | `showcase/public/jsoneditor/README.md` | Retain/vendor | Preserve pinned 9.10.0 provenance, Apache notice and CSS-relative sprite dependency | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/public/jsoneditor/jsoneditor.min.css](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/public/jsoneditor/jsoneditor.min.css) | Vendored JSONEditor asset or provenance/notice | `showcase/public/jsoneditor/jsoneditor.min.css` | Retain/vendor | Preserve pinned 9.10.0 provenance, Apache notice and CSS-relative sprite dependency | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/public/jsoneditor/jsoneditor.min.js](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/public/jsoneditor/jsoneditor.min.js) | Vendored JSONEditor asset or provenance/notice | `showcase/public/jsoneditor/jsoneditor.min.js` | Retain/vendor | Preserve pinned 9.10.0 provenance, Apache notice and CSS-relative sprite dependency | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |

### B: showcase/public/jsoneditor/img — 1 original files

| Audited path | Responsibility | Recommended destination | Disposition | Notes | Current comparison |
| --- | --- | --- | --- | --- | --- |
| [showcase/public/jsoneditor/img/jsoneditor-icons.svg](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/public/jsoneditor/img/jsoneditor-icons.svg) | Vendored JSONEditor asset or provenance/notice | `showcase/public/jsoneditor/img/jsoneditor-icons.svg` | Retain/vendor | Preserve pinned 9.10.0 provenance, Apache notice and CSS-relative sprite dependency | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |

### B: showcase/reference — 5 original files

| Audited path | Responsibility | Recommended destination | Disposition | Notes | Current comparison |
| --- | --- | --- | --- | --- | --- |
| [showcase/reference/LICENSE](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/reference/LICENSE) | Upstream reference MIT notice | `tests/fixtures/reference/sandstone/LICENSE` | Retain/notice | Keep with raw snapshot | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/reference/convert.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/reference/convert.mjs) | HTML-to-document converter and CLI | `scripts/reference/convert-sandstone.mjs` | Split/move | Preserve deterministic check and fail-closed mapping | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/reference/navbars.html](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/reference/navbars.html) | Native navbar comparison baseline | `tests/fixtures/reference/navbars.html` | Move | Used by native-themes | ABSENT — trace replacement or retirement; no automatic restore. |
| [showcase/reference/sandstone.html](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/reference/sandstone.html) | Raw licensed upstream snapshot | `tests/fixtures/reference/sandstone/source/sandstone.html` | Retain/source | Input only; never execute upstream scripts | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [showcase/reference/sandstone.json](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/showcase/reference/sandstone.json) | Generated document with source URL/hash | `tests/fixtures/reference/sandstone/generated/sandstone.json` | Retain/generated | 927 blocks; preserve reproducibility | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |

### B: src — 116 original files

| Audited path | Responsibility | Recommended destination | Disposition | Notes | Current comparison |
| --- | --- | --- | --- | --- | --- |
| [src/BootstrapBlockRenderer.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/BootstrapBlockRenderer.tsx) | Static/layout/content/table/card/indicator renderer dispatcher and authoring surfaces | `src/blocks/bootstrap/BootstrapBlockRenderer.tsx` | move-and-split | Extract existing utility/content/layout/table/indicator/card helpers by family; keep one dispatcher | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/BootstrapInlineCanvasEditor.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/BootstrapInlineCanvasEditor.tsx) | Inline HTML/plain text editing, capability predicates and empty-text detection | `src/rich-text/BootstrapInlineCanvasEditor.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/BootstrapInlineText.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/BootstrapInlineText.tsx) | Inline markup rendering/sanitization and safe URL adapter | `src/rich-text/BootstrapInlineText.tsx` | move | Maintain separate authoring rejection and safe display sanitizer responsibilities | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/BootstrapNavigationBlocks.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/BootstrapNavigationBlocks.tsx) | Navigation dispatcher also owning form labels/input groups/progress/dropdown fragments | `src/blocks/bootstrap/BootstrapNavigationBlocks.tsx` | move-and-split | Move FormLabel/InputGroup to forms, ProgressGroup to progress, Dropdown fragments to menus; retain nav/tabs/pagination owner | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/BootstrapProgressGroup.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/BootstrapProgressGroup.tsx) | Shared nested progress context and progress bar rendering | `src/blocks/bootstrap/BootstrapProgressGroup.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/BootstrapProperties.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/BootstrapProperties.tsx) | Property metadata rendering, staged text, option collection editing and action-target editing | `src/editor/inspector/BootstrapProperties.tsx` | move-and-split | Extract existing DraftTextProperty, PracticeOptionsEditor and ActionEditor into inspector-owned modules | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/CanvasTheme.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/CanvasTheme.tsx) | Scoped canvas palette/preferences provider and theme picker | `src/appearance/CanvasTheme.tsx` | move-and-split | Keep preferences/provider together; theme selector is UI and can be colocated separately | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/CollectionRowActions.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/CollectionRowActions.tsx) | Page/slide row action presentation and disabled limits | `src/editor/collection/CollectionRowActions.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/ColorModeSelect.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/ColorModeSelect.tsx) | Color-mode control and site persistence hook | `src/appearance/ColorModeSelect.tsx` | move-and-split | Separate persisted site hook from control only if public entrypoints permit; colocate both with appearance | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/ColumnContent.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/ColumnContent.tsx) | Column children and empty insertion surface | `src/editor/canvas/ColumnContent.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/ColumnResizeHandle.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/ColumnResizeHandle.tsx) | Column boundary measurement/input plus pure resizeColumns document transform | `src/editor/canvas/ColumnResizeHandle.tsx` | move-and-split | Move pure resizeColumns transform to document/commands; keep measured input surface in canvas | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/ComponentPicker.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/ComponentPicker.tsx) | Categorized insertion palette and capability/limit states | `src/editor/palette/ComponentPicker.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/ComponentPickerIcon.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/ComponentPickerIcon.tsx) | Block-type icon family catalog and SVG renderer | `src/editor/palette/ComponentPickerIcon.tsx` | move | Icon-family assignments parallel picker family taxonomy; centralize stable family metadata while preserving intentionally different groupings | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/ContentAuthoringWorkspace.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/ContentAuthoringWorkspace.tsx) | Workspace composition plus document edits, add modal, inspector, tabs, canvas interaction and host extension protocol | `src/editor/workspace/ContentAuthoringWorkspace.tsx` | move-and-split | Extract add-dialog, inspector, document patch handlers and canvas panel; keep this as composition; preserve host slots and focus behavior | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/ContentCanvasRendering.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/ContentCanvasRendering.tsx) | Puck field metadata, canvas context, editing surfaces, read-only traversal and timed callout rendering | `src/editor/canvas/ContentCanvasRendering.tsx` | move-and-split | Separate Puck adapter fields/surfaces from core read-only renderer and lesson-specific timed callout adapter | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/ContentEditor.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/ContentEditor.tsx) | Controlled Puck engine adapter and selection/data synchronization | `src/editor/canvas/ContentEditor.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/ContentImage.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/ContentImage.tsx) | Image defaults, safe source/loading states, accessible figure rendering | `src/blocks/bootstrap/ContentImage.tsx` | move | Move IMAGE_DEFAULT_PROPS to data-only defaults so registry does not import a React rendering module | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/ContentInteractionProvider.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/ContentInteractionProvider.tsx) | Local runtime session state, authoring reveal and action execution | `src/runtime/ContentInteractionProvider.tsx` | move-and-split | Keep runtime/session behavior; consider eliminating forwarding-only outer component after lifecycle equivalence is established | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/ContentKeyboardHelp.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/ContentKeyboardHelp.tsx) | Keyboard shortcut help dialog and toolbar portal | `src/editor/workspace/ContentKeyboardHelp.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/ContentOutline.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/ContentOutline.tsx) | Block tree rows, selection, branch expansion and family action controls | `src/editor/outline/ContentOutline.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/ContentRuntime.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/ContentRuntime.tsx) | Host navigation/playback runtime capability and interaction state context | `src/runtime/ContentRuntime.tsx` | move | Capability callbacks are host-owned; do not move navigation persistence into portable renderer | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorActionIcon.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorActionIcon.tsx) | Named action SVG icon set | `src/editor/chrome/EditorActionIcon.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorCanvasMenu.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorCanvasMenu.tsx) | Portalled canvas-preference dropdown and focus | `src/editor/chrome/EditorCanvasMenu.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorCanvasScroll.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorCanvasScroll.tsx) | Canvas scrollport sizing, pan/drag and native scrolling behavior | `src/editor/canvas/EditorCanvasScroll.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorCanvasSettings.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorCanvasSettings.tsx) | Theme/variant/width preference fields | `src/editor/chrome/EditorCanvasSettings.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorCanvasToolbar.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorCanvasToolbar.tsx) | Selection breadcrumb, keyboard focus and canvas footer actions | `src/editor/canvas/EditorCanvasToolbar.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorCollectionAdd.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorCollectionAdd.tsx) | Page/slide add action presentation | `src/editor/collection/EditorCollectionAdd.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorCollectionRow.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorCollectionRow.tsx) | Page/slide row selection, expansion and injected actions | `src/editor/collection/EditorCollectionRow.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorCommandBar.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorCommandBar.tsx) | Shared document title and command toolbar layout | `src/editor/chrome/EditorCommandBar.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorContainerFields.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorContainerFields.tsx) | Root container fields and width conversion | `src/editor/inspector/EditorContainerFields.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorHistoryControls.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorHistoryControls.tsx) | Undo/redo buttons | `src/editor/chrome/EditorHistoryControls.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorIssuesPanel.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorIssuesPanel.tsx) | Issues panel presentation | `src/editor/chrome/EditorIssuesPanel.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorLayoutMenu.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorLayoutMenu.tsx) | Nested layout/theme/color-mode menu composition | `src/editor/chrome/EditorLayoutMenu.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorMenuChoice.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorMenuChoice.tsx) | Menu choice presentation with selection indicator | `src/editor/chrome/EditorMenuChoice.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorPanel.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorPanel.tsx) | Titled fields/panel wrapper | `src/editor/chrome/EditorPanel.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorPreviewToggle.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorPreviewToggle.tsx) | Editing/preview action control | `src/editor/chrome/EditorPreviewToggle.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorSidebarLayout.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorSidebarLayout.tsx) | Sidebar collapse state, menu portal, fixed statusbar geometry and contexts | `src/editor/chrome/EditorSidebarLayout.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorStatusBar.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorStatusBar.tsx) | Inline or portalled statusbar placement | `src/editor/chrome/EditorStatusBar.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorStatusBarContext.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorStatusBarContext.ts) | Statusbar portal target protocol | `src/editor/chrome/EditorStatusBarContext.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorSubmenu.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorSubmenu.tsx) | Nested dropdown keyboard navigation and active sibling coordination | `src/editor/chrome/EditorSubmenu.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorTabs.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorTabs.tsx) | Controlled roving tab focus and panel relationships | `src/editor/chrome/EditorTabs.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | CHANGED — reread current implementation and callers. |
| [src/EditorTemplateMenu.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorTemplateMenu.tsx) | Template choice menu presentation | `src/editor/chrome/EditorTemplateMenu.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorToolbarTargetContext.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorToolbarTargetContext.ts) | Toolbar portal target context | `src/editor/chrome/EditorToolbarTargetContext.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorViewportSelect.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorViewportSelect.tsx) | Viewport selector and Bootstrap breakpoint presets | `src/editor/chrome/EditorViewportSelect.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EditorWorkflowActions.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EditorWorkflowActions.tsx) | Save/review/cancel presentation plus pending inspector commit gating | `src/editor/chrome/EditorWorkflowActions.tsx` | move | Retain commit-before-save semantics and latest accepted host snapshot contract | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/EmptyContent.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/EmptyContent.tsx) | Valid HTML empty-container insertion guides | `src/editor/canvas/EmptyContent.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/InlineCanvasEditor.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/InlineCanvasEditor.tsx) | Markdown inline editing surface | `src/rich-text/InlineCanvasEditor.tsx` | move | Shares MDX dependency with Bootstrap HTML editing but different serialization semantics; do not merge blindly | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/InspectorDrafts.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/InspectorDrafts.tsx) | Scoped pending inspector edit registry and save/review commit gate | `src/editor/inspector/InspectorDrafts.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/InteractiveBootstrapBlocks.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/InteractiveBootstrapBlocks.tsx) | Compound registration, selection, timers, actions, overlays, forms, media and interactive dispatch | `src/blocks/bootstrap/InteractiveBootstrapBlocks.tsx` | move-and-split | Extract existing structure/compound, action, hint, overlay, form/practice and media helper families; preserve shared runtime/overlay theme ownership | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/JsonEditor.css](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/JsonEditor.css) | Optional JSON editor adapter presentation | `src/styles/JsonEditor.css` | move | Preserve aggregate public stylesheet and CSS cascade order; colocate feature rules once ownership is explicit | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/JsonTextEditor.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/JsonTextEditor.tsx) | Optional global JSONEditor adapter with native textarea fallback | `src/editor/source/JsonTextEditor.tsx` | move | Optional global JSONEditor contract is intentional fallback; document supported adapter boundary rather than inventing second editor | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/JsonViewer.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/JsonViewer.tsx) | Interactive disclosure/search view over JSON values | `src/editor/source/JsonViewer.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/LayoutPresets.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/LayoutPresets.tsx) | Row/column arrangement preset UI and document patches | `src/editor/inspector/LayoutPresets.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/LayoutPropertyFields.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/LayoutPropertyFields.tsx) | Responsive row and column field UI | `src/editor/inspector/LayoutPropertyFields.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/MarkdownContent.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/MarkdownContent.tsx) | Sanitized React Markdown display pipeline | `src/rich-text/MarkdownContent.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/MarkdownEditor.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/MarkdownEditor.tsx) | MDX/Lexical canvas editor adapter, toolbar/plugins and HTML semantics | `src/rich-text/MarkdownEditor.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/MetadataMarkdownEditor.css](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/MetadataMarkdownEditor.css) | Metadata editor presentation | `src/styles/MetadataMarkdownEditor.css` | move | Preserve aggregate public stylesheet and CSS cascade order; colocate feature rules once ownership is explicit | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/MetadataMarkdownEditor.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/MetadataMarkdownEditor.tsx) | Constrained metadata MDX editor adapter | `src/rich-text/MetadataMarkdownEditor.tsx` | move | Constrained metadata plugin/format contract differs from canvas MarkdownEditor; share adapter lifecycle only after parity validation | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/NumericDraftField.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/NumericDraftField.tsx) | Preserve incomplete numeric draft values and map them through authoring data projections | `src/editor/inspector/NumericDraftField.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/PracticeInputBlock.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/PracticeInputBlock.tsx) | Practice text input validation and description behavior | `src/blocks/bootstrap/PracticeInputBlock.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/PropertyField.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/PropertyField.tsx) | Puck field adapter for text/number/select/custom inputs | `src/editor/inspector/PropertyField.tsx` | move | Depends on Puck field contracts; keep in editor adapter/inspector boundary, not document core | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/ReadableButton.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/ReadableButton.tsx) | Contrast-aware button and its supported visual states | `src/appearance/contrast/ReadableButton.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/ReadableDropdownSurface.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/ReadableDropdownSurface.tsx) | Contrast-aware dropdown surface | `src/appearance/contrast/ReadableDropdownSurface.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/ReadableDropdownToggle.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/ReadableDropdownToggle.tsx) | Contrast-aware dropdown toggle | `src/appearance/contrast/ReadableDropdownToggle.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/ReadableFormSelect.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/ReadableFormSelect.tsx) | Contrast-aware native select | `src/appearance/contrast/ReadableFormSelect.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/ReorderHandle.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/ReorderHandle.tsx) | Shared drag payload/scope policy and accessible drag handle | `src/editor/outline/ReorderHandle.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/ReorderTarget.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/ReorderTarget.tsx) | Reorder destination wrapper | `src/editor/outline/ReorderTarget.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/SpacingEditor.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/SpacingEditor.tsx) | Staged margin/padding shorthand inspector fields | `src/editor/inspector/SpacingEditor.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/authoringActions.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/authoringActions.ts) | Label text projection, subtree traversal, duplicate/reorder/remove and reference repair | `src/document/commands/authoringActions.ts` | move-and-split | Separate pure family/reference operations from display label projection | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/authoringText.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/authoringText.ts) | Plain-text extraction from HTML and Markdown links for labels | `src/rich-text/authoringText.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/authoringUuid.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/authoringUuid.ts) | UUID generation for local authoring | `src/document/authoringUuid.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/bootstrapCanvasConfig.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/bootstrapCanvasConfig.ts) | Puck registration map for every supported Bootstrap block | `src/blocks/bootstrap/bootstrapCanvasConfig.ts` | move | Duplicate block-name inventory; derive registration from typed canonical catalog if return-type parity is retained | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/bootstrapFamilies.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/bootstrapFamilies.ts) | Starter component subtree recipes with host containment policy | `src/blocks/bootstrap/bootstrapFamilies.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/bootstrapGridImport.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/bootstrapGridImport.ts) | Pure conversion of imported class-based grids to editable Row/Column properties | `src/document/import/bootstrapGridImport.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/bootstrapGridMigration.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/bootstrapGridMigration.ts) | Saved-document grid migration with generated validation and tree invariants | `src/document/import/bootstrapGridMigration.ts` | move | Keep migration as supported compatibility behavior; organization review does not authorize removal | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/bootstrapRegistry.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/bootstrapRegistry.ts) | Block inventory/types, labels/groups, inspector metadata and default factories | `src/blocks/bootstrap/bootstrapRegistry.ts` | move-and-split | Split property-definition types, catalog metadata, family defaults and field definitions; assemble once without duplicating authority | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/canvasPreferences.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/canvasPreferences.ts) | Local canvas theme/color-mode/width preference parsing and persistence | `src/appearance/canvasPreferences.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/collectionNavigation.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/collectionNavigation.ts) | Collection navigation keys and outline element lookup | `src/editor/outline/collectionNavigation.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/componentPickerFamilies.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/componentPickerFamilies.ts) | Picker family definitions and grouped ordering | `src/editor/palette/componentPickerFamilies.ts` | move | Family taxonomy is separate from registry category grouping; document distinction and share only same knowledge | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/componentPolicy.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/componentPolicy.ts) | Host palette/property policy, containment filtering and family construction adapter | `src/document/validation/componentPolicy.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/componentValidation.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/componentValidation.ts) | Generated Zod block schema composition and property validation | `src/document/validation/componentValidation.ts` | move | Callout is host-owned and excluded deliberately; preserve documented host validation boundary | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/content-editor.css](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/content-editor.css) | Shared editor controls, inline text, outline and layout styles | `src/styles/content-editor.css` | move-and-partition-by-owner | Preserve aggregate public stylesheet and CSS cascade order; colocate feature rules once ownership is explicit | CHANGED — reread current implementation and callers. |
| [src/content-layout.css](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/content-layout.css) | Rendered content/block layout and theme-scoped rules | `src/styles/content-layout.css` | move-and-partition-by-owner | Preserve aggregate public stylesheet and CSS cascade order; colocate feature rules once ownership is explicit | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/content-workspace.css](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/content-workspace.css) | Workspace shell and panel layout styles | `src/styles/content-workspace.css` | move-and-partition-by-owner | Preserve aggregate public stylesheet and CSS cascade order; colocate feature rules once ownership is explicit | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/contentContainment.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/contentContainment.ts) | Required parent, structural children and flow containment policy | `src/document/tree/contentContainment.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/contentCopy.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/contentCopy.ts) | Cross-document family copying and required-owner reconstruction | `src/document/commands/contentCopy.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/contentCssPath.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/contentCssPath.ts) | Human-readable authored DOM/CSS selector path | `src/document/appearance/contentCssPath.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/contentEditingCommands.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/contentEditingCommands.ts) | Pure keyboard command mapping and DOM interaction exclusion predicates | `src/document/commands/contentEditingCommands.ts` | move-and-split | Keep pure keyboard mapping with editor commands; move DOM-target predicate policy beside canvas integration | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/contentEditorInput.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/contentEditorInput.ts) | Reject ambiguous Puck data mappings and invalid sparse/cyclic input | `src/editor/canvas/contentEditorInput.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/contentEditorUpdate.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/contentEditorUpdate.ts) | Choose supported Puck update action for controlled document synchronization | `src/editor/canvas/contentEditorUpdate.ts` | move | Keep behavior and supported public import path; move feature and its tests together | CHANGED — reread current implementation and callers. |
| [src/contentInsertion.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/contentInsertion.ts) | Family insertion with canonical section/document ordering | `src/document/commands/contentInsertion.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/contentModel.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/contentModel.ts) | Handwritten union of generated canonical content block shapes | `src/document/contentModel.ts` | move | Preserve generated canonical model ownership; no hand-maintained duplicate wire shapes | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/contentTreeValidation.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/contentTreeValidation.ts) | Shared semantic tree, interaction, URL/media and spacing validation | `src/document/validation/contentTreeValidation.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/controlBackgroundIconContrast.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/controlBackgroundIconContrast.ts) | Computed control/icon background color correction | `src/appearance/contrast/controlBackgroundIconContrast.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/dropdownContrast.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/dropdownContrast.ts) | Pure RGB contrast/mixing/readable foreground selection | `src/appearance/contrast/dropdownContrast.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/editor-ui-colors.css](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/editor-ui-colors.css) | Shared editor UI color/contrast tokens | `src/styles/editor-ui-colors.css` | move | Preserve aggregate public stylesheet and CSS cascade order; colocate feature rules once ownership is explicit | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/editorThemes.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/editorThemes.ts) | Theme catalog, guards, color-scheme mapping and palette mutation | `src/appearance/editorThemes.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/externalSnapshot.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/externalSnapshot.ts) | Minimal useSyncExternalStore-compatible mutable external resource snapshot | `src/internal/externalSnapshot.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/headingMarkdown.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/headingMarkdown.ts) | React Markdown heading-level adapter | `src/rich-text/headingMarkdown.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/inlineMarkup.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/inlineMarkup.ts) | Canonical inline element/class/URL allowlist and strict authored markup validation | `src/rich-text/inlineMarkup.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/layout.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/layout.ts) | Cycle-safe parent/ancestor/preorder/selection tree traversal | `src/document/tree/layout.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/nestedComponentLabel.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/nestedComponentLabel.ts) | Shorten repeated ancestor words in component labels | `src/editor/outline/nestedComponentLabel.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/responsiveLayout.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/responsiveLayout.ts) | Breakpoint definitions, responsive inspector metadata and CSS layout projections | `src/document/appearance/responsiveLayout.ts` | move-and-split | Separate inspector property definitions from layout projection; retain one shared breakpoint authority | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/slideAppearance.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/slideAppearance.ts) | Appearance inspector metadata and classes/style projection | `src/document/appearance/slideAppearance.ts` | move-and-split | Separate inspector property definitions from pure render projection | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/spacingShorthand.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/spacingShorthand.ts) | Pure safe spacing parser/formatter | `src/document/appearance/spacingShorthand.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/styles.d.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/styles.d.ts) | CSS import type declaration | `src/styles.d.ts` | keep | Retain declaration reference handling in emitted public types | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/useCanvasSelectionScroll.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/useCanvasSelectionScroll.ts) | Reveal canvas selection and outline in their scrollports | `src/editor/canvas/useCanvasSelectionScroll.ts` | move | One hook currently measures both canvas and outline; preserve focus and scroll behavior if split by scrollport | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/useContentCanvasController.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/useContentCanvasController.tsx) | Selection, focus, keyboard dispatch, structural document commands and issue focus | `src/editor/canvas/useContentCanvasController.tsx` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/useContentHistory.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/useContentHistory.ts) | Host-owned snapshot undo/redo and typing group boundaries | `src/editor/history/useContentHistory.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/useContentOverflow.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/useContentOverflow.ts) | Observe and report overflowing authored child content | `src/editor/canvas/useContentOverflow.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/useContentReorderTarget.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/useContentReorderTarget.ts) | Scoped drag destination lifecycle and edge handlers | `src/editor/outline/useContentReorderTarget.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/useContentSelection.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/useContentSelection.ts) | Selection/inline editing/branch collapse state | `src/editor/canvas/useContentSelection.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/useDropdownContrast.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/useDropdownContrast.ts) | DOM contrast observers, inherited colors and corrected control element refs | `src/appearance/contrast/useDropdownContrast.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/useEditorControlContrast.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/useEditorControlContrast.ts) | Editor/portal contrast target discovery and observer ownership | `src/appearance/contrast/useEditorControlContrast.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/useSiteThemeStyles.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/useSiteThemeStyles.ts) | Load and scope host-site theme CSS outside canvas and portals | `src/appearance/useSiteThemeStyles.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/useValidationFocus.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/useValidationFocus.ts) | Focus a rendered validation failure in active dialog scope | `src/editor/inspector/useValidationFocus.ts` | move | Keep behavior and supported public import path; move feature and its tests together | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |

### B: src/contracts — 3 original files

| Audited path | Responsibility | Recommended destination | Disposition | Notes | Current comparison |
| --- | --- | --- | --- | --- | --- |
| [src/contracts/semantics.gen.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/contracts/semantics.gen.ts) | Generated canonical model/validation artifact | `src/contracts/semantics.gen.ts` | keep-generated | Retain generator/source provenance and drift checks; never hand-edit | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/contracts/types.gen.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/contracts/types.gen.ts) | Generated canonical model/validation artifact | `src/contracts/types.gen.ts` | keep-generated | Retain generator/source provenance and drift checks; never hand-edit | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [src/contracts/zod.gen.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/contracts/zod.gen.ts) | Generated canonical model/validation artifact | `src/contracts/zod.gen.ts` | keep-generated | Retain generator/source provenance and drift checks; never hand-edit | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |

### B: src/themes — 1 original files

| Audited path | Responsibility | Recommended destination | Disposition | Notes | Current comparison |
| --- | --- | --- | --- | --- | --- |
| [src/themes/canvas-themes.css](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/src/themes/canvas-themes.css) | Generated scoped Bootstrap/Bootswatch canvas palette bundle | `src/appearance/generated/canvas-themes.css` | generated-output | Keep generated marker and reproducible inputs; avoid counting minified/generated bytes as handwritten complexity | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |

### B: tests — 130 original files

| Audited path | Responsibility | Recommended destination | Disposition | Notes | Current comparison |
| --- | --- | --- | --- | --- | --- |
| [tests/AuthoringDisclosures.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/AuthoringDisclosures.test.tsx) | Behavior tests: BootstrapBlockRenderer, ContentInteractionProvider, bootstrapRegistry | `tests/unit/blocks/bootstrap/AuthoringDisclosures.test.tsx` | Move together; preserve behavior | 69 lines; 3 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/BootstrapBlocks.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/BootstrapBlocks.test.tsx) | Behavior tests: BootstrapBlockRenderer, bootstrapRegistry, componentValidation | `tests/unit/blocks/bootstrap/BootstrapBlocks.test.tsx` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; 171 lines; 5 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/BootstrapGridImport.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/BootstrapGridImport.test.mjs) | Behavior tests: bootstrapGridImport, componentValidation, contentTreeValidation, convert.mjs, responsiveLayout | `tests/unit/document/grid/BootstrapGridImport.test.mjs` | Move together; preserve behavior | Showcase/reference responsibility must remain distinct from portable library behavior; 45 lines; 3 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/BootstrapGridMigration.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/BootstrapGridMigration.test.ts) | Behavior tests: bootstrapGridImport, bootstrapGridMigration, bootstrapRegistry, componentValidation, contentTreeValidation, responsiveLayout | `tests/unit/document/grid/BootstrapGridMigration.test.ts` | Move together; preserve behavior | 123 lines; 9 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/BootstrapInlineCanvasContent.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/BootstrapInlineCanvasContent.test.ts) | Behavior tests: BootstrapInlineCanvasEditor, bootstrapRegistry | `tests/unit/rich-text/BootstrapInlineCanvasContent.test.ts` | Move together; preserve behavior | 11 lines; 1 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/BootstrapInlineText.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/BootstrapInlineText.test.tsx) | Behavior tests: BootstrapInlineText | `tests/unit/rich-text/BootstrapInlineText.test.tsx` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; 64 lines; 4 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/BootstrapPresentationBoundaries.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/BootstrapPresentationBoundaries.test.tsx) | Behavior tests: BootstrapBlockRenderer, ContentInteractionProvider, bootstrapRegistry | `tests/unit/blocks/bootstrap/BootstrapPresentationBoundaries.test.tsx` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; 264 lines; 7 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/BootstrapPropertyActionBoundaries.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/BootstrapPropertyActionBoundaries.test.tsx) | Behavior tests: BootstrapProperties, bootstrapRegistry | `tests/unit/editor/inspector/BootstrapPropertyActionBoundaries.test.tsx` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; 173 lines; 7 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/BootstrapRegistryDefaults.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/BootstrapRegistryDefaults.test.ts) | Behavior tests: bootstrapRegistry, componentValidation | `tests/unit/blocks/bootstrap/BootstrapRegistryDefaults.test.ts` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; 70 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/BootstrapRendering.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/BootstrapRendering.test.tsx) | Behavior tests: BootstrapBlockRenderer, BootstrapProperties, ContentInteractionProvider, bootstrapRegistry, slideAppearance | `tests/unit/blocks/bootstrap/BootstrapRendering.test.tsx` | Move together; preserve behavior | 57 lines; 5 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/BootstrapRichTextEditor.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/BootstrapRichTextEditor.test.tsx) | Behavior tests: BootstrapInlineCanvasEditor | `tests/unit/rich-text/BootstrapRichTextEditor.test.tsx` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; 23 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/BreadcrumbSurface.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/BreadcrumbSurface.test.tsx) | Behavior tests: BootstrapBlockRenderer, ContentInteractionProvider | `tests/unit/blocks/bootstrap/BreadcrumbSurface.test.tsx` | Move together; preserve behavior | 18 lines; 0 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/BuildTooling.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/BuildTooling.test.mjs) | Node tooling checks: builds portable modules and scoped themes, removes stale output and fingerprints every authority | `tests/tooling/BuildTooling.test.mjs` | Move together; preserve behavior | Build output shape test; update path assertions with chosen export/build mapping; 57 lines; 1 literal case titles; scanned for imports/test ownership and path coupling | CHANGED — reread current implementation and callers. |
| [tests/CanvasControllerBoundaries.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/CanvasControllerBoundaries.test.mjs) | Behavior tests: ColumnResizeHandle, bootstrapRegistry, useContentCanvasController | `tests/unit/editor/canvas/CanvasControllerBoundaries.test.mjs` | Move together; preserve behavior | 173 lines; 10 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/CanvasOverlayTheme.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/CanvasOverlayTheme.test.tsx) | Behavior tests: CanvasTheme, ContentInteractionProvider, InteractiveBootstrapBlocks | `tests/integration/appearance/CanvasOverlayTheme.test.tsx` | Move together; preserve behavior | 34 lines; 1 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/CanvasPreferences.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/CanvasPreferences.test.tsx) | Behavior tests: CanvasTheme, canvasPreferences | `tests/unit/appearance/CanvasPreferences.test.tsx` | Move together; preserve behavior | 49 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/CanvasScrollPointerBoundaries.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/CanvasScrollPointerBoundaries.test.mjs) | Behavior tests: EditorCanvasScroll | `tests/unit/editor/canvas/CanvasScrollPointerBoundaries.test.mjs` | Move together; preserve behavior | 34 lines; 1 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/CanvasTheme.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/CanvasTheme.test.tsx) | Behavior tests: CanvasTheme | `tests/unit/appearance/CanvasTheme.test.tsx` | Move together; preserve behavior | 12 lines; 1 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/CollectionEditing.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/CollectionEditing.test.tsx) | Behavior tests: CollectionRowActions, collectionNavigation | `tests/unit/editor/outline/CollectionEditing.test.tsx` | Move together; preserve behavior | 57 lines; 5 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ColumnContent.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ColumnContent.test.tsx) | Behavior tests: ColumnContent | `tests/unit/blocks/bootstrap/ColumnContent.test.tsx` | Move together; preserve behavior | 15 lines; 1 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ColumnResizeHandle.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ColumnResizeHandle.test.tsx) | Behavior tests: ColumnResizeHandle, contentModel | `tests/unit/editor/canvas/ColumnResizeHandle.test.tsx` | Move together; preserve behavior | 60 lines; 3 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ComponentPicker.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ComponentPicker.test.tsx) | Behavior tests: ComponentPicker | `tests/unit/editor/palette/ComponentPicker.test.tsx` | Move together; preserve behavior | 45 lines; 3 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ComponentPolicy.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ComponentPolicy.test.tsx) | Behavior tests: BootstrapProperties, ComponentPicker, bootstrapFamilies, bootstrapRegistry, componentPolicy | `tests/unit/editor/palette/ComponentPolicy.test.tsx` | Move together; preserve behavior | 75 lines; 4 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/CompositionLifecycle.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/CompositionLifecycle.test.tsx) | Behavior tests: ColumnContent, ContentImage, EditorLayoutMenu, EditorSidebarLayout, EmptyContent, editorThemes, layout, useContentSelection, useSiteThemeStyles | `tests/integration/editor/CompositionLifecycle.test.tsx` | Split by owning behavior; preserve assertions | Cross-owner suite; use feature-oriented case destinations, not failure/coverage catch-all names; 109 lines; 7 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ContentCanvasRendering.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContentCanvasRendering.test.tsx) | Behavior tests: BootstrapInlineCanvasEditor, ContentCanvasRendering, InlineCanvasEditor, bootstrapRegistry, contentModel | `tests/unit/editor/canvas/ContentCanvasRendering.test.tsx` | Move together; preserve behavior | 107 lines; 8 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ContentComposition.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContentComposition.test.tsx) | Behavior tests: ContentOutline, ContentRuntime, ReorderHandle, ReorderTarget, authoringActions, contentModel, layout, useContentSelection | `tests/integration/editor/ContentComposition.test.tsx` | Split by owning behavior; preserve assertions | Cross-owner suite; use feature-oriented case destinations, not failure/coverage catch-all names; 79 lines; 5 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ContentCopy.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContentCopy.test.ts) | Behavior tests: ContentImage, bootstrapFamilies, bootstrapRegistry, contentContainment, contentCopy, contentModel, contentTreeValidation | `tests/unit/document/ContentCopy.test.ts` | Move together; preserve behavior | 45 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ContentCopyRendering.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContentCopyRendering.test.tsx) | Behavior tests: ContentCanvasRendering, ContentImage, ContentInteractionProvider, bootstrapFamilies, bootstrapRegistry, contentCopy, contentModel, layout | `tests/integration/document/ContentCopyRendering.test.tsx` | Move together; preserve behavior | 76 lines; 4 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ContentCssPath.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContentCssPath.test.tsx) | Behavior tests: BootstrapBlockRenderer, ContentOutline, bootstrapRegistry, contentCssPath, contentModel | `tests/unit/editor/outline/ContentCssPath.test.tsx` | Move together; preserve behavior | 75 lines; 4 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ContentDraft.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContentDraft.test.ts) | Behavior tests: bootstrapRegistry, contentDocument, contentDraft | `tests/unit/showcase/ContentDraft.test.ts` | Move together; preserve behavior | Showcase/reference responsibility must remain distinct from portable library behavior; 122 lines; 9 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ContentEditingCommands.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContentEditingCommands.test.ts) | Behavior tests: bootstrapRegistry, contentEditingCommands, contentInsertion | `tests/unit/document/ContentEditingCommands.test.ts` | Move together; preserve behavior | 91 lines; 5 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ContentEditor.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContentEditor.test.tsx) | Behavior tests: ContentEditor | `tests/unit/editor/canvas/ContentEditor.test.tsx` | Move together; preserve behavior | 153 lines; 6 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ContentEditorBoundary.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContentEditorBoundary.test.tsx) | Behavior tests: ContentEditor | `tests/unit/editor/canvas/ContentEditorBoundary.test.tsx` | Move together; preserve behavior | 62 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ContentEditorInput.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContentEditorInput.test.ts) | Behavior tests: contentEditorInput | `tests/unit/document/ContentEditorInput.test.ts` | Move together; preserve behavior | 64 lines; 6 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ContentEditorStyles.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContentEditorStyles.test.tsx) | Behavior tests: ContentEditor | `tests/unit/editor/canvas/ContentEditorStyles.test.tsx` | Move together; preserve behavior | 44 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ContentEditorSynchronization.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContentEditorSynchronization.test.tsx) | Behavior tests: ContentEditor | `tests/unit/editor/canvas/ContentEditorSynchronization.test.tsx` | Move together; preserve behavior | 114 lines; 4 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ContentEditorUpdate.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContentEditorUpdate.test.ts) | Behavior tests: contentEditorUpdate | `tests/unit/editor/canvas/ContentEditorUpdate.test.ts` | Move together; preserve behavior | 104 lines; 7 literal case titles; scanned for imports/test ownership and path coupling | CHANGED — reread current implementation and callers. |
| [tests/ContentFiles.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContentFiles.test.ts) | Behavior tests: bootstrapRegistry, contentDocument, contentFiles | `tests/unit/showcase/ContentFiles.test.ts` | Move together; preserve behavior | Showcase/reference responsibility must remain distinct from portable library behavior; 62 lines; 3 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ContentHistoryAndHelp.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContentHistoryAndHelp.test.tsx) | Behavior tests: ContentKeyboardHelp, ReorderHandle, useContentHistory | `tests/unit/editor/history/ContentHistoryAndHelp.test.tsx` | Split by owning behavior; preserve assertions | Move history cases to history, shortcut help to toolbar/help, and startReorder case to outline; preserve all cases; 49 lines; 4 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ContentOverflow.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContentOverflow.test.tsx) | Behavior tests: useContentOverflow | `tests/unit/editor/canvas/ContentOverflow.test.tsx` | Move together; preserve behavior | 63 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ContentPagesDocument.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContentPagesDocument.test.ts) | Behavior tests: bootstrapRegistry, contentDocument | `tests/unit/showcase/ContentPagesDocument.test.ts` | Move together; preserve behavior | Showcase/reference responsibility must remain distinct from portable library behavior; 54 lines; 6 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ContentSiteBuild.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContentSiteBuild.test.mjs) | Node tooling checks: check-build.mjs | `tests/tooling/ContentSiteBuild.test.mjs` | Move together; preserve behavior | Showcase/reference responsibility must remain distinct from portable library behavior; 28 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ContentTreeValidation.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContentTreeValidation.test.ts) | Behavior tests: componentValidation, contentContainment, contentTreeValidation | `tests/unit/document/ContentTreeValidation.test.ts` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; 185 lines; 4 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ContentWorkflow.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContentWorkflow.test.tsx) | Behavior tests: App, MarkdownEditor, bootstrapRegistry, contentDocument, contentDraft, pageTemplates, sandstoneExample | `tests/integration/showcase/ContentWorkflow.test.tsx` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; Showcase/reference responsibility must remain distinct from portable library behavior; 119 lines; 6 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ContentWorkspace.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContentWorkspace.test.tsx) | Behavior tests: ContentAuthoringWorkspace, ContentImage, PropertyField, bootstrapCanvasConfig, bootstrapRegistry, componentPolicy, contentModel, useContentCanvasController | `tests/integration/editor/ContentWorkspace.test.tsx` | Split by owning behavior; preserve assertions | Retain complete workspace flows; extract direct controller/property unit cases only when their owning suites absorb all assertions; Cross-owner suite; use feature-oriented case destinations, not failure/coverage catch-all names; 301 lines; 20 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ContrastCLI.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContrastCLI.test.mjs) | Node tooling checks: EditorViewportSelect, check-contrast-matrix.mjs, editorThemes, run-ci-shard.mjs | `tests/tooling/ContrastCLI.test.mjs` | Move together; preserve behavior | Showcase/reference responsibility must remain distinct from portable library behavior; 113 lines; 5 literal case titles; scanned for imports/test ownership and path coupling | ABSENT — trace replacement or retirement; no automatic restore. |
| [tests/ContrastFallbackBoundaries.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContrastFallbackBoundaries.test.mjs) | Behavior tests: controlBackgroundIconContrast, dropdownContrast, useDropdownContrast | `tests/unit/appearance/ContrastFallbackBoundaries.test.mjs` | Move together; preserve behavior | 48 lines; 3 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ContrastMatrix.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ContrastMatrix.test.mjs) | Node tooling checks: check-contrast-matrix.mjs, ci-shards.mjs | `tests/tooling/ContrastMatrix.test.mjs` | Move together; preserve behavior | Showcase/reference responsibility must remain distinct from portable library behavior; 186 lines; 14 literal case titles; scanned for imports/test ownership and path coupling | ABSENT — trace replacement or retirement; no automatic restore. |
| [tests/ControlIconContrast.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ControlIconContrast.test.ts) | Behavior tests: controlBackgroundIconContrast | `tests/unit/appearance/ControlIconContrast.test.ts` | Move together; preserve behavior | 39 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/CopyPolicyFailures.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/CopyPolicyFailures.test.mjs) | Behavior tests: bootstrapRegistry, contentContainment, contentCopy | `tests/unit/document/CopyPolicyFailures.test.mjs` | Move together; preserve behavior | 21 lines; 0 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/DependencyBoundaries.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/DependencyBoundaries.test.mjs) | Node tooling checks: vite.config | `tests/tooling/DependencyBoundaries.test.mjs` | Move together; preserve behavior | Showcase/reference responsibility must remain distinct from portable library behavior; 36 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | ABSENT — trace replacement or retirement; no automatic restore. |
| [tests/DropdownContrast.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/DropdownContrast.test.ts) | Behavior tests: dropdownContrast | `tests/unit/appearance/DropdownContrast.test.ts` | Move together; preserve behavior | 29 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/DropdownSurfaceLifecycle.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/DropdownSurfaceLifecycle.test.tsx) | Behavior tests: ReadableDropdownSurface, ReadableDropdownToggle, ReadableFormSelect, dropdownContrast, useEditorControlContrast | `tests/unit/appearance/DropdownSurfaceLifecycle.test.tsx` | Move together; preserve behavior | 167 lines; 8 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/DuplicateTargetFallbackBoundaries.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/DuplicateTargetFallbackBoundaries.test.ts) | Behavior tests: authoringActions, bootstrapRegistry | `tests/unit/document/DuplicateTargetFallbackBoundaries.test.ts` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; 32 lines; 1 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/EditorCanvasMenuKeyboard.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/EditorCanvasMenuKeyboard.test.tsx) | Behavior tests: CanvasTheme, EditorCanvasMenu | `tests/unit/editor/toolbar/EditorCanvasMenuKeyboard.test.tsx` | Move together; preserve behavior | 18 lines; 1 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/EditorCanvasScroll.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/EditorCanvasScroll.test.tsx) | Behavior tests: EditorCanvasScroll, EditorSidebarLayout, useCanvasSelectionScroll | `tests/unit/editor/canvas/EditorCanvasScroll.test.tsx` | Move together; preserve behavior | 221 lines; 12 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/EditorCanvasSettings.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/EditorCanvasSettings.test.tsx) | Behavior tests: CanvasTheme, EditorCanvasMenu, EditorCanvasSettings, EditorIssuesPanel | `tests/unit/editor/toolbar/EditorCanvasSettings.test.tsx` | Move together; preserve behavior | 69 lines; 3 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/EditorChrome.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/EditorChrome.test.tsx) | Behavior tests: EditorCanvasToolbar, EditorCollectionRow, EditorPanel, EditorTabs | `tests/unit/editor/toolbar/EditorChrome.test.tsx` | Move together; preserve behavior | 70 lines; 5 literal case titles; scanned for imports/test ownership and path coupling | CHANGED — reread current implementation and callers. |
| [tests/EditorControlFailureBoundaries.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/EditorControlFailureBoundaries.test.tsx) | Behavior tests: CanvasTheme, ColorModeSelect, EditorCanvasSettings, EditorContainerFields, EditorSubmenu, EditorViewportSelect, EditorWorkflowActions, InspectorDrafts, ReadableButton, ReadableDropdownToggle, useSiteThemeStyles | `tests/unit/editor/toolbar/EditorControlFailureBoundaries.test.tsx` | Split by owning behavior; preserve assertions | Cross-owner suite; use feature-oriented case destinations, not failure/coverage catch-all names; 168 lines; 8 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/EditorControlRegressions.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/EditorControlRegressions.test.mjs) | Behavior tests: ContentImage, ContentInteractionProvider, ContentOutline, ContentRuntime, EditorCanvasScroll, EditorCanvasToolbar, EditorLayoutMenu, EditorSidebarLayout, EditorSubmenu, EditorTabs, EditorTemplateMenu, EditorWorkflowActions, LayoutPropertyFields, NumericDraftField, PropertyField, ReorderHandle, bootstrapRegistry, useEditorControlContrast | `tests/unit/editor/toolbar/EditorControlRegressions.test.mjs` | Split by owning behavior; preserve assertions | Cross-owner suite; use feature-oriented case destinations, not failure/coverage catch-all names; 255 lines; 20 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/EditorLayoutCanvas.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/EditorLayoutCanvas.test.tsx) | Behavior tests: CanvasTheme, EditorLayoutMenu | `tests/unit/editor/toolbar/EditorLayoutCanvas.test.tsx` | Move together; preserve behavior | 55 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/EditorPropertyBoundaryInputs.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/EditorPropertyBoundaryInputs.test.mjs) | Behavior tests: BootstrapProperties, ComponentPicker, JsonViewer, NumericDraftField, PropertyField, SpacingEditor, bootstrapRegistry | `tests/unit/editor/inspector/EditorPropertyBoundaryInputs.test.mjs` | Split by owning behavior; preserve assertions | Cross-owner suite; use feature-oriented case destinations, not failure/coverage catch-all names; 126 lines; 9 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/EditorSubmenus.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/EditorSubmenus.test.tsx) | Behavior tests: EditorLayoutMenu, ReadableDropdownSurface, ReadableDropdownToggle | `tests/unit/editor/toolbar/EditorSubmenus.test.tsx` | Move together; preserve behavior | 57 lines; 4 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/EditorThemes.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/EditorThemes.test.ts) | Behavior tests: editorThemes | `tests/unit/appearance/EditorThemes.test.ts` | Move together; preserve behavior | 9 lines; 0 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/EditorToolbarPresentation.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/EditorToolbarPresentation.test.tsx) | Behavior tests: EditorHistoryControls, EditorLayoutMenu, EditorPreviewToggle, EditorTemplateMenu, EditorWorkflowActions, InspectorDrafts | `tests/unit/editor/toolbar/EditorToolbarPresentation.test.tsx` | Move together; preserve behavior | 48 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/EditorViewportSelect.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/EditorViewportSelect.test.tsx) | Behavior tests: EditorViewportSelect | `tests/unit/editor/toolbar/EditorViewportSelect.test.tsx` | Move together; preserve behavior | 12 lines; 1 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/EngineSelectionBridge.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/EngineSelectionBridge.test.mjs) | Behavior tests: ContentEditor | `tests/unit/editor/canvas/EngineSelectionBridge.test.mjs` | Move together; preserve behavior | 48 lines; 4 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ExplicitUndefinedAppearance.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ExplicitUndefinedAppearance.test.ts) | Behavior tests: slideAppearance | `tests/unit/appearance/ExplicitUndefinedAppearance.test.ts` | Move together; preserve behavior | 8 lines; 1 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ExternalSnapshot.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ExternalSnapshot.test.ts) | Behavior tests: externalSnapshot | `tests/unit/runtime/ExternalSnapshot.test.ts` | Move together; preserve behavior | 23 lines; 1 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/GeneratedValidators.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/GeneratedValidators.test.ts) | Behavior tests: semantics.gen, zod.gen | `tests/unit/contracts/GeneratedValidators.test.ts` | Move together; preserve behavior | 86 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | ABSENT — trace replacement or retirement; no automatic restore. |
| [tests/HistoryBoundaryLifecycle.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/HistoryBoundaryLifecycle.test.ts) | Behavior tests: useContentHistory | `tests/unit/editor/history/HistoryBoundaryLifecycle.test.ts` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; 44 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/InlineSecurityBoundaries.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/InlineSecurityBoundaries.test.tsx) | Behavior tests: BootstrapInlineText, inlineMarkup | `tests/unit/rich-text/InlineSecurityBoundaries.test.tsx` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; 68 lines; 5 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/InspectorWorkflow.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/InspectorWorkflow.test.tsx) | Behavior tests: App, bootstrapRegistry, contentDocument, contentDraft, sandstoneExample | `tests/integration/showcase/InspectorWorkflow.test.tsx` | Move together; preserve behavior | Showcase/reference responsibility must remain distinct from portable library behavior; 54 lines; 3 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/InteractiveDraftSurfaceBoundaries.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/InteractiveDraftSurfaceBoundaries.test.tsx) | Behavior tests: ContentInteractionProvider, InteractiveBootstrapBlocks, bootstrapRegistry | `tests/unit/blocks/bootstrap/InteractiveDraftSurfaceBoundaries.test.tsx` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; 176 lines; 4 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/InteractiveFallbackRegressions.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/InteractiveFallbackRegressions.test.mjs) | Behavior tests: ContentCanvasRendering, ContentInteractionProvider, InteractiveBootstrapBlocks, PracticeInputBlock, bootstrapRegistry | `tests/unit/blocks/bootstrap/InteractiveFallbackRegressions.test.mjs` | Move together; preserve behavior | 84 lines; 9 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/InteractiveOptionalContracts.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/InteractiveOptionalContracts.test.mjs) | Behavior tests: ContentInteractionProvider, InteractiveBootstrapBlocks, bootstrapRegistry | `tests/unit/blocks/bootstrap/InteractiveOptionalContracts.test.mjs` | Move together; preserve behavior | 70 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/InteractiveOwnerCoverage.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/InteractiveOwnerCoverage.test.tsx) | Behavior tests: ContentInteractionProvider, ContentRuntime, InteractiveBootstrapBlocks, bootstrapRegistry | `tests/unit/blocks/bootstrap/InteractiveOwnerCoverage.test.tsx` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; 439 lines; 10 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/InteractiveRegistrationLifecycle.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/InteractiveRegistrationLifecycle.test.tsx) | Behavior tests: ContentInteractionProvider, InteractiveBootstrapBlocks, bootstrapRegistry | `tests/unit/blocks/bootstrap/InteractiveRegistrationLifecycle.test.tsx` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; 91 lines; 1 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/JsonEditor.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/JsonEditor.test.tsx) | Behavior tests: JsonViewer | `tests/unit/editor/source/JsonEditor.test.tsx` | Move together; preserve behavior | 200 lines; 7 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/JsonEditorFailureLifecycle.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/JsonEditorFailureLifecycle.test.tsx) | Behavior tests: JsonTextEditor | `tests/unit/editor/source/JsonEditorFailureLifecycle.test.tsx` | Move together; preserve behavior | 123 lines; 3 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/JsonTextEditor.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/JsonTextEditor.test.tsx) | Behavior tests: JsonTextEditor | `tests/unit/editor/source/JsonTextEditor.test.tsx` | Move together; preserve behavior | 97 lines; 5 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/LayoutAncestorOwnership.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/LayoutAncestorOwnership.test.ts) | Behavior tests: layout | `tests/unit/document/LayoutAncestorOwnership.test.ts` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; 28 lines; 3 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/LayoutPresets.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/LayoutPresets.test.tsx) | Behavior tests: BootstrapProperties, bootstrapRegistry, contentModel | `tests/unit/editor/inspector/LayoutPresets.test.tsx` | Move together; preserve behavior | 73 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/LayoutPropertyFields.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/LayoutPropertyFields.test.tsx) | Behavior tests: LayoutPropertyFields | `tests/unit/editor/inspector/LayoutPropertyFields.test.tsx` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; 32 lines; 3 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/MarkdownAdapterBoundary.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/MarkdownAdapterBoundary.test.tsx) | Behavior tests: BootstrapInlineCanvasEditor, InlineCanvasEditor, MarkdownEditor | `tests/unit/rich-text/MarkdownAdapterBoundary.test.tsx` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; 236 lines; 7 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/MarkdownContent.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/MarkdownContent.test.tsx) | Behavior tests: MarkdownContent, headingMarkdown | `tests/unit/rich-text/MarkdownContent.test.tsx` | Move together; preserve behavior | 16 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/MarkdownToolbarBranches.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/MarkdownToolbarBranches.test.mjs) | Behavior tests: CanvasTheme, MarkdownEditor | `tests/unit/rich-text/MarkdownToolbarBranches.test.mjs` | Move together; preserve behavior | 55 lines; 3 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/MetadataMarkdownBoundaries.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/MetadataMarkdownBoundaries.test.mjs) | Behavior tests: MetadataMarkdownEditor | `tests/unit/rich-text/MetadataMarkdownBoundaries.test.mjs` | Move together; preserve behavior | 127 lines; 6 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/MetadataMarkdownEditor.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/MetadataMarkdownEditor.test.tsx) | Behavior tests: MetadataMarkdownEditor | `tests/unit/rich-text/MetadataMarkdownEditor.test.tsx` | Move together; preserve behavior | 67 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/MinimalBootstrapContracts.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/MinimalBootstrapContracts.test.mjs) | Behavior tests: BootstrapBlockRenderer, ContentImage, ContentInteractionProvider, bootstrapFamilies, bootstrapRegistry, componentValidation, contentContainment, contentTreeValidation | `tests/integration/blocks/bootstrap/MinimalBootstrapContracts.test.mjs` | Move together; preserve exhaustive family matrix | One coherent schema-to-family-to-render integration matrix; retain intact despite broad imports; 51 lines; parametrized over every Bootstrap type | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/NavigationCallbackContract.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/NavigationCallbackContract.test.mjs) | Behavior tests: BootstrapNavigationBlocks, ContentRuntime, bootstrapRegistry | `tests/unit/editor/commands/NavigationCallbackContract.test.mjs` | Move together; preserve behavior | 39 lines; 1 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/NumericDraftField.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/NumericDraftField.test.tsx) | Behavior tests: NumericDraftField | `tests/unit/editor/inspector/NumericDraftField.test.tsx` | Move together; preserve behavior | 27 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/OutlineLabels.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/OutlineLabels.test.tsx) | Behavior tests: ComponentPickerIcon, ContentOutline, bootstrapRegistry, contentModel | `tests/unit/editor/outline/OutlineLabels.test.tsx` | Move together; preserve behavior | 30 lines; 1 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/PracticeInputDescriptions.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/PracticeInputDescriptions.test.tsx) | Behavior tests: PracticeInputBlock, bootstrapRegistry | `tests/unit/blocks/bootstrap/PracticeInputDescriptions.test.tsx` | Move together; preserve behavior | 43 lines; 1 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ProgressGroupRef.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ProgressGroupRef.test.tsx) | Behavior tests: BootstrapBlockRenderer, bootstrapRegistry | `tests/unit/blocks/bootstrap/ProgressGroupRef.test.tsx` | Move together; preserve behavior | 12 lines; 1 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/PropertyEditing.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/PropertyEditing.test.tsx) | Behavior tests: BootstrapProperties, ContentInteractionProvider, ContentRuntime, bootstrapRegistry, componentValidation | `tests/unit/editor/inspector/PropertyEditing.test.tsx` | Move together; preserve behavior | 56 lines; 4 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/PropertyField.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/PropertyField.test.tsx) | Behavior tests: PropertyField | `tests/unit/editor/inspector/PropertyField.test.tsx` | Move together; preserve behavior | 43 lines; 4 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/React19ActivityLifecycle.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/React19ActivityLifecycle.test.mjs) | Behavior tests: EditorCanvasScroll, JsonViewer | `tests/unit/editor/canvas/React19ActivityLifecycle.test.mjs` | Move together; preserve behavior | 99 lines; 0 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ReactBootstrapCatalog.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ReactBootstrapCatalog.test.tsx) | Behavior tests: BootstrapBlockRenderer, BootstrapProperties, ContentInteractionProvider, bootstrapFamilies, bootstrapRegistry, contentDocument | `tests/unit/blocks/bootstrap/ReactBootstrapCatalog.test.tsx` | Move together; preserve behavior | Showcase/reference responsibility must remain distinct from portable library behavior; 49 lines; 4 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ReferenceCLI.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ReferenceCLI.test.mjs) | Node tooling checks: check-build.mjs, convert.mjs | `tests/tooling/ReferenceCLI.test.mjs` | Move together; preserve behavior | Showcase/reference responsibility must remain distinct from portable library behavior; 79 lines; 5 literal case titles; scanned for imports/test ownership and path coupling | ABSENT — trace replacement or retirement; no automatic restore. |
| [tests/ReferenceConverterBoundaries.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ReferenceConverterBoundaries.test.mjs) | Node tooling checks: convert.mjs | `tests/tooling/ReferenceConverterBoundaries.test.mjs` | Move together; preserve behavior | Showcase/reference responsibility must remain distinct from portable library behavior; 59 lines; 7 literal case titles; scanned for imports/test ownership and path coupling | ABSENT — trace replacement or retirement; no automatic restore. |
| [tests/RenderingFallbackContracts.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/RenderingFallbackContracts.test.mjs) | Behavior tests: BootstrapBlockRenderer, BootstrapInlineText, BootstrapNavigationBlocks, BootstrapProgressGroup, ContentImage, ContentRuntime, bootstrapRegistry | `tests/unit/rendering/RenderingFallbackContracts.test.mjs` | Split by owning behavior; preserve assertions | Cross-owner suite; use feature-oriented case destinations, not failure/coverage catch-all names; 79 lines; 4 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ResizeAndHelpBoundaries.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ResizeAndHelpBoundaries.test.mjs) | Behavior tests: ColumnResizeHandle, ContentKeyboardHelp, EditorToolbarTargetContext, bootstrapRegistry | `tests/unit/editor/outline/ResizeAndHelpBoundaries.test.mjs` | Split by owning behavior; preserve assertions | Cross-owner suite; use feature-oriented case destinations, not failure/coverage catch-all names; 30 lines; 3 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ResponsiveDefaults.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ResponsiveDefaults.test.ts) | Behavior tests: responsiveLayout | `tests/unit/appearance/ResponsiveDefaults.test.ts` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; 19 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ResponsivePresetControls.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ResponsivePresetControls.test.tsx) | Behavior tests: LayoutPresets, contentModel | `tests/unit/editor/inspector/ResponsivePresetControls.test.tsx` | Move together; preserve behavior | 159 lines; 3 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/RuntimeFallbackRegressions.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/RuntimeFallbackRegressions.test.mjs) | Behavior tests: authoringActions, bootstrapGridMigration, bootstrapRegistry, collectionNavigation, contentCssPath, contentEditorUpdate, contentTreeValidation, inlineMarkup, slideAppearance, spacingShorthand | `tests/unit/document/edge-cases/RuntimeFallbackRegressions.test.mjs` | Split by owning behavior; preserve assertions | Cross-owner suite; use feature-oriented case destinations, not failure/coverage catch-all names; 113 lines; 13 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/RuntimeInputBoundaries.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/RuntimeInputBoundaries.test.mjs) | Behavior tests: authoringActions, authoringText, bootstrapGridImport, bootstrapGridMigration, bootstrapRegistry, collectionNavigation, contentCssPath, contentTreeValidation, inlineMarkup, layout, nestedComponentLabel, slideAppearance, spacingShorthand | `tests/unit/document/edge-cases/RuntimeInputBoundaries.test.mjs` | Split by owning behavior; preserve assertions | Cross-owner suite; use feature-oriented case destinations, not failure/coverage catch-all names; 130 lines; 10 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/RuntimeOwnershipBoundaries.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/RuntimeOwnershipBoundaries.test.mjs) | Behavior tests: ContentInteractionProvider, ContentOutline, ContentRuntime, bootstrapRegistry, contentEditorInput, slideAppearance | `tests/unit/runtime/RuntimeOwnershipBoundaries.test.mjs` | Split by owning behavior; preserve assertions | Cross-owner suite; use feature-oriented case destinations, not failure/coverage catch-all names; 49 lines; 3 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/SandstoneInlineImport.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/SandstoneInlineImport.test.mjs) | Behavior tests: BootstrapInlineText, convert.mjs | `tests/unit/reference/SandstoneInlineImport.test.mjs` | Move together; preserve behavior | Showcase/reference responsibility must remain distinct from portable library behavior; 58 lines; 5 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/SandstoneReference.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/SandstoneReference.test.ts) | Behavior tests: authoringActions, componentValidation, contentDocument, contentTreeValidation, editorThemes, sandstoneExample | `tests/unit/showcase/SandstoneReference.test.ts` | Move together; preserve behavior | Showcase/reference responsibility must remain distinct from portable library behavior; 52 lines; 6 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/SandstoneShowcase.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/SandstoneShowcase.test.tsx) | Behavior tests: MarkdownEditor, bootstrapRegistry, catalog, composition, contentDocument, contentDraft | `tests/integration/showcase/SandstoneShowcase.test.tsx` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; Showcase/reference responsibility must remain distinct from portable library behavior; Large workflow suite; extract case groups by pages/drafts/imports/commands/appearance without losing integration intent; 650 lines; 33 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/SelectionViewportBoundaries.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/SelectionViewportBoundaries.test.mjs) | Behavior tests: useCanvasSelectionScroll | `tests/unit/editor/canvas/SelectionViewportBoundaries.test.mjs` | Move together; preserve behavior | 57 lines; 1 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ShowcaseAppBoundaries.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ShowcaseAppBoundaries.test.tsx) | Behavior tests: App, BootstrapProperties, EditorSidebarLayout, MarkdownEditor, bootstrapRegistry, contentDocument, contentDraft, sandstoneExample | `tests/integration/showcase/ShowcaseAppBoundaries.test.tsx` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; Showcase/reference responsibility must remain distinct from portable library behavior; 94 lines; 3 literal case titles; scanned for imports/test ownership and path coupling | ABSENT — trace replacement or retirement; no automatic restore. |
| [tests/ShowcaseCoverageBoundaries.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ShowcaseCoverageBoundaries.test.tsx) | Behavior tests: CanvasTheme, DocumentTransfer, DraftStatus, InspectorDrafts, JsonTextEditor, MarkdownEditor, PageCommands, PageTree, ReorderHandle, ShowcaseCanvas, ShowcaseJsonPanel, bootstrapRegistry, catalog, componentValidation, composition, contentDocument, contentDraft, contentFiles, editorThemes, pageTemplates, siteTheme, useContentDraft, useShowcaseEditor | `tests/integration/showcase/ShowcaseCoverageBoundaries.test.tsx` | Split by owning behavior; preserve assertions | Cross-owner suite; use feature-oriented case destinations, not failure/coverage catch-all names; Showcase/reference responsibility must remain distinct from portable library behavior; Large workflow suite; extract case groups by pages/drafts/imports/commands/appearance without losing integration intent; 711 lines; 36 literal case titles; scanned for imports/test ownership and path coupling | ABSENT — trace replacement or retirement; no automatic restore. |
| [tests/ShowcaseEditorHost.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ShowcaseEditorHost.tsx) | Support fixture/helper: App, CanvasTheme, catalog, contentDraft, useShowcaseEditor | `tests/support/showcase/ShowcaseEditorHost.tsx` | Move test support; preserve fixture semantics | Package self-import resolves to src via Vitest alias; not emitted-export qualification; Showcase/reference responsibility must remain distinct from portable library behavior; 44 lines; 0 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/ShowcaseEntrypoint.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/ShowcaseEntrypoint.test.tsx) | Behavior tests: App, main | `tests/integration/showcase/ShowcaseEntrypoint.test.tsx` | Move together; preserve behavior | Showcase/reference responsibility must remain distinct from portable library behavior; 27 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | ABSENT — trace replacement or retirement; no automatic restore. |
| [tests/SinglePageShowcase.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/SinglePageShowcase.test.tsx) | Behavior tests: App, MarkdownEditor, bootstrapRegistry, catalog, contentDocument, contentDraft, sandstoneExample | `tests/integration/showcase/SinglePageShowcase.test.tsx` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; Showcase/reference responsibility must remain distinct from portable library behavior; 57 lines; 4 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/SiteThemeScope.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/SiteThemeScope.test.ts) | Behavior tests: useSiteThemeStyles | `tests/unit/appearance/SiteThemeScope.test.ts` | Move together; preserve behavior | 24 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/SlideInteractionCopy.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/SlideInteractionCopy.test.ts) | Behavior tests: authoringActions, contentModel | `tests/unit/document/SlideInteractionCopy.test.ts` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; 72 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/SpacingEditor.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/SpacingEditor.test.tsx) | Behavior tests: SpacingEditor, bootstrapRegistry, spacingShorthand | `tests/unit/editor/inspector/SpacingEditor.test.tsx` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; 92 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/SpinnerGrid.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/SpinnerGrid.test.tsx) | Behavior tests: BootstrapBlockRenderer, BootstrapProperties, bootstrapRegistry, componentValidation, contentContainment, contentDocument | `tests/unit/blocks/bootstrap/SpinnerGrid.test.tsx` | Move together; preserve behavior | Showcase/reference responsibility must remain distinct from portable library behavior; 49 lines; 3 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/WorkspaceHostBoundaries.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/WorkspaceHostBoundaries.test.mjs) | Behavior tests: ContentAuthoringWorkspace, bootstrapRegistry, componentPolicy | `tests/integration/editor/workspace/WorkspaceHostBoundaries.test.mjs` | Move together; preserve behavior | 223 lines; 13 literal case titles; scanned for imports/test ownership and path coupling | CHANGED — reread current implementation and callers. |
| [tests/authoringActions.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/authoringActions.test.ts) | Behavior tests: authoringActions | `tests/unit/document/authoringActions.test.ts` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; 20 lines; 2 literal case titles; scanned for imports/test ownership and path coupling | CHANGED — reread current implementation and callers. |
| [tests/authoringUuid.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/authoringUuid.test.ts) | Behavior tests: authoringUuid | `tests/unit/document/authoringUuid.test.ts` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; 18 lines; 1 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/canvasRasterizer.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/canvasRasterizer.ts) | Support fixture/helper: canvasRasterizer | `tests/support/appearance/canvasRasterizer.ts` | Move test support; preserve fixture semantics | 29 lines; 0 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/packageBoundaries.test.mjs](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/packageBoundaries.test.mjs) | Behavior tests: keeps content authoring independent of lesson, simulator and host modules | `tests/package/packageBoundaries.test.mjs` | Move together; preserve behavior | Make source traversal recursive before moving modules; explicit allowlist for generated contracts; 19 lines; 1 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/pickerTesting.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/pickerTesting.ts) | Support fixture/helper: pickerTesting | `tests/support/editor/pickerTesting.ts` | Move test support; preserve fixture semantics | 11 lines; 0 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/responsiveLayout.test.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/responsiveLayout.test.ts) | Behavior tests: EditorContainerFields, responsiveLayout, slideAppearance | `tests/unit/appearance/responsiveLayout.test.ts` | Move together; preserve behavior | Package self-import resolves to src via Vitest alias; not emitted-export qualification; 91 lines; 15 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/setup.ts](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/setup.ts) | Support fixture/helper: setup | `tests/support/setup.ts` | Move test support; preserve fixture semantics | 26 lines; 0 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |
| [tests/useValidationFocus.test.tsx](https://github.com/SignalSafeSoftware/content-editor-react/blob/88a549d8043fee1dd38617a876bb2a8f2029a4d9/tests/useValidationFocus.test.tsx) | Behavior tests: useValidationFocus | `tests/unit/editor/inspector/useValidationFocus.test.tsx` | Move together; preserve behavior | 54 lines; 3 literal case titles; scanned for imports/test ownership and path coupling | AUDIT-BYTE MATCH — separately preserve dirty work against HEAD. |


## Implementation completion record

A future implementation report should list the finding IDs actually addressed, resolved-by-current-work findings with proof, source and consumer owners involved, normal build/archive identity, executed verification, remaining assumptions and rollback scope. Include new/unmapped paths added during the work and any departed proposal with its reason. Keep this file's original audited snapshot and captured baseline facts intact, and clearly date any appended current implementation evidence. Do not rewrite historical “not run” statements as though the original audit executed later checks.

This documentation task has not performed the proposed source changes. The handoff supplies concrete work packages and acceptance criteria so later assigned work can proceed without reconstructing the original audit resources.
