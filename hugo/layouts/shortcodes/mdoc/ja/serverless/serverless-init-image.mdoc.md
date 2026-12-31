<!--
Shared serverless-init image reference (registries + tag conventions).
No content_filters required.
-->

Datadog は、`serverless-init` コンテナイメージの新しいリリースを Azure Container Registry (ACR) に公開しています。Azure ワークロードには ACR を使用します。Docker Hub はフォールバックとして利用できます: 

| レジストリ | イメージ |
| ---- | ---- |
| Azure Container Registry (推奨) | `datadoghq.azurecr.io/serverless-init` |
| Docker Hub (フォールバック) | `datadog/serverless-init` |

イメージはセマンティックバージョニングに基づいてタグ付けされ、新しいバージョンごとに次の 3 つのタグが付与されます。

- `1`、`1-alpine`: これらを使用して、破壊的変更なしで最新のマイナーリリースを追跡します。
- `1.x.x`、`1.x.x-alpine`: これらを使用して、ライブラリの特定のバージョンに固定します。
- `latest`、`latest-alpine`: これらを使用して、破壊的変更が含まれる可能性のある最新のバージョンリリースを追跡します。
