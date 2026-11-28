# Shared editing behavior contract

Comparison baseline: the lesson editor's `PuckSlideEditor`, `LessonEditor`,
`PuckCanvasAdapter`, `CanvasLayoutTools`, history, structural validation and styles.
This contract covers reusable content composition, not lesson workflows.

| Behavior | Shared mechanism / gallery integration | Regression coverage |
| --- | --- | --- |
| Palette and compound insertion | ComponentPicker, component policy, bootstrapFamilies | SandstoneShowcase; ContentEditingCommands |
| Structural section order | contentInsertion, used by lesson and gallery | ContentEditingCommands |
| Schema, relationships, action targets, media/markup safety | Canonical generated schemas + contentTreeValidation, used by both | ContentTreeValidation; LessonInteractionDocument; lesson document validation tests |
| Canvas selection and component actions | Canvas capture identifies the nearest authored block; selected outline row owns Duplicate/Delete | SandstoneShowcase |
| Outline/canvas arrow keys, Home/End, Enter/F2, Escape, deletion, duplicate and sibling movement | contentEditingCommands, used by both | ContentEditingCommands; SandstoneShowcase; lesson keyboard tests |
| Native text/form/dialog key ownership | contentHistoryCommand/isContentEditingTarget, used by both | ContentEditingCommands; LessonEditorWorkflowBoundaries |
| Empty text/containers and editing guides | content-editor.css, imported by both; host placeholder adapters preserve native markup | SandstoneShowcase; lesson empty/overflow tests |
| Inline rich text, code toggle, semantic underline/strike, sanitizer and focus return | Both hosts use BootstrapInlineCanvasEditor, MarkdownEditor and BootstrapInlineText; legacy lesson text uses the same MarkdownEditor toolbar | Paired rich-accordion edit/undo tests; SandstoneShowcase; BootstrapInlineText tests |
| Delete/duplicate/reorder whole subtrees | authoringActions + shared outline | SandstoneShowcase; ContentComposition; lesson document tree tests |
| Canvas sibling dragging and insertion feedback | Same reorder target hook used by shared outline; lesson also retains its Puck slot engine | SandstoneShowcase; ContentComposition; lesson slot tests |
| Compatible parent moves | Empty-container drops, same containment and full-tree validation | SandstoneShowcase |
| Focus after insertion, duplicate, deletion, keyboard selection, undo/redo and inline exit | Pending focus resolves against the rendered document; collapsed ancestors open | SandstoneShowcase |
| Undo/redo and typing groups | useContentHistory, used by both; component/field group keys prevent merging unrelated edits | HistoryBoundaryLifecycle; ContentHistoryAndHelp; SandstoneShowcase |
| Work survives page navigation | One combined document and page-aware history | SandstoneShowcase |
| Preview cannot mutate authored content | Read-only outline, disabled authoring controls/inspector/JSON apply, controller guards; preview session remains interactive | SandstoneShowcase |
| Source JSON edits | Source tab with the shared JsonTextEditor (JSONEditor/Ace) for the complete pages document; explicit validated Apply/Cancel; invalid or stale drafts retain current content | SandstoneShowcase |
| Responsive appearance/property editing | BootstrapProperties and shared appearance/spacing definitions | Bootstrap property tests; SandstoneShowcase |
| Document roots | Content Elements lists root children; page fields live in Settings. Lessons retain slide collections and slide properties. Shared root-field controls preserve host document rules | ContentPagesDocument; shared-behaviors; toolbar-dropdowns |
| Panels and view tabs | Shared Canvas/Settings/Source tabs, Elements/Properties/Issues panels and checked Layout → Panels choices; lesson slide controls remain host-owned | sidebar-panels; color-modes; command-status-bar |
| Compact commands and appearance | Shared command bar; site Theme/Variant in Layout where allowed, independent canvas Theme/Variant/Width in Settings; page-level status bar | command-status-bar; color-modes; toolbar-dropdowns |
| Shortcut discoverability | ContentKeyboardHelp with lesson-only additions supplied as children | ContentHistoryAndHelp; AuthoringAuxiliaryControls |

| Root properties | Content page fields are edited in Settings; lesson slide fields use the inspector; native input focus and Undo remain protected | shared-behaviors |
| Local draft recovery | Validated path-scoped browser drafts, exit flush, retained invalid data and storage retry | ContentDraft; SandstoneShowcase |
| Complete document transfer | Toolbar import/export, size limit, full validation, stale-read protection and undoable imports | ContentFiles; SandstoneShowcase |

## Intentional host differences

