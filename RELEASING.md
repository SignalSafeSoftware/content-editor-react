# Releases and demo publication

## Verify locally

Use Node 24 and the locked npm 11.21.2 toolchain. From this repository:

```sh
npm ci --ignore-scripts --engine-strict
npm run typecheck
npm run lint
npm run test:coverage
npm run build
npm run showcase:build
npm run showcase:check
node node_modules/@playwright/test/cli.js install chromium
npm run showcase:test
npm pack --ignore-scripts --dry-run
```

Inspect the pack for ESM, declarations, CSS, README, MIT LICENSE, changelog and
maintained docs. Keep strict coverage and source-fingerprint checks. Test packed
consumers as well as source when changing runtime exports. Do not modify generated
contracts by hand or publish an existing version again.

## Publish the demo

Repository Settings → Pages must use GitHub Actions. The Pages workflow builds and
checks the complete static demo on pull requests and pushes to main. Deployment
runs only on a main push or a manually dispatched main workflow, using the
`github-pages` environment, Pages write and OIDC permissions. No npm token, API
credentials, backend or customer data is required. Project-relative asset URLs and
bundled theme/JSONEditor licenses must pass the build checker before deployment.
Confirm the Actions deployment and visit the returned Pages URL; a README link
alone does not establish publication. Keep repository visibility unchanged.

## npm release

A demo deployment is separate from registry publication. Bump the package version
only for an authorized release, update the lockfile and dependent editor pin when
needed, run the checks above and the host adoption gates, then use the repository's
reviewed release procedure. Never put local file dependencies or private credentials
in a published manifest. Release tags and npm publication require their own scope.

## Current gallery correction

The 2026-12-01 correction targets 0.1.11 and follows the already authorized npm and GitHub Pages release. Publish the corrected gallery and owning package, then adopt the published dependency in the slide and learning galleries. Application-host deployment remains excluded.

## Historical 2026-11-29 release without deployment

The current package release is authorized; publication remains conditional on its existing verify/release workflow and registry prerequisites. Main merge commit subjects include `[skip deploy]`. The Pages deploy job alone honors this marker; gallery builds, tests and artifact upload still run. Tag workflows publish the verified npm archive and do not trigger Pages. Normal future main pushes and explicit manual Pages runs retain their existing deployment policy. This release does not authorize a Pages or application deployment.
