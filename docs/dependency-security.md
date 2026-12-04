# Dependency security review — 2026-12-03

## flat: CVE-2026-119051

Puck 0.24.2 depends on flat 5.0.2. The upstream advisory covers flat through 6.0.1 and currently lists no fixed version:
https://security.snyk.io/vuln/SNYK-JS-FLAT-22148819
https://github.com/hughsk/flat/issues/195

The reported attack supplies a flattened numeric path such as `a.4294967294` to `unflatten()`, then iterates or serializes the resulting oversized sparse array. Do not treat a dependency override to flat 6.0.1 as a fix.

This editor validates every document before mounting Puck (`ContentEditor`) and every controlled document update before choosing an engine action (`contentEditorUpdate`). `assertContentEditorInput` rejects dotted property paths, numeric nested object keys, sparse arrays, and array named properties before Puck walks or expands them. Numeric component-root field names remain supported because they are object properties, not nested array paths. Slot documents are validated recursively using the component field configuration.

Regression coverage in `ContentEditorInput.test.ts` exercises the advisory's maximal numeric key, equivalent numeric notation, and maximal sparse-array length without iterating the array. Existing tests preserve valid dense arrays, literal values, slots, and opaque zone identifiers.

This is an application-boundary mitigation, not an upstream dependency patch. The dependency scanner may continue to report flat until a fixed upstream release is available. Retain the finding and upgrade Puck/flat when a compatible fix is published.

## picomatch: CVE-2026-112366

The advisory was withdrawn as not a security issue. The latest compatible dependency can still appear in external inventories with stale advisory status. Do not claim that an upgrade patched this withdrawn advisory:
https://github.com/advisories/GHSA-fc5q-39xc-vjpf
