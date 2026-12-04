# Editor browser regression ownership

DeliveryPlus's synthetic editor galleries and eight browser jobs were retired in
December 2026. Browser rendering belongs to this package; DeliveryPlus retains
its real API, authentication, permission, routing and persistence integration
checks. This migration changes tests and their CI owner, not the published
package version or runtime API.

The existing package gallery is the sole application under test. Fixtures use
its real Data import; Source remains read-only. Canvas preferences are exercised
through the current Layout menus, rather than recreating the retired Settings
canvas form. Browser diagnostics fail on page errors, console errors and warnings.

## Source-to-owner inventory

Each row identifies the original DeliveryPlus `frontend/editor-visual` spec.
Each destination below retains the content editor's additional browser assertions,
either in its matching `showcase/` spec or in an explicitly consolidated case.
The removed second synthetic lesson application is replaced by package-owned
lesson integration checks in `learning-react` and standalone slide checks in
`slide-editor-react`, rather than another copied application.

| Original spec | Owner and retained browser coverage |
| --- | --- |
| canvas-horizontal-scroll | This package: all width presets, origin reset, scrollbar drag/keyboard and Row insertion; slide-editor owns standalone slide canvas coverage. |
| canvas-preferences | This package: independent appearance and width survive reopening. |
| carousel-guide-edges | This package: every theme/mode and all six widths; native clipping and Preview navigation. |
| catalog-completion | This package: remaining families, editing and keyboard behavior. |
| color-modes | This package: independent site/canvas palettes, native reference, portal inheritance, tabs, scrolling and reload. |
| command-status-bar | This package: all themes/modes/six widths, painted interaction states, Undo/Redo, fixed full-page footer, scrolling, keyboard ancestry and shortcuts. |
| component-guides | This package: all registry types/variants, every theme/mode/six widths, real clipping/focus/selection/disclosure/Preview. Two canonical gallery instances with different site palettes preserve guide independence comparisons. |
| component-picker | This package: labeled category icons, restrictions and nested insertion. |
| content-workflow | This package: explicit draft/Cancel, responsive edits, reopening and Preview. |
| data-menu | This package: real JSON export/import as an undoable edit. |
| dropdown-guides | This package: native edit-guide bounds and selected/focused surfaces. |
| dropdown-readability | This package: all themes/modes/widths, Layout/Panels/Data/authored menus and painted option states. |
| dropdown-selection | This package: keyboard/pointer selection reveals the correct outline row. |
| editors | This package: content states at desktop/tablet/mobile, overflow, Source insets and fixed toolbar. Lesson geometry remains learning-react's responsibility. |
| empty-columns | This package: actual placeholder geometry, insertion and Preview at six widths. |
| image-row-picker | This package: image insertion, responsive columns and editable properties. |
| imported-grid | This package: native imported geometry, gutters and property editing at six breakpoints. |
| inspector-scroll | This package: all themes, body/header bounds, mixed palette scrollbar colors and independent scrolling. |
| layout-presets | This package: atomic responsive layout changes, ownership and Undo. |
| native-themes | This package: independent native Bootswatch root tokens and navbar markup at six widths. |
| outline-names | This package: component vocabulary and contextual labels. |
| overlay-matrix | This package: 60 theme/width cases, clipping intersections, all placements, resize/scroll/hidden anchors, dialogs and keyboard focus. |
| page-settings | This package: page-owned fields, persistence and child-only outline at six widths. |
| property-control-contrast | This package: 120 theme/mode/width cases covering painted resting/hover/keyboard focus/selected/disabled states. Current canvas radio menus replace the removed canvas comboboxes. |
| sandstone | This package: full reference sections, native interactions, rich text, responsive containment and wrapper styling. |
| saved-grid-migration | This package: saved page conversion, autosave, content and selection; learning-react owns lesson document migration. |
| shared-behaviors | This package: native controls, rich text/history, selection/focus/collection actions, Preview/Source protection and responsive component behavior. |
| sidebar-panels | This package: independent panel disclosure, checkmarks, focus and preserved content at all widths. |
| slide-deck | learning-react: complete lesson document duplication/reorder/Undo/Redo/history round trip; slide-editor retains its canonical deck workflow tests. |
| spinner-grid | This package: real editable spinner/grid nesting and properties. |
| submenus | This package: current site/canvas submenu inventory, flyout bounds and keyboard/focus restoration. |
| theme-isolation | This package: canvas typography and inline toolbar palettes independent of site. |
| themes | This package: native dropdown/text/source contrast and responsive styling at each canvas width. |
| toolbar-dropdowns | Consolidated into existing `controls.spec.ts` Layout ownership and canvas preference/contrast cases; no duplicate spec remains. |

