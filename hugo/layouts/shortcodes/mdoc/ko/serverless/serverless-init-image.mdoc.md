<!--
Shared serverless-init image reference (registries + tag conventions).
No content_filters required.
-->

Datadog은 `serverless-init` 컨테이너 이미지의 새 릴리스를 Azure Container Registry(ACR)에 게시합니다. Azure 워크로드에는 ACR을 사용하세요. Docker Hub를 대체 수단으로 사용할 수 있습니다.

| 레지스트리 | 이미지 |
| ---- | ---- |
| Azure Container Registry(권장) | `datadoghq.azurecr.io/serverless-init` |
| Docker Hub(대체 수단) | `datadog/serverless-init` |

이미지는 시맨틱 버저닝을 기반으로 태그가 지정되며, 각 새 버전에는 세 가지 관련 태그가 부여됩니다.

- `1`, `1-alpine`: 호환성을 깨는 변경 사항 없이 최신 마이너 릴리스를 추적하려면 이 태그를 사용하세요.
- `1.x.x`, `1.x.x-alpine`: 라이브러리의 정확한 버전에 고정하려면 이 태그를 사용하세요.
- `latest`, `latest-alpine`: 호환성을 깨는 변경 사항이 포함될 수 있는 최신 버전 릴리스를 따라가려면 이 태그를 사용하세요.