The lesson editor owns slides, narration, timed callouts, transitions, simulator
screens/events, publication, server draft persistence/recovery, cross-slide copy and lesson
JSON metadata. Its Row/Column presets, grid dividers and host image library are
adapters for its slide document. The gallery composes the supported Bootstrap
components and owns its combined example document, local draft recovery, JSON import/export and source-JSON staging.
It does not invent lesson metadata, a second simulator, or an image backend.
Images and Ratio starter content are portable; hosts can additionally supply an asset library. The shared package has no lesson or simulator dependency.

All gallery examples share one page; its pages and undo history survive authoring navigation. Reloading
restores the saved document and selection with fresh undo history; export is explicit. The showcase site and canvas themes and their light/dark variants remain independent, persisted preferences. No publication or deployment is performed by these local changes.

## Shared page/slide controls

CollectionRowActions owns row action order, disabled boundary states and icon
rendering for pages and slides. Hosts supply labels, limits and domain commands.
collectionNavigation owns bounded tree/grid navigation and identifier-safe focus
lookup, used by the page tree, lesson slide tree/overview and component focus.
ContentOutline, ReorderHandle and ReorderTarget remain the shared outline and drag
mechanisms. Keyboard shortcuts uses the shared labelled icon button in both hosts;
lesson Copy to slide retains its command and now uses an icon with a tooltip.

## Change discipline

When adding or changing a reusable editing command, update the owning content
implementation and its tests, exercise the same behavior through a lesson host,
and update this matrix. Keep the full package coverage gates and packed-consumer
checks; a visible control alone does not establish a working integration.

The page canvas scrolls independently; breadcrumbs and keyboard help live in a page-level status bar outside the editing columns. The examples sidebar is removed. SinglePageShowcase tests verify combined identities, relationships, migration and the main entry point. Browser regressions verify pinned controls while the combined page scrolls at all three viewport sizes.

## Shared behavior audit — November 25, 2026

Rechecked the production content showcase, lesson showcase, reusable lesson editor,
and DeliveryPlus lesson form. The paired `shared-behaviors.spec.ts` acceptance
suite now runs the same actions against both editors. The existing browser matrix
continues to cover desktop, tablet and phone layouts, guides, empty content,
preview, Source, themes, scrolling and component selection in both directions.

This audit corrected:

- Selecting or editing content from Source returns to Canvas without discarding a staged JSON draft.
- One canvas text click opens the matching editor; Enter/F2 on non-text components focuses properties.
- Escape/Done returns to the component outline; selecting a component or root ends inline editing.
- Page and slide rows use `collectionEditingCommand`, including duplicate, sibling movement, deletion, expansion and property focus, with collection limits preserved.
- Add-dialog dismissal, insertion, movement, duplication and deletion return focus to a surviving component or collection row.
- Repeated canvas selection reveals collapsed outline ancestors in both hosts, including standalone lesson integrations without the showcase scroller.
- Subtree duplication uses `duplicateBlockFamily` and preserves valid interleaved source documents.
- Preview blocks history mutations and source/settings edits while retaining learner interactions.
- Lesson callbacks preserve component/field history grouping through DeliveryPlus, so rapid edits to different components remain separate undo steps.

Intentional differences remain the page/slide document structure, lesson-specific
metadata and workflows, Markdown for legacy lesson blocks versus sanitized inline
HTML for shared Bootstrap text, and staged content JSON versus lesson draft JSON.
These adapters keep the shared selection, keyboard, focus and preview contract.

## Shared layout ownership

`EditorCollectionAdd`, `EditorViewportSelect`, `EditorContainerFields`, `EditorCanvasToolbar`,
`EditorCollectionRow`, `ContentOutline`, `EditorTabs` and `EditorPanel` own common
controls in both hosts. The shared `editor-canvas-scroll` class owns canvas height,
overflow and scrollbar space. Outline typography explicitly overrides host button
resets; breadcrumb ancestors use the same compact labels without document indexes.
Root fields share background order, padding choices and fixed-width wording.
Lesson breakpoint-specific container widths remain a document capability.

The responsive browser comparison checks actual path, outline/selector, root-field,
viewport and scroll-surface computed styles in addition to panel and tab chrome.
Tree indentation is document-dependent; shared row typography and other padding
must match. Paired root-field tests exercise editing, undo and the borderless path.
The panel Add action also shares its icon, primary color, padding and button semantics.
Both versioned archives must be installed into DeliveryPlus after a shared change;
showcase source equality alone does not establish packed-consumer equality.

Lesson settings, publication actions, simulator controls, issues and timing remain
lesson features. Content import/export and explicit Save draft/Cancel checkpoints remain showcase document actions.
These do not replace or restyle shared editing controls.

