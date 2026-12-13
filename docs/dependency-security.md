# Dependency security review — 2026-12-03

## Review update — 2026-12-13

The runtime dependency is now MDXEditor 4.6.3. Its [maintainer security fix](https://github.com/mdx-editor/editor/commit/6bc4b43caa2a8afd5fb39f5281999323e634ab8b), shipped in [4.6.3](https://github.com/mdx-editor/editor/releases/tag/v4.6.3), sanitizes HTML in the live editor view and makes unsafe elements inert by default. This package keeps that default; it does not opt into `allowedUnsafeHtmlTags`. Exported markdown remains authored data, so the existing display sanitizers and inline HTML boundary remain necessary. No package API or generated contract changes are required.

A fresh full locked-graph npm audit on December 13 reports zero advisories. That result does not close the distinct Sonar advisory inventory. Registry metadata still lists diff 9.0.0, flat 6.0.1, picomatch 4.0.7 and uri-js 4.4.1 as latest; none provides a released fix for the advisory contexts below. Updating MDXEditor retains its diff comparison path, which is qualified by the production module-graph regression.

## Review update — 2026-12-12

The locked development DOM implementation is now jsdom 31.2.0, which selects
undici 8.14.1 through its supported dependency range. Sonar identifies 8.14.1 as
the complete fix for the thirteen advisories reported against undici 8.13.1.
This is a parent-package update; it does not force an incompatible transitive
major version.

The separate npm audit result and Sonar advisory inventory must both be checked.
A zero npm audit count does not close a Sonar finding. Some Sonar records are
unreviewed advisories without a machine-readable affected-version range in the
GitHub advisory database. Keep the actual affected API and installed dependency
path in each review decision rather than treating every installed version as
either exploitable or patched.

## diff: CVE-2026-147505

MDXEditor retains diff 5.2.2 through unidiff and uvu. The current upstream advisory
also affects the latest diff 9.0.0 release and offers no fixed version. A forced
major override is not a remediation.

The affected API is `applyPatches`. unidiff's implementation calls `diffLines`,
and the browser-reachable uvu diagnostics use comparison APIs. Neither calls the
affected patch-application API. `DependencyBoundaries.test.mjs` builds the actual
showcase browser entry and checks Rollup's rendered/removed exports: the diff
comparison module is present, `applyPatches` is explicitly removed, and unidiff is
absent. This test fails if a future import makes patch application reachable.

The same production graph excludes the Puck command-line application, picomatch,
uri-js and undici. Their installed development/CLI paths do not become browser
APIs merely because a scanner inventories them as transitive dependencies.
Build/test tooling still requires its own advisory review. In particular,
repository-owned glob/configuration inputs must not be replaced with untrusted
application input. This evidence supports a context-specific review; it does not
claim an upstream patch or automatically change a scanner risk status.

## flat: CVE-2026-119051

Puck 0.24.2 depends on flat 5.0.2. The upstream advisory covers flat through 6.0.1 and currently lists no fixed version:
https://security.snyk.io/vuln/SNYK-JS-FLAT-22148819
https://github.com/hughsk/flat/issues/195

The reported attack supplies a flattened numeric path such as `a.4294967294` to `unflatten()`, then iterates or serializes the resulting oversized sparse array. Do not treat a dependency override to flat 6.0.1 as a fix.

This editor validates every document before mounting Puck (`ContentEditor`) and every controlled document update before choosing an engine action (`contentEditorUpdate`). `assertContentEditorInput` rejects dotted property paths, numeric nested object keys, sparse arrays, and array named properties before Puck walks or expands them. Numeric component-root field names remain supported because they are object properties, not nested array paths. Slot documents are validated recursively using the component field configuration.

Regression coverage in `ContentEditorInput.test.ts` exercises the advisory's maximal numeric key, equivalent numeric notation, and maximal sparse-array length without iterating the array. Existing tests preserve valid dense arrays, literal values, slots, and opaque zone identifiers.

This is an application-boundary mitigation, not an upstream dependency patch. The dependency remains in the inventory until Puck can select a compatible fixed release. Any scanner disposition needs independent review of the validation boundary and its regression tests; an application-specific Safe decision does not make the upstream release patched.

## picomatch: active CVE-2026-138148

This active [glob-filter bypass advisory](https://github.com/advisories/GHSA-xf29-59h2-f9gj)
is separate from the withdrawn advisory below. The lock selects picomatch 4.0.7
through Vite/Vitest and through Puck 0.24.2 → its CLI → tinyglobby/fdir. No fixed
release is identified. The production module-graph regression above verifies
that neither the CLI nor picomatch enters the browser bundle.

The authored browser theme loader uses the static Vite glob
`./public/*.min.css`. A requested theme indexes the resulting loader table;
it cannot supply a new glob. Build/test discovery uses checked-in configuration
and repository paths, not imported editor documents. Those globs do not form a
security allowlist for serving user files. Running arbitrary untrusted build
configuration would cross the trusted-code boundary and is outside this
mitigation. Re-review if a host begins accepting user-controlled glob patterns
or uses glob matching as an authorization control.

## uri-js: CVE-2026-103387, CVE-2026-93690, CVE-2026-93751

The locked path is ESLint 9.39.5 → Ajv 6.15.0 → uri-js 4.4.1, a development-only
dependency. The advisories describe an exception in the
[mailto handler](https://github.com/advisories/GHSA-cw9r-3wqp-32hm),
[dot-segment processing denial of service](https://github.com/advisories/GHSA-ffpj-9hx9-929p),
and [invalid UTF-8 decoding](https://github.com/advisories/GHSA-7g43-p94j-qr58).
No fixed uri-js release is identified.

Ajv's `lib/compile/resolve.js` calls URI parsing/resolution while compiling
schema identifiers and references. Here those schemas belong to the locked
ESLint toolchain and plugins; lint configuration is checked-in executable code.
Imported page JSON is validated by the package's generated Zod validators and
does not become an Ajv schema or URI reference. The Rollup module-graph test verifies the npm uri-js path is absent from generated application chunks. The separately loaded, unchanged `assets/public/jsoneditor/jsoneditor.min.js` asset also embeds URI.js 4.4.1; that vendor bundle is outside Rollup's module inventory. `JsonTextEditor` does not pass `schema` or `schemaRefs`, exposes neither in its constructor options, and passes imported document text only through `setText`. The same no-untrusted-schema boundary therefore needs to be included in the version-specific review of this additional browser path. This is a trusted-schema/no-schema context, not a general claim that uri-js can safely parse attacker-controlled URIs.
Re-review if application data is ever compiled as a schema or these APIs become
part of runtime URL processing.

## picomatch: CVE-2026-112366

The advisory was withdrawn as not a security issue. The latest compatible dependency can still appear in external inventories with stale advisory status. Do not claim that an upgrade patched this withdrawn advisory:
https://github.com/advisories/GHSA-fc5q-39xc-vjpf


## minimatch: CVE-2026-118764 and CVE-2026-141514

The final lock contains development-only minimatch 3.1.5 through ESLint and minimatch 11.0.10 through `@typescript-eslint/typescript-estree`. [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) identifies the glob-parts amplification affected range as `>=7.0.0 <11.0.1`; 3.1.5 is outside that range and does not implement `firstPhasePreProcess` or `secondPhasePreProcess`, the two affected methods. The existing version-specific Safe disposition remains applicable without a major override.

[GHSA-3924-r96c-gp9w](https://github.com/advisories/GHSA-3924-r96c-gp9w) affects `>=11.0.6 <=11.0.9` and lists 11.0.10 as fixed. The installed 11.0.10 version matches that fix; 3.1.5 is also outside this advisory's range. These packages consume repository-owned lint/type configuration, not editor documents. No Sonar risk status is changed by this documentation.