Pure cross-application equality checks were replaced by direct owning-package
behavior/geometry checks; they compared two synthetic consumers of the same
shared implementation. The full catalog retains comparisons across deliberately
different site palettes, where equality establishes canvas-guide independence.
No real DeliveryPlus adapter tests move into this package.

## Consolidation with existing package coverage

The existing 20 theme/mode toolbar-height and tab-row cases are now assertions
inside the stronger 20 command/status matrix cases. They retain every sizing,
border, tab adjacency and dark inactive-surface assertion without 20 extra runs.
The existing standalone canvas-scroll and canvas/site-independence cases fold
into the full width/origin/drag/Row-insertion and persisted-preferences matrices.
The old toolbar-dropdown spec folds its remaining Issues and legacy-control
assertions into the existing Layout ownership case. `controls.spec.ts` retains
10 cases, alongside the existing embed safety case.

Sidebar cases report each of the six widths separately, preserving the original
30-second timeout. Current Layout selection restores the Panels submenu owner;
Escape then restores Layout. The catalog waits for native Bootstrap collapsing
transitions to settle before comparing painted visibility.

## Execution

Run `npm run build`, `npm run showcase:build`, then `npm run showcase:test`.
The browser harness uses port 4286 and always starts its own server, so an older
interactive gallery on port 4186 cannot accidentally satisfy verification.
`npm run showcase:preview` continues to use the documented interactive port.

The Pages workflow owns the four balanced browser shards. Its existing `build`
status is now an explicit aggregation gate: preparation and every browser shard
must succeed, including when upstream jobs fail or skip. Deploy depends on that
gate; the ordinary verification workflow does not rerun the browser matrix. Each shard
retains reports, traces and diagnostic screenshots. There are no pixel baselines.

`npm run showcase:contrast:check` verifies actual Playwright discovery covers all
120 combinations, has no duplicate/missing/skipped cases, and retains every
state tag. The execution gate verifies each scheduled contrast case actually
passed with no failed retry or runtime skip. Its 25 guard tests also prove the
four shard schedules are disjoint and complete.

## Verification

Local verification covered all **380 distinct browser case IDs** across
source-compatible completed batches: 208 unchanged non-contrast cases, 166
corrected contrast/remaining cases excluding sidebar checks, then all six sidebar
widths after natural pointer-leave setup. This is not a claim of one uninterrupted
380-case run. All 120 contrast combinations passed the actual execution gate;
all 25 inventory/sharding guard tests passed. No assertion, contrast threshold,
retry policy or test timeout was relaxed.

The corrected keyboard setup moves inward before returning to a selected final
radio choice, because Tab past that choice legitimately dismisses its menu.
Sidebar menu navigation first leaves incidental authored canvas tooltips through
real pointer movement; focus and geometry assertions remain intact.

Strict runtime/showcase types, ESLint (including the migrated Node tools),
production/showcase builds, static asset validation, package dry-run and diff
whitespace checks passed. The Pages YAML and its actual aggregation shell were
validated across 16 preparation/matrix terminal-result combinations; only two
successful upstream results pass. Runtime implementation and dependency versions
are unchanged.
