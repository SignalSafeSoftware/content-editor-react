# Sonar source ownership

All authored implementation, build scripts, showcase adapters and generated contract source remain in scope. Unit and browser specifications are classified as tests. No generated-code or rule-level suppression is introduced.

Two retained third-party inputs are excluded from first-party source analysis:

- `showcase/reference/sandstone.html` is the MIT Bootswatch source snapshot used by `convert.mjs`. The converter records SHA-256 `6b0a53e395d947d8e11e10680d7b8dd59c7f0bd36ab3916c18db84ad753e092d`; `npm run reference:check` verifies its 927-component conversion. The HTML, scripts and upstream event handlers are never executed in the editor. The authored converter and its output remain included.
- `assets/public/jsoneditor/` contains the unmodified `jsoneditor@9.10.0` distribution. Its license and npm integrity are recorded in that directory. The two U+202B characters reported by S6389 are quoted Ace RTL data: a comparison and the `RLE` marker assignment. Preserve the pinned artifact and integrity; dependency provenance and consumer behavior remain release checks.

The S6819 suggestions for `role="presentation"` on the two inline-editor propagation wrappers are inapplicable: these containers are not images or controls. Keyboard editing remains on the accessible MDX editor and its Done button. An independent read-only review confirmed the distinction. Retain these valid structural roles rather than replacing them with images or changing keyboard propagation to satisfy a diagnostic. Any server-side disposition must record this reviewed rationale.


The S6819 finding on `EditorTabs.tsx` is also inapplicable. The nonfocusable `div` is a layout wrapper for a `button[role=tab]` and its separate close button, not image content. `role="presentation"` leaves these focusable child controls exposed with their own roles and names. Replacing the wrapper with `img` would remove its valid child structure. [WAI-ARIA's presentation role](https://www.w3.org/TR/wai-aria-1.2/#presentation) explicitly removes the container semantics while preserving independently semantic descendants. Keep roving tab focus, panel relationships and the close action intact. This is an individual rationale for independent review, not an automatic server disposition.
