---
code_lang: opentelemetry
code_lang_weight: 65
description: Git 정보를 OpenTelemetry 리소스 속성으로 설정하여 OpenTelemetry SDK로 계측된 서비스를 소스 코드에
  연결하세요.
further_reading:
- link: /opentelemetry/
  tag: 설명서
  text: Datadog의 OpenTelemetry 소개
- link: https://opentelemetry.io/docs/languages/sdk-configuration/declarative-configuration/
  tag: 외부 사이트
  text: OpenTelemetry 선언적 구성
title: OpenTelemetry SDK를 통한 Git 정보 포함
type: multi-code-lang
---
## 개요 {#overview}

OpenTelemetry SDK 또는 이를 기반으로 구축된 배포판으로 서비스를 계측하는 경우, Git 정보를 OpenTelemetry 리소스 속성으로 설정하세요.

| 리소스 속성         | 값                                                               |
|----------------------------|---------------------------------------------------------------------|
| `vcs.repository.url.full`  | 리포지토리 URL(예시: `git-provider.example/me/my-repo`). |
| `vcs.ref.head.revision`    | 애플리케이션 빌드에 사용된 커밋 SHA.                      |

OpenTelemetry API와 함께 Datadog SDK를 사용하는 경우에도 대신 [언어별 지침][1]을 따르세요.

## 전제 조건 {#prerequisites}

- 서비스가 OpenTelemetry SDK로 계측되어 있습니다. [애플리케이션 계측][5]을 참조하세요.
- OpenTelemetry 데이터가 Datadog에 도달합니다. [OpenTelemetry 데이터를 Datadog으로 전송하기][2]를 참조하세요.

## 리소스 속성 설정 {#set-the-resource-attributes}

빌드 시 `git rev-parse HEAD` 명령을 실행하여 커밋 SHA를 가져온 다음 이미지에 포함하세요. SDK 구성 방식과 일치하는 옵션을 선택하세요.

