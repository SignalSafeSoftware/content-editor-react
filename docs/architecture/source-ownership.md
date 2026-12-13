# Source ownership

| Owner | Responsibility |
| --- | --- |
| `document` | Portable model, tree traversal, mutation commands, import/migration and validation |
| `blocks/bootstrap` | Canonical inventory, defaults, property definitions, static and interactive block rendering |
| `editor` | Canvas/controller, chrome, collection, inspector, outline, palette, source and workspace |
| `rich-text` | Markdown and inline text integration |
| `runtime` | Portable action execution and interaction state |
| `appearance` | Themes, site/canvas boundaries and control contrast |
| `internal` | Package-private shared mechanics |
| `contracts` | Generated authority; never hand-edit to reorganize code |

The public `bootstrapRegistry` owns the inventory and definition API; private definition modules supply typed default factories and property metadata. The canvas registration derives its exact keys from that inventory and excludes the three host structural renderers. Definitions have no runtime React/editor dependency. Image defaults live in a pure definition module and the existing ContentImage export remains declared by ContentImage.

Static render families, interactive compound/action/hint/overlay/practice/media owners and inspector input/options/action owners contain implementation, rather than forwarding files. The workspace remains a composition owner; its palette owns modal rendering/focus lifecycle and the controller retains canvas commands and focus. An optional typed `onActiveTabChange` notification reports the resolved Canvas/Settings/Source tab after commit. Callback identity changes do not themselves publish another notification; the API does not control selection.

Existing public module specifiers map explicitly in `package.json` to both JavaScript and declaration targets. Private source modules are not automatically exported. Do not introduce source forwarding barrels when reorganizing an owner. Validate installed archive consumption separately from source-aliased unit tests.

The showcase host lives under `showcase/src`; browser cases, helpers and typed fixtures live under `tests/browser`, `tests/support` and `tests/fixtures`. Unit suites follow source ownership and integration suites retain meaningful workspace/host flows. Build and browser qualification entry scripts remain named in package scripts and workflow producers; their stable check names are part of branch protection.
