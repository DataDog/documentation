---
description: Datadog이 컨테이너 이미지 취약점을 이미지를 빌드한 리포지토리 및 Dockerfile로 추적할 수 있도록 Dockerfile에
  이미지 소스 레이블을 추가하세요.
further_reading:
- link: /security/cloud_security_management/vulnerabilities
  tag: 설명서
  text: Cloud Security Vulnerabilities
- link: /security/cloud_security_management/setup/ci_cd
  tag: 설명서
  text: CI/CD에서 컨테이너 이미지 스캐닝
- link: /integrations/guide/source-code-integration
  tag: 설명서
  text: Datadog Source Code Integration
- link: /integrations/github/
  tag: 설명서
  text: GitHub 통합
title: Container Images를 Dockerfile에 연결
---
## 개요 {#overview}

Datadog이 실행 중인 컨테이너 이미지에서 취약점을 감지하면, 해당 취약점을 이미지를 빌드한 리포지토리 및 Dockerfile로 추적할 수 있습니다. 이 연결을 만들기 위해 Datadog은 이미지 메타데이터에서 이미지 소스 레이블을 읽습니다.

이미지 소스 레이블이 있으면 Datadog은 다음 작업을 수행할 수 있습니다.
- Container Image Vulnerabilities 패널에서 Dockerfile 미리 보기 표시
- 소스 기반 수정 활성화(문제를 발생시킨 파일에서 직접 문제 해결 가능)

## 이미지 소스 레이블 {#image-source-labels}

Datadog은 다음 레이블을 사용합니다.

| 레이블 | 값 | 예시 |
|-------|-------|---------|
| `org.opencontainers.image.source` | 리포지토리 URL | `https://github.com/org/repo` |
| `com.datadoghq.image.source_path` | 리포지토리 루트를 기준으로 한 Dockerfile 경로 | `docker/api/Dockerfile` |

`org.opencontainers.image.source`은 표준 [OCI 이미지 주석][3]입니다. `com.datadoghq.image.source_path`은 OCI 사양에서 이미지를 빌드한 Dockerfile에 대한 필드를 정의하지 않기 때문에 Datadog 전용입니다.

Datadog은 다음 선택적 레이블도 지원합니다.

- `org.opencontainers.image.revision` (선택 사항): 이미지를 빌드하는 데 사용된 커밋 SHA. 이 설정은 Dockerfile 링크를 이미지를 빌드한 커밋에 고정합니다. 이 설정이 없으면 Datadog은 리포지토리의 기본 브랜치에 있는 Dockerfile로 연결합니다.
- `org.opencontainers.image.base.name` (선택 사항): 기본 이미지 이름(예시: `ubuntu:22.04`). Datadog은 이를 사용하여 기본 이미지 수정 제안을 개선합니다.
- `org.opencontainers.image.base.digest` (선택 사항): 기본 이미지 다이제스트.

## 레이블 지정 방법 선택 {#choose-a-labeling-method}

