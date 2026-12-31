<!--
Shared serverless-init image reference (registries + tag conventions).
No content_filters required.
-->

Datadog publishes new releases of the `serverless-init` container image to the Azure Container Registry (ACR). Use ACR for Azure workloads. Docker Hub is available as a fallback:

| Registry | Image |
| ---- | ---- |
| Azure Container Registry (recommended) | `datadoghq.azurecr.io/serverless-init` |
| Docker Hub (fallback) | `datadog/serverless-init` |

Images are tagged based on semantic versioning, with each new version receiving three relevant tags:

- `1`, `1-alpine`: use these to track the latest minor releases, without breaking changes
- `1.x.x`, `1.x.x-alpine`: use these to pin to a precise version of the library
- `latest`, `latest-alpine`: use these to follow the latest version release, which may include breaking changes
