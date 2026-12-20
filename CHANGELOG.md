## 0.2.0

Puck is now an optional peer. Install `@puckeditor/core@0.24.3` explicitly before upgrading hosts that use the Puck canvas or field types. Standalone controls no longer install the canvas engine.

## 0.1.21 — Published 2026-12-17

Adopt API Philosophy npm `0.4.0` as the exact runtime dependency. The editor imports only the shared generated-contract runtime; it does not import the compiler tooling. Preserve the existing `ContentPageEditor`, generated content contracts, appearance and public exports.

Published through the existing OIDC workflow after React 18/19 package, coverage, installed-consumer and full browser qualification. The public archive matches the reviewed candidate. See [the publication record](docs/changes/0.1.21.md).

## 0.1.20

Extract the complete demo content editor into the reusable `ContentPageEditor` workspace, with package-owned canvas, element tree, page settings, source editing, history and keyboard behavior. The public demo now embeds that same editor instead of maintaining a second workspace.

Expose `contentDocument`, `usePageEditor` and `pageEditorPersistence` from their declaring owners. Hosted editing defaults to memory-only state, with explicit optional draft/checkpoint persistence and host document validation. Preserve authored content, preview and save/reopen integration.

## 0.1.19

Allow shared editor tabs to display labels independently of their stable item IDs with the optional `getLabel` callback. Preserve existing string labels, keyboard navigation, close controls and panel relationships; repeated visible labels no longer require hosts to use them as identities.

Reorganize internal content, Bootstrap, editor, runtime, rich-text and appearance owners while preserving established public module imports. Add optional typed workspace tab notifications, deterministic theme drift checks, strict test typing and normal installed-archive qualification.

## 0.1.18 — 2026-12-03

Render empty and rejected media embeds as static placeholders with the default player bounds. Create sandboxed iframes only for validated, allowlisted external players, avoiding unnecessary blank documents and Chromium diagnostics during editing and screenshots.

## 0.1.17 — 2026-12-03

Restore Bootstrap Card Title and Subtitle default typography when the authored element is omitted. Preserve heading semantics in authoring mode and add owner-package regressions.

## 0.1.16 — 2026-12-03

Complete the full-main Sonar cleanup across validation, Bootstrap rendering and import, copied references, selection, contrast observers and the authored showcase converter. Preserve exact reference output, strengthen inspector/import regressions, and use Blob text reads with retained error handling.

## 0.1.15 — 2026-12-03

Fix shared canvas scrolling, selection visibility and contrast; simplify typed renderers and regenerate contracts with api-philosophy 0.3.7. Enforce strict test console diagnostics and bounded CI checks.

## 0.1.14 — 2026-12-03

Preserve sidebar disclosure when fixed-header panel layout styles are active. Collapsed inspectors remain hidden at mobile and desktop widths.

## 0.1.13 — 2026-12-03

Allow minimal Markdown fields to omit link insertion controls while preserving the default toolbar.

# content-editor-react 0.1.12 — 2026-12-02

Unify 25/50/25 editor columns, fixed panel headers and visible body scrollbars; add minimal Markdown toolbars, shared layout menus and read-only source support.

# Changes

## 0.1.11

- Present Canvas preferences, Canvas, Settings and Source as one left-aligned Bootswatch tab row, with consistent dark and light surfaces and preserved keyboard controls.
- Move gallery project links to the bottom of the page.

## 0.1.10

- Align the standalone gallery with the shared authoring workspace: Canvas preferences live beside Canvas, Settings contains page properties, and Data uses an accessible outlined icon menu.
- Keep command heights, icon alignment and border widths consistent across all supported site themes and light/dark variants, including enlarged text.
- Focus Canvas preferences when opened, retain native select keys and tab navigation, and return focus to the trigger on Escape.
- Reuse the existing inline text lifecycle for core heading and paragraph rendering, and retain authored callout selection without changing read-only playback timing.
- Verify gallery behavior, viewport bounds and every supported theme/variant combination in browser CI.

## 0.1.9

- Keep the editor status bar aligned with its host content, reserve bottom spacing, and fill the available desktop workspace without overlapping tabs and playback controls. Embedded read-only players retain natural document height.
- Move canvas theme, variant and width preferences into an outlined icon dropdown on Canvas. Portal the menu outside scrolling panels and constrain it to the viewport, including enlarged text.
- Present Layout, Templates, Preview, Undo/Redo, Review, Save and Cancel as accessible outlined icon buttons. Preserve optional host theme controls and shared document workflow handlers.
- Let hosts reveal pending inspector edits when Save or Review cannot commit them, and suspend body-portaled dialogs while retained workspaces are inactive.
- Allow collection rows to omit move buttons while preserving the host's keyboard reordering path.

## 0.1.8

- Skip controlled native-edit echoes and synchronize a single component or root edit through supported atomic Puck actions without recording engine history. Keep structural, multi-node and property-removal restores as one intentional full-document transaction.
- Request readback optimization for the dedicated contrast-sampling canvas without changing measured colors or presentation.
- Let Puck own its runtime base stylesheet; retain the content package's styles and theme overrides.
- Horizontal list-group layout, including breakpoint layouts, takes precedence over flush presentation without changing authored JSON.
- Give grouped and floating practice inputs one ID owner while preserving standalone control IDs, labels and accessible help/feedback descriptions.
- Remove test console suppression and await asynchronous menu updates so owner verification reports actual runtime warnings.

## 0.1.7

- Validate component property mappings before mounting Puck or applying controlled document updates. Reject ambiguous nested numeric or dotted object keys, sparse arrays and circular mappings without rewriting data.
- Preserve dense nested arrays, configured object fields, opaque zone identifiers and existing external history, rejection and selection behavior.

## 0.1.6 — authorized release (2026-11-29)

Qualify React 18.3.1 and 19.3.1 without changing existing extraction behavior or coverage thresholds. Preserve the published 0.1.5 baseline and require the new content owner exports explicitly in the slide package.


## 0.1.5

- Preserve editor focus, pending inspector updates, external subscriptions and media behavior under the React Hooks 7 rules.
- Update Puck to 0.24.2, API Philosophy to 0.3.5 and the compatible dependency set.
- Support TypeScript 6 CSS declarations and refresh strict build, lint, test and Pages tooling.

## 0.1.4

- Adopt the ecosystem MIT license and explicit repository, issue and demo metadata.
- Document shared editing ownership, host differences, demo fixtures and verification.
- Prepare GitHub Actions Pages builds with project-relative assets and demo data.
- Include license, changelog and maintained docs in the npm package.

- Save and Review apply valid pending inspector edits and focus unresolved fields.
- Practice inputs expose both help and validation feedback, including invalid state.
- Policy-bound component starters include only permitted descendants.
- Multi-page documents have a direct page switcher. Portable JSON uses compact UTF-8 and the same four-million-byte limit for import and export.