Tabs and accordions retain their normal disclosure behavior in edit mode. The shared
interaction session reveals the containing tab or accordion item when an authored
descendant is selected from the outline, without changing saved defaults or history.
Disabled tabs remain unavailable to learner clicks but reachable through authoring
selection. Carousel authoring retains its existing all-items arrangement. Native
disclosure controls receive pointer and keyboard input through both canvases. The shared
stylesheet restores that input inside Puck; dropdown events bypass drag-selection
handlers, and selection reveal runs once per changed selection. Native expanded
state controls menus rather than selection-only CSS.

Outline rows keep their branch toggle, icon, truncated component name and actions
on one line. The label can shrink to the remaining width; controls do not wrap or
shrink. `ContentOutline` retains descriptive tooltips and accessible names.
Paired browser cases use deeply nested table cells to verify actual clipping,
control alignment and enabled actions in both hosts.

Responsive Stack, container, visibility, custom spacing and native paragraph/list/alert rules live in `src/content-layout.css`, imported by the shared editor stylesheet. Both canvases own the same named container query boundary. Hidden content is ghosted only while editing; Preview uses authored visibility. Paired tests exercise all six Bootstrap widths, spacing and visibility, native navbar disclosure, fixed-width centering and selection guides.

Both hosts use `EditorPreviewToggle` and retain one canvas width across editing and Preview. `EditorStatusBar` renders page-level breadcrumbs and help in both modes, with read-only path controls in Preview. Marked disclosure and inline-editor events are identified through `isCanvasInteractionTarget` in both hosts.

Outline focus, reorder-handle focus, panel radii and tree scrolling are owned by the shared stylesheet. Lesson skins must not redeclare them. Native grid/navbar canvas overrides require authored `data-block-id` markers, so embedded host widgets retain their own responsive styling. Paired keyboard-focus and unowned-widget checks enforce these boundaries.

Authored gallery classes and inline break detection also live in the shared package. Empty text keeps its insertion hint; explicit inline `<br>` spacers remain authored content. Gallery presentation rules apply equally when the same reference document is opened in a lesson.

Rich-text editor roots and their body-mounted menus share Bootstrap palette tokens. The raw JSON surface also uses the current Bootstrap palette. The engine selection bridge preserves the authored text selection while an inline toolbar or portalled menu owns focus; native Puck container clicks must not close those controls. Outline container typography is shared even when a host uses list-group classes.

Named Bootswatch palettes use their default Bootstrap mode, including visually dark themes. `applyEditorThemePalette` sets that mode in both hosts; separate visual-scheme metadata shades editor chrome and custom rich-text/JSON controls without changing authored Bootstrap components. Authored canvas content inherits Bootstrap typography rather than the drag engine font. Native reference tests compare raw theme tokens and navbar variants independently of either editor.

Site and canvas palettes are independent. `useSiteThemeStyles` scopes native site rules up to (and excluding) themed canvases and their MDX portals; `CanvasThemeProvider` owns the separate canvas palette selected through Settings. Generated canvas scopes retain the locked Bootstrap/Bootswatch rules and default palette. Inline editor portals carry their canvas palette, while Source and inspector controls keep the site palette. Content exposes site appearance through Layout Theme/Variant submenus; lesson customer settings is a Layout action. Administration pins its site palette to Sandstone without replacing the saved customer appearance preference.


## React Bootstrap catalog coverage

Both editors share the documented component families: Accordion, Alerts, Badges,
Breadcrumbs, Buttons and Button groups, Cards, Carousels, Close Button, Dropdowns,
Figures, Images, List groups, Modals, Navbars, Navs and tabs, Offcanvas, Overlays,
Pagination, Placeholders, Progress bars, Spinners, Tables, Tabs and Toasts.
Overlay behavior is authored through Tooltip and Popover rather than serializing
DOM references or callback functions. Images and Ratio starter content are portable;
lesson hosts may additionally provide their asset-library picker.

## Current verification — November 28, 2026

The complete local browser suite passed **630/630 tests in one clean run** (44.0
minutes), followed by successful execution-report verification of all **240**
editor/theme/mode/width contrast cases. This includes hover, keyboard focus,
selected and disabled states, overlays during scroll/resize, edit guides and
Preview, page-level status bars, and both editors' shared controls. The corrected
dropdown-selection test respects menus revealed by selection; the content root
property test opens Settings. Neither fix relaxes an assertion or changes runtime
behavior. See the [checkpoint summary](../../../docs/development/content-lesson-editor-summary-2026-11-28.md)
for local runtime and hosted CI scope.