| 방법 | 최적 대상 |
|--------|----------|
| [Datadog 풀 요청](#add-labels-with-datadog-pull-requests) | GitHub 리포지토리. Datadog은 Dockerfile을 찾아 레이블을 추가하는 풀 요청을 엽니다. CI/CD 변경이 필요하지 않습니다. |
| [빌드 시 레이블](#add-labels-at-build-time) | 모든 Git 공급자. 커밋 리비전을 포함하여 Dockerfile 또는 빌드 명령에 레이블을 설정합니다. |

두 가지 방법을 결합할 수 있습니다. 예를 들어, Datadog 풀 요청을 병합하여 소스 레이블을 추가한 다음 CI 빌드에 `org.opencontainers.image.revision`을 추가합니다.

## Datadog 풀 요청으로 레이블 추가 {#add-labels-with-datadog-pull-requests}

Datadog은 GitHub 리포지토리에서 Dockerfile을 검색하고 이미지 소스 레이블을 추가하는 풀 요청을 열 수 있습니다. Datadog 풀 요청은 GitHub 리포지토리에서만 사용할 수 있습니다.

### 전제 조건 {#prerequisites}

- [GitHub 통합][4]이 설정되어 있고, Dockerfile이 포함된 리포지토리에 Datadog GitHub 앱이 설치되어 있습니다. GitHub 앱에는 다음 리포지토리 권한이 필요합니다.
  - **Contents**: 읽기 및 쓰기
  - **Pull requests**: 읽기 및 쓰기
- GitHub 사용자 계정이 Datadog에 연결되어 있고 리포지토리에 대한 쓰기 권한이 있습니다. Datadog이 사용자를 대신하여 풀 요청을 엽니다.

### Datadog 풀 요청 생성 {#create-datadog-pull-requests}

1. [Cloud Security Setup 페이지][5]에서 GitHub 계정을 찾아 {{< ui >}}Dockerfile scanning{{< /ui >}}을 켭니다.
1. {{< ui >}}Select Dockerfiles{{< /ui >}}을 클릭합니다. 측면 패널에는 Dockerfile이 리포지토리별로 그룹화되어 나열되며, 각각 다음 상태 중 하나로 표시됩니다.
   - {{< ui >}}Need label{{< /ui >}}: Dockerfile에 이미지 소스 레이블이 하나 또는 둘 다 누락되었거나 레이블 값이 올바르지 않습니다.
   - {{< ui >}}In progress{{< /ui >}}: Dockerfile에 대한 Datadog 풀 요청이 열려 있습니다.
   - {{< ui >}}Labeled{{< /ui >}}: 최종 빌드 스테이지에 두 이미지 소스 레이블이 모두 있습니다.

   특정 Dockerfile을 찾으려면 검색하거나 리포지토리 또는 상태별로 필터링하세요.
1. 레이블을 지정할 Dockerfile을 선택하고, 버튼을 클릭하여 풀 요청을 생성한 다음(예: {{< ui >}}Create 1 PR{{< /ui >}}), 확인합니다.
1. GitHub에서 풀 요청을 검토하고 병합합니다. Datadog은 병합 후 빌드된 이미지의 Dockerfile에 취약점을 연결합니다.

<div class="alert alert-info">Datadog은 선택한 Dockerfile을 리포지토리별로 그룹화하고 각각 최대 20개의 Dockerfile이 포함된 풀 요청을 엽니다. 20개가 넘는 Dockerfile이 선택된 리포지토리의 경우 여러 개의 풀 요청이 생성됩니다. 한 번에 최대 100개의 Dockerfile을 선택할 수 있습니다.</div>

## 빌드 시점에 레이블 추가 {#add-labels-at-build-time}

모든 Git 공급자를 사용하여 직접 레이블을 설정할 수 있습니다.

### Dockerfile에 레이블 설정 {#set-labels-in-the-dockerfile}

최종 빌드 스테이지에 `LABEL` 지침을 추가합니다.

```dockerfile
FROM gcr.io/distroless/base-debian12
LABEL org.opencontainers.image.source="https://github.com/org/repo"
LABEL com.datadoghq.image.source_path="docker/api/Dockerfile"
```

### docker build로 레이블 설정 {#set-labels-with-docker-build}

`docker build --label`로 레이블 전달:

```bash
docker build \
  --file docker/api/Dockerfile \
  --label org.opencontainers.image.source="https://github.com/org/repo" \
  --label org.opencontainers.image.revision="$(git rev-parse HEAD)" \
  --label com.datadoghq.image.source_path="docker/api/Dockerfile" \
  -t myapp:latest .
```

Datadog Security CLI는 `--dockerfile` 플래그를 사용하여 스캔 시점에 이 메타데이터를 추가할 수도 있습니다. [Dockerfile을 취약점에 연결][6]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[3]: https://specs.opencontainers.org/image-spec/annotations/
[4]: /ko/integrations/github/
[5]: https://app.datadoghq.com/security/configuration/csm/setup
[6]: /ko/security/cloud_security_management/setup/ci_cd/#link-dockerfile-to-vulnerabilities