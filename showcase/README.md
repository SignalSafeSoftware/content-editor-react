# Content editor showcase

The main page contains the complete ten-section Bootswatch Sandstone reference as a native, editable component document: Navbars, Buttons, Typography, Tables, Forms, Navs, Indicators, Progress, Containers and Dialogs. The Elements panel lists the page’s child elements; there is no examples sidebar or page list row. For a multi-page document, Current page switches the active page directly in the command bar. Page properties and canvas theme, variant and width live in Settings. The canvas scrolls independently, with visible internal scrollbars; selection breadcrumbs live in the status bar at the bottom of the editor page.

`reference/sandstone.html` is the MIT-licensed upstream snapshot. `reference/convert.mjs` converts its example sections into `reference/sandstone.json`; upstream scripts, page navigation, source-code buttons and advertising are not executed or embedded. Run `yarn reference:update` after intentionally updating the snapshot and `yarn reference:check` to verify reproducibility. Components retain native editing, properties, selection, insertion, removal, copying, import/export and undo/redo. Preview reproduces the reference presentation and interactions; editing adds authoring outlines and exposes otherwise hidden content for editing.

The reference uses its own `sandstone-reference-v3` draft key. Earlier example and combined-page drafts remain untouched. A clean reference never mixes in old demonstration text. Reload restores edits made to this reference. Pages support up to 1,500 components so the full reference and additional authored content fit.

Both editor showcases offer ten bundled themes: Sandstone, Bootstrap, Flatly, Darkly, Litera, Lux, Minty, Slate, Superhero and Cyborg. Their options come from the shared `editorThemes` module. Theme assets and JSONEditor are local; theme font imports retain their upstream behavior. Licenses accompany the styles and reference snapshot.

Run `yarn showcase:build`, then `yarn showcase:preview`. The build verifies all theme assets and relative GitHub Pages URLs. DeliveryPlus browser tests cover the reference interactions, editing with undo, themes, responsive canvas widths, and toolbar/scrolling behavior in both editors.

## GitHub Pages

The repository Pages setting uses GitHub Actions. Main pushes and manual main
workflow runs build and deploy the demo; pull requests only build an artifact.
All asset URLs are project-relative. The demo needs no backend or login and uses
only the synthetic/reference fixtures described above. See [release guidance](../RELEASING.md)
and [current state](../docs/current-state-summary.md) for checks and deployment status.

The deployed artifact includes `EDITOR-LICENSE.txt` (the editor’s MIT notice),
plus the bundled theme, icon and JSONEditor notices. Keep the editor notice equal
to the root LICENSE when changing licensing.
