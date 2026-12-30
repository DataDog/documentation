---
aliases:
- /ko/opentelemetry/setup/ddot_collector/custom_components/kubernetes/
- /ko/opentelemetry/setup/ddot_collector/custom_components/
code_lang: kubernetes
code_lang_weight: 1
further_reading:
- link: /opentelemetry/setup/agent/collector/kubernetes_daemonset
  tag: 설명서
  text: Kubernetes DaemonSet으로 Agent의 Collector 설정
title: Kubernetes에서 Agent의 Collector에 구성 요소 추가
type: multi-code-lang
---
이 가이드에서는 Agent의 Collector에 기본적으로 포함되지 않은 OpenTelemetry 구성 요소가 포함된 Datadog Agent 이미지를 빌드하는 방법을 설명합니다. 포함된 구성 요소를 확인하려면 [포함된 구성 요소][1]를 참조하세요.

## 전제 조건 {#prerequisites}

이 가이드를 완료하려면 다음이 필요합니다.

- [Docker][2]
- GitHub 및 Agent의 Collector가 포함된 [Datadog Agent][3] 소스 코드에 대한 액세스 권한.
- Agent 소스 코드에 포함하려는 OpenTelemetry 구성 요소는 Agent의 Collector 버전과 호환되어야 합니다.

**권장**:

