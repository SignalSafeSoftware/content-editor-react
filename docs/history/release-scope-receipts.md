# Historical release scope receipts

These statements describe their dates and do not authorize a new publication.

## Current gallery correction

The 2026-12-01 correction targets 0.1.11 and follows the already authorized npm and GitHub Pages release. Publish the corrected gallery and owning package, then adopt the published dependency in the slide and learning galleries. Application-host deployment remains excluded.

## Historical 2026-11-29 release without deployment

The current package release is authorized; publication remains conditional on its existing verify/release workflow and registry prerequisites. Main merge commit subjects include `[skip deploy]`. The Pages deploy job alone honors this marker; gallery builds, tests and artifact upload still run. Tag workflows publish the verified npm archive and do not trigger Pages. Normal future main pushes and explicit manual Pages runs retain their existing deployment policy. This release does not authorize a Pages or application deployment.