| 설정 | 옵션 |
|---|---|
| OpenTelemetry 구성 파일로 SDK를 구성하는 경우 | [구성 파일에 Git 정보 추가](#add-the-git-information-to-your-configuration-file-recommended) (권장) |
| 환경 변수로 SDK를 구성하는 경우 | [환경 변수 사용](#use-environment-variables) |

### 구성 파일에 Git 정보 추가(권장) {#add-the-git-information-to-your-configuration-file-recommended}

OpenTelemetry [선언적 구성][6] 파일로 SDK를 구성하는 경우 이 옵션을 사용하세요.

1. 구성 파일의 `resource.attributes` 섹션에 다음 항목을 추가하세요.

   ```yaml
   resource:
     attributes:
       - name: vcs.repository.url.full
         value: ${VCS_REPOSITORY_URL_FULL}
       - name: vcs.ref.head.revision
         value: ${VCS_REF_HEAD_REVISION}
   ```

1. 애플리케이션의 Dockerfile에 다음 줄을 추가하세요.

   ```dockerfile
   ARG VCS_REPOSITORY_URL_FULL
   ARG VCS_REF_HEAD_REVISION
   ENV VCS_REPOSITORY_URL_FULL=${VCS_REPOSITORY_URL_FULL} \
       VCS_REF_HEAD_REVISION=${VCS_REF_HEAD_REVISION}
   ```

1. Docker 빌드 명령에 다음 인수를 추가하세요.

   ```shell
   docker build . \
     -t my-application \
     --build-arg VCS_REPOSITORY_URL_FULL=<git-provider.example/me/my-repo> \
     --build-arg VCS_REF_HEAD_REVISION=$(git rev-parse HEAD)
   ```

### 환경 변수 사용 {#use-environment-variables}

환경 변수로 SDK를 구성하는 경우 다음 옵션 중 하나를 사용하세요. 대신 구성 파일을 사용하려면 [구성 파일로 마이그레이션](#migrate-to-a-configuration-file)을 참조하세요.

두 옵션 모두 SDK가 `OTEL_RESOURCE_ATTRIBUTES` 환경 변수를 읽어야 합니다. 자동 계측 및 기본 SDK 설정은 이를 읽습니다. SDK 리소스를 수동으로 구성하는 경우 환경 리소스 감지기를 포함하세요.

{{% collapse-content title="시작 시 리소스 속성 추가" level="h4" %}}
빌드 시점에 이미지에 Git 정보를 포함하려면 이 옵션을 사용하세요.

런타임에 `OTEL_RESOURCE_ATTRIBUTES` 값을 설정하면(예: 포드 사양 또는 [OpenTelemetry Operator][3]를 통해) 이미지에 설정된 `OTEL_RESOURCE_ATTRIBUTES` 값을 대체합니다. 다음 시작 스크립트는 빌드 시점에 정의된 Git 정보와 런타임에 제공된 `OTEL_RESOURCE_ATTRIBUTES` 값을 병합합니다.

이 옵션을 사용하려면 이미지에 셸이 있어야 합니다. distroless 또는 `scratch` 이미지와 같이 셸이 없는 이미지는 스크립트를 실행할 수 없습니다. 이러한 이미지와 함께 OpenTelemetry Operator를 사용하는 경우 대신 주석을 사용하세요.

1. 다음 스크립트를 Dockerfile 옆에 `otel-env.sh` 파일로 저장하세요.

   ```sh
   #!/bin/sh
   # Add Git information to OTEL_RESOURCE_ATTRIBUTES, then start the application.
   # Attributes already set in OTEL_RESOURCE_ATTRIBUTES are kept.
   set -e
   add() {
     [ -n "$2" ] || return 0
     case ",${OTEL_RESOURCE_ATTRIBUTES}," in *",$1="*) return 0 ;; esac
     # Percent-encode "%", "," and "=" as the OpenTelemetry specification requires.
     v=$(printf '%s' "$2" | sed -e 's/%/%25/g' -e 's/,/%2C/g' -e 's/=/%3D/g')
     OTEL_RESOURCE_ATTRIBUTES="${OTEL_RESOURCE_ATTRIBUTES:+$OTEL_RESOURCE_ATTRIBUTES,}$1=$v"
   }
   add vcs.repository.url.full "$VCS_REPOSITORY_URL_FULL"
   add vcs.ref.head.revision "$VCS_REF_HEAD_REVISION"
   export OTEL_RESOURCE_ATTRIBUTES
   exec "$@"
   ```

1. 애플리케이션의 Dockerfile에 다음 줄을 추가하세요. 기존 진입점 맨 앞에 `/otel-env.sh` 항목을 추가하세요.

   ```dockerfile
   ARG VCS_REPOSITORY_URL_FULL
   ARG VCS_REF_HEAD_REVISION
   ENV VCS_REPOSITORY_URL_FULL=${VCS_REPOSITORY_URL_FULL} \
       VCS_REF_HEAD_REVISION=${VCS_REF_HEAD_REVISION}
   COPY --chmod=755 otel-env.sh /otel-env.sh
   ENTRYPOINT ["/otel-env.sh", "<your application entrypoint>"]
   ```

1. Docker 빌드 명령에 다음 인수를 추가하세요.

   ```shell
   docker build . \
     -t my-application \
     --build-arg VCS_REPOSITORY_URL_FULL=<git-provider.example/me/my-repo> \
     --build-arg VCS_REF_HEAD_REVISION=$(git rev-parse HEAD)
   ```

**참고**: Kubernetes 포드 사양에서 `command` 값을 설정하면 이미지의 `ENTRYPOINT` 값을 대체합니다. 그 경우에는 `/otel-env.sh` 항목을 `command`의 첫 번째 요소로 추가하세요.
{{% /collapse-content %}}

{{% collapse-content title="OpenTelemetry Kubernetes 포드 주석으로 리소스 속성 설정" level="h4" %}}
[OpenTelemetry Operator][3]로 Kubernetes 워크로드를 계측하거나 OpenTelemetry Collector의 [K8s 속성 프로세서][9]를 `otel_annotations: true` 설정으로 사용하고, 배포 도구가 배포 시점에 커밋 SHA를 제공할 수 있는 경우 이 옵션을 사용하세요.

포드 템플릿에 다음 [주석][4]을 추가하세요.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-application
spec:
  template:
    metadata:
      annotations:
        resource.opentelemetry.io/vcs.repository.url.full: "<git-provider.example/me/my-repo>"
        resource.opentelemetry.io/vcs.ref.head.revision: "<commitSha>"
```

`<git-provider.example/me/my-repo>` 값을 저장소 URL로 바꾸고, 배포 도구가 `<commitSha>` 값을 배포된 빌드의 커밋 SHA로 바꾸도록 하세요. Operator는 주석 값을 인코딩하지 않고 `OTEL_RESOURCE_ATTRIBUTES`에 복사하므로 저장소 URL에 있는 `%`, `,`, `=` 문자를 각각 `%25`, `%2C`, `%3D`로 퍼센트 인코딩하세요.

**참고**: Operator는 컨테이너의 `OTEL_RESOURCE_ATTRIBUTES` 환경 변수에 이미 설정된 속성에 대해서는 이러한 주석을 무시합니다.
{{% /collapse-content %}}

### 구성 파일로 마이그레이션{#migrate-to-a-configuration-file}

SDK가 선언적 구성을 지원하는 경우 환경 변수에서 구성 파일로 마이그레이션할 수 있습니다.

1. [OpenTelemetry 규정 준수 매트릭스][7]에서 SDK가 선언적 구성을 지원하는지 확인하세요. 일부 SDK에서는 지원이 실험 단계입니다.
1. OpenTelemetry [마이그레이션 지침][8]을 따르세요. 마이그레이션 구성 파일은 이미 사용 중인 환경 변수를 구성 파일 형식으로 매핑합니다.
1. [구성 파일](#add-the-git-information-to-your-configuration-file-recommended)에 Git 정보를 추가하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/source_code/service-mapping/#embed-git-information-in-your-build-artifacts
[2]: /ko/opentelemetry/setup/
[3]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[4]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/#configure-resource-attributes-with-annotations
[5]: /ko/opentelemetry/instrument/
[6]: https://opentelemetry.io/docs/languages/sdk-configuration/declarative-configuration/
[7]: https://github.com/open-telemetry/opentelemetry-specification/blob/main/spec-compliance-matrix.md#declarative-configuration
[8]: https://opentelemetry.io/docs/languages/sdk-configuration/declarative-configuration/#migration-configuration
[9]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/k8sattributesprocessor