- [사용자 지정 collector 빌드][4] 및 [OpenTelemetry Collector Builder][5](OCB)에 대한 숙련도.
- [Go](https://go.dev/) 컴파일 프로세스 및 [Go 모듈](https://go.dev/blog/using-go-modules)에 대한 기본 이해.

## 원하는 Datadog Agent 버전을 셸 변수 {#store-the-desired-datadog-agent-version-in-a-shell-variable}에 저장합니다.

이렇게 하면 모든 파일이 호환됩니다.

```shell
DD_AGENT_VERSION="{{< version key="ddot_version" >}}"
```

## Dockerfile 다운로드 {#download-the-dockerfile}

Dockerfile 템플릿 다운로드:

1. 터미널에서 원하는 파일 위치로 이동합니다. 다음 명령을 실행하여 새 폴더(예: `agent-ddot`)를 만들고 해당 폴더로 이동(cd)합니다.
   ```shell
   mkdir -p agent-ddot
   cd agent-ddot
   ```
2. Dockerfile 다운로드
   ```shell
   curl -o Dockerfile https://raw.githubusercontent.com/DataDog/datadog-agent/refs/tags/$DD_AGENT_VERSION/Dockerfiles/agent-ddot/Dockerfile.agent-otel
   ```

Dockerfile:

- Ubuntu 24.04 및 `datadog/agent:를 사용하여 [다단계 빌드][6]를 생성합니다.{{% version key="ddot_version" %}}-full`.
- Go, Python 및 필요한 종속성을 설치합니다.
- Agent의 Collector 소스 코드를 다운로드하고 압축을 풉니다.
- 가상 환경을 생성하고 필요한 Python 패키지를 설치합니다.
- Agent의 Collector(`otel-agent` 바이너리)를 빌드하고 결과 바이너리를 최종 이미지에 복사합니다.

## OpenTelemetry Collector Builder 매니페스트 생성 {#create-an-opentelemetry-collector-builder-manifest}

커스텀 Datadog Agent에 포함할 구성 요소를 정의하는 OpenTelemetry Collector Builder(OCB) 매니페스트 파일을 생성하고 사용자 지정합니다.

1. Datadog 기본 매니페스트 다운로드:
   ```shell
   curl -o manifest.yaml https://raw.githubusercontent.com/DataDog/datadog-agent/refs/tags/$DD_AGENT_VERSION/comp/otelcol/collector-contrib/impl/manifest.yaml
   ```
2. `manifest.yaml` 파일을 열고 해당 섹션(extensions, exporters, processors, receivers 또는 connectors)에 추가 OpenTelemetry 구성 요소를 추가합니다.
   이 예시에서 강조 표시된 줄은 [메트릭 변환 프로세서][7]를 추가합니다.
   {{< highlight json "hl_lines=22" >}}
connectors:
# You will see a list of connectors already included by Datadog
# Add your desired connectors here

dist:
  description: Datadog OpenTelemetry Collector
  module: github.com/DataDog/datadog-agent/comp/otelcol/collector-contrib/impl
  name: otelcol-contrib
  output_path: ./comp/otelcol/collector-contrib/impl
  version: {{< version key="collector_version" >}}

exporters:
# You will see a list of exporters already included by Datadog
# Add your desired exporters here

extensions:
# You will see a list of extensions already included by Datadog
# Add your desired extensions here

processors:
# adding metrics transform processor to modify metrics
  - gomod: github.com/open-telemetry/opentelemetry-collector-contrib/processor/metricstransformprocessor v{{< version key="collector_version" >}}

providers:
# You will see a list of config providers already included by Datadog
# Add your desired providers here

receivers:
# You will see a list of receivers already included by Datadog
# Add your desired receivers here

replaces:
# You will see a list of go module replacements included by Datadog
# Add your desired dependency overrides here
{{< /highlight >}}
1. 매니페스트 파일에 변경 사항을 저장합니다.

## Agent 이미지 빌드 및 푸시 {#build-and-push-the-ddot-collector-agent-image}

빌드한 커스텀 Agent 이미지는 클러스터에서 액세스할 수 있도록 조직의 프라이빗 컨테이너 레지스트리에 저장해야 합니다. 또한, 새로운 Agent 릴리스와의 호환성을 유지하려면 Agent 버전을 업데이트할 때마다 이 빌드 프로세스를 반복해야 합니다.

커스텀 Datadog Agent 이미지를 빌드하고 컨테이너 레지스트리에 푸시합니다.

1. Docker로 이미지를 빌드합니다.
   ```shell
   docker build . -t agent-ddot --no-cache \
     --build-arg AGENT_VERSION=$DD_AGENT_VERSION
   ```
2. 이미지에 태그를 지정하고 푸시합니다. 이미지 태그는 이미지를 빌드할 때 사용한 Datadog Agent 버전과 일치해야 합니다.
   ```shell
   docker tag agent-ddot datadog/agent:$DD_AGENT_VERSION
   docker push datadog/agent:$DD_AGENT_VERSION
   ```
   모든 플랫폼 기능이 올바르게 작동하도록 커스텀 이미지 이름이 `datadog/agent`인지 확인하세요. 대상 리포지토리가 Docker Hub가 아닌 경우 리포지토리 이름을 포함해야 합니다.
   ```shell
   docker push <REPOSITORY-NAME>/datadog/agent:$DD_AGENT_VERSION
   ```

3. Helm 차트 설치의 경우 values 파일에서 이미지 태그를 설정합니다.
   {{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
agents:
  image:
    repository: <YOUR-REPO>
    tag: {{< version key="ddot_version" >}}
    doNotCheckTag: true
   {{< /code-block >}}
   `<YOUR-REPO>` 대신 리포지토리 이름을 입력하고 `tag`에는 커스텀 이미지를 빌드할 때 사용한 Agent 버전을 설정합니다.

<div class="alert alert-danger">
Datadog Helm 차트는 <code>agents.image.tag</code> Agent 버전으로 읽고 이를 사용해 버전에 따른 동작을 활성화하거나 비활성화합니다. 유효한 Agent 버전이 아닌 태그(예: <code>byoc-0.0.2</code>)는 차트가 실패하거나 Agent가 잘못 구성되게 합니다. 설정 <code>doNotCheckTag: true</code> 은 차트의 최소 버전 확인만 건너뛸 뿐, 태그를 버전으로 구문 분석하는 과정까지 생략하지는 않습니다.
</div>

동일한 Agent 버전의 빌드를 구분하려면 버전 뒤에 [SemVer][10] 사전 릴리스 식별자를 추가하세요(예: `{{< version key="ddot_version" >}}-byoc.1`.

## 테스트 및 검증 {#test-and-validate}

샘플 구성 파일을 만들고 사용자 지정 Agent 이미지를 실행하여 모든 것이 올바르게 작동하는지 확인하세요.

1. 추가 구성 요소가 포함된 샘플 OpenTelemetry 구성 파일을 만듭니다.
  다음 예제는 추가 [메트릭 변환 프로세서][7]를 구성합니다.
   ```yaml
   receivers:
     otlp:
       protocols:
         http:
           endpoint: "0.0.0.0:4318"
         grpc:
           endpoint: "0.0.0.0:4317"

   processors:
     # Rename system.cpu.usage to system.cpu.usage_time
     metricstransform:
       transforms:
         - include: system.cpu.usage
           action: update
           new_name: system.cpu.usage_time

   exporters:
     datadog:
       api:
         site: ${env:DD_SITE}
         key: ${env:DD_API_KEY}
       sending_queue:
         batch:
           flush_timeout: 10s
           min_size:  100
           max_size: 1000

   connectors:
     datadog/connector:
       traces:

   service:
     pipelines:
       traces:
         receivers: [otlp]
         processors: [infraattributes]
         exporters: [datadog, datadog/connector]
       metrics:
         receivers: [otlp, datadog/connector, prometheus]
         processors: [metricstransform, infraattributes, cumulativetodelta]
         exporters: [datadog]
       logs:
         receivers: [otlp]
         processors: [infraattributes]
         exporters: [datadog]
   ```
2. 다음 Docker 명령으로 사용자 지정 Agent 이미지를 실행합니다.
   ```shell
   docker run -it \
     -e DD_API_KEY=XX \
     -e DD_SITE=datadoghq.com \
     -e DD_HOSTNAME=datadog \
     -v $(pwd)/config.yaml:/config.yaml \
     -p 4317:4317 \
     -p 4318:4318 \
     --entrypoint otel-agent \
     agent-ddot --config /config.yaml
   ```
3. Agent의 Collector가 시작되면 빌드 프로세스가 성공한 것입니다.

이제 이 새 이미지를 사용하여 Agent의 Collector를 설치할 수 있습니다. 이렇게 하면 추가한 OpenTelemetry 구성 요소와 함께 Datadog 모니터링 기능을 사용할 수 있습니다.

추가된 OpenTelemetry 구성 요소와 함께 Agent의 Collector를 설치하고 구성하는 방법에 대한 자세한 지침은 [Agent의 Collector 설정][9] 가이드를 참조하세요.

## 문제 해결 {#troubleshooting}

이 섹션에서는 사용자 지정 Collector를 빌드하고 실행하는 동안 발생할 수 있는 몇 가지 일반적인 문제와 해결 방법을 설명합니다.

### `awscontainerinsightreceiver` {#compatibility-issues-with-awscontainerinsightreceiver} 관련 호환성 문제

**문제**: 빌드 중에 `awscontainerinsightreceiver` 관련 오류가 발생할 수 있습니다.

```text
#0 0.879 go: downloading github.com/tidwall/gjson v1.17.1
#0 0.889 go: downloading code.cloudfoundry.org/go-diodes v0.0.0-20240604201846-c756bfed2ed3
#0 0.916 go: downloading github.com/hashicorp/go-retryablehttp v0.7.5
#0 0.940 go: downloading github.com/tidwall/pretty v1.2.1
#0 88.24 # github.com/opencontainers/runc/libcontainer/cgroups/ebpf
#0 88.24 /go/pkg/mod/github.com/opencontainers/runc@v1.1.12/libcontainer/cgroups/ebpf/ebpf_linux.go:190:3: unknown field Replace in struct literal of type link.RawAttachProgramOptions
#0 89.14 # github.com/open-telemetry/opentelemetry-collector-contrib/receiver/awscontainerinsightreceiver/internal/k8sapiserver
#0 89.14 /go/pkg/mod/github.com/open-telemetry/opentelemetry-collector-contrib/receiver/awscontainerinsightreceiver@v0.115.0/internal/k8sapiserver/k8sapiserver.go:47:68: undefined: record.EventRecorderLogger
------
```

**해결 방법**: `manifest.yaml` 파일에서 `awscontainerinsightreceiver` 항목을 제거합니다. 이 수신기는 호환되지 않는 라이브러리를 가지고 있어 빌드에 포함할 수 없습니다.

### 빌드 프로세스 실패 {#build-process-failures}

**문제**: 다음 오류가 발생합니다.

```text
ERROR: failed to solve: process "/bin/sh -c . venv/bin/activate && invoke otel-agent.build" did not complete successfully: chown /var/lib/docker/overlay2/r75bx8o94uz6t7yr3ae6gop0b/work/work: no such file or directory
```

**해결 방법**: 빌드 명령을 다시 실행합니다.

```shell
docker build . -t agent-otel --no-cache
```

### 디스크 공간 부족 {#insufficient-disk-space}

**문제**: 다음과 같이 디스크 공간 부족과 관련된 오류가 발생할 수 있습니다.

```text
no space left on device
```

**해결 방법**: Docker 공간을 확보합니다.

```shell
docker system prune -a
```

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/opentelemetry/agent/#included-components
[2]: https://docs.docker.com/engine/install/
[3]: https://github.com/DataDog/datadog-agent
[4]: https://opentelemetry.io/docs/collector/custom-collector/
[5]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/cmd/builder/README.md
[6]: https://docs.docker.com/build/building/multi-stage/
[7]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/metricstransformprocessor/README.md
[8]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/jmxreceiver/README.md
[9]: /ko/opentelemetry/setup/agent/collector/
[10]: https://semver.org/