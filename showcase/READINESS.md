# Content editor demo readiness — November 28, 2026

The owning GitHub repository is SignalSafeSoftware/content-editor-react. Its static
Pages demo uses the complete licensed ten-section Sandstone snapshot: the current
reproducible converter produces 927 editable elements. There is no examples sidebar
or page list row; Elements contains page children and Settings owns page/canvas fields.

Both editors use ten themes with independent site/canvas light/dark variants, six
Bootstrap canvas widths, shared editing controls, keyboard focus, overlays and
internal scrolling. Content Save draft/Cancel checkpoints remain separate from
local automatic recovery. The demo has no backend, credentials or customer data.

Fresh standalone checks passed strict types, lint, 661 tests across 73 files,
coverage gates, portable build, showcase types/build/asset checks and reference
reproducibility. Pack inspection verifies the MIT license and maintained docs.
The earlier DeliveryPlus run passed 630 browser tests, including 240 contrast cases;
that is separate from the current Pages deployment evidence.

See [current state](../docs/current-state-summary.md) for actual deployment status
and [release guidance](../RELEASING.md) for the Actions Pages setup. Main pushes and
manual main runs deploy; pull requests build without publishing. Npm releases are
separate and existing registry versions are not overwritten by demo changes.
