# Content editor showcase

The main page contains the complete ten-section Bootswatch Sandstone reference as a native, editable component document: Navbars, Buttons, Typography, Tables, Forms, Navs, Indicators, Progress, Containers and Dialogs. The Elements panel lists the page’s child elements; there is no examples sidebar or page list row. For a multi-page document, Current page switches the active page directly in the command bar. Page properties live in Settings; canvas theme, variant and width live in Layout. The canvas scrolls independently, with visible internal scrollbars; selection breadcrumbs live in the status bar at the bottom of the editor page.

`reference/sandstone.html` is the MIT-licensed upstream snapshot. `reference/convert.mjs` converts its example sections into `reference/sandstone.json`; upstream scripts, page navigation, source-code buttons and advertising are not executed or embedded. Run `npm run reference:update` after intentionally updating the snapshot and `npm run reference:check` to verify reproducibility. Components retain native editing, properties, selection, insertion, removal, copying, import/export and undo/redo. Preview reproduces the reference presentation and interactions; editing adds authoring outlines and exposes otherwise hidden content for editing.

The reference uses its own `sandstone-reference-v3` draft key. Earlier example and combined-page drafts remain untouched. A clean reference never mixes in old demonstration text. Reload restores edits made to this reference. Pages support up to 1,500 components so the full reference and additional authored content fit.

The editor showcase offers ten bundled themes: Sandstone, Bootstrap, Flatly, Darkly, Litera, Lux, Minty, Slate, Superhero and Cyborg. Their options come from the shared `editorThemes` module. Theme assets and JSONEditor are local; theme font imports retain their upstream behavior. Licenses accompany the styles and reference snapshot.

Run `npm run showcase:build`, then `npm run showcase:preview`. The build verifies all theme assets and relative GitHub Pages URLs. Package-owned browser tests cover the reference interactions, editing with undo, painted contrast, overlays, complete component guides, responsive canvas widths, and toolbar/scrolling behavior. Run `npm run showcase:test` after building and `npm run showcase:contrast:check` to verify the complete matrix inventory. See the [migration and CI ownership record](../docs/deliveryplus-regression-migration.md).

## GitHub Pages

The repository Pages setting uses GitHub Actions. Main pushes and manual main
workflow runs build and deploy the demo; pull requests only build an artifact.
All asset URLs are project-relative. The demo needs no backend or login and uses
only the synthetic/reference fixtures described above. See [release guidance](../RELEASING.md)
and [current state](../docs/current-state-summary.md) for checks and deployment status.

The deployed artifact includes `EDITOR-LICENSE.txt` (the editor’s MIT notice),
plus the bundled theme, icon and JSONEditor notices. Keep the editor notice equal
to the root LICENSE when changing licensing.

## Published dependency refresh

Published `0.1.21` retains this same package-owned workspace and fixtures. It updates only the generated-contract runtime dependency to API Philosophy npm `0.4.0`; no external compiler is added to the showcase. The normal dependency lock uses the verified public API release.

[Pages run 50028415474](https://github.com/SignalSafeSoftware/content-editor-react/actions/runs/50028415474)
deployed source `f49b0a20de2828dc16b5fd8c7b2e5dbdf7112806` after all four browser
shards passed: 381 scheduled cases (96/95/95/95), including all 120 contrast
cases, with no skips or flaky results. Aggregate and deployment jobs passed.
All 148 live site files were compared with the exact qualified workflow artifact
and matched byte for byte. See the [live demo](https://signalsafesoftware.github.io/content-editor-react/)
and [package publication record](../docs/changes/0.1.21.md).

This postpublication documentation revision preserves the tagged release and
published archive. A subsequent main Pages build must still pass its normal
browser and deployment checks; the receipt above identifies the verified build.
