---
aliases:
- /ko/opentelemetry/setup/ddot_collector/custom_components/linux/
code_lang: linux
code_lang_weight: 2
further_reading:
- link: /opentelemetry/setup/agent/collector/linux
  tag: 설명서
  text: Linux에서 Agent의 Collector 설정하기
title: Linux에서 Agent의 Collector에 구성 요소 추가
type: multi-code-lang
---
이 가이드는 Linux 베어메탈 호스트를 위해 기본적으로 포함되지 않은 OpenTelemetry 구성 요소가 포함된 Agent의 Collector OCI 패키지를 빌드하는 방법을 설명합니다. 포함된 구성 요소를 보려면 [포함된 구성 요소][1]를 참조하세요.

## 전제 조건 {#prerequisites}

이 가이드를 완료하려면 다음이 필요합니다.

- [Docker][2]
- GitHub 및 Agent의 Collector가 포함된 [Datadog Agent][3] 소스 코드에 대한 액세스 권한.
- 사용자 지정 패키지를 호스팅할 비공개 OCI 호환 컨테이너 레지스트리.
- 포함하려는 OpenTelemetry 구성 요소는 Agent의 Collector 버전과 호환되어야 합니다.

**권장**:

- [사용자 지정 collector 빌드][4] 및 [OpenTelemetry Collector Builder][5](OCB)에 대한 이해.
- [Go](https://go.dev/) 컴파일 프로세스 및 [Go 모듈](https://go.dev/blog/using-go-modules)에 대한 기본 이해.

## 원하는 Datadog Agent 버전을 셸 변수 {#store-the-desired-datadog-agent-version-in-a-shell-variable}에 저장합니다.

이렇게 하면 모든 파일이 호환됩니다:

```shell
DD_AGENT_VERSION="{{< version key="ddot_version" >}}"
```

## Dockerfile 다운로드 {#download-the-dockerfile}

1. 터미널에서 원하는 파일 위치로 이동합니다. 다음 명령을 실행하여 새 폴더를 만들고(예: `agent-ddot`라는 이름) 해당 폴더로 이동합니다.
   ```shell
   mkdir -p agent-ddot
   cd agent-ddot
   ```
2. Dockerfile 다운로드:
   ```shell
   curl -o Dockerfile https://raw.githubusercontent.com/DataDog/datadog-agent/refs/tags/$DD_AGENT_VERSION/Dockerfiles/agent-ddot/Dockerfile.agent-otel
   ```

Dockerfile:

- 빌드 환경으로 Ubuntu 24.04를 사용합니다(`UBUNTU_VERSION` 빌드 인수로 제어됨).
- Go 및 필요한 종속성을 설치합니다.
- Agent의 Collector 소스 코드를 다운로드하고 압축을 풉니다.
- Agent의 Collector(`otel-agent` 바이너리)를 빌드합니다.
- 소스 OCI 패키지(`AGENT_OCI`) 내부의 `otel-agent` 바이너리를 교체하고 결과를 `OUTPUT_OCI`에 푸시하는 [`build-ddot-byoc`][6] 도구를 빌드합니다.

## OpenTelemetry Collector Builder 매니페스트 {#create-an-opentelemetry-collector-builder-manifest} 생성

사용자 지정 Collector에 포함할 구성 요소를 정의하는 OpenTelemetry Collector Builder(OCB) 매니페스트 파일을 생성하고 사용자 지정합니다.

1. Datadog 기본 매니페스트 다운로드:
   ```shell
   curl -o manifest.yaml https://raw.githubusercontent.com/DataDog/datadog-agent/refs/tags/$DD_AGENT_VERSION/comp/otelcol/collector-contrib/impl/manifest.yaml
   ```
2. `manifest.yaml` 파일을 열고 추가 OpenTelemetry 구성 요소를 해당 섹션(extensions, exporters, processors, receivers 또는 connectors)에 추가합니다.
   이 예제에서 강조 표시된 줄은 [메트릭 변환 프로세서][7]를 추가합니다.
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

## Agent의 Collector 패키지 빌드 및 푸시 {#build-and-push-the-ddot-collector-agent-package}

빌드 프로세스는 Datadog Agent OCI 패키지 내부의 `otel-agent` 바이너리를 교체하고 `build-ddot-byoc` 도구를 사용하여 결과를 레지스트리에 직접 푸시합니다. 새 Agent 릴리스와의 호환성을 유지하려면 Agent 버전을 업데이트할 때마다 이 프로세스를 반복해야 합니다.

빌드에는 다음이 필요합니다:
- `AGENT_OCI`: 소스 Datadog Agent OCI 패키지 URL(예: `install.datadoghq.com/agent-package:{{% version key="ddot_version" %}}-1`)
- `OUTPUT_OCI`: 대상 레지스트리 및 이미지 참조. 태그는 `AGENT_OCI`에 사용된 태그와 정확히 일치해야 합니다(예: `<YOUR-REGISTRY>/agent-package:{{% version key="ddot_version" %}}-1`)

<div class="alert alert-warning">다음의 태그는 <code>OUTPUT_OCI</code> 다음의 버전 태그와 정확히 일치해야 합니다 <code>AGENT_OCI</code>. 설치 프로그램은 이 태그를 사용하여 사용자 지정 OCI 패키지와 설치된 Agent 버전 간의 호환성을 확인합니다. 태그가 일치하지 않으면 설치가 실패합니다.</div>

레지스트리에 대해 다음 인증 방법 중 하나를 선택합니다.

**Docker 구성 파일(기본값)**:

```shell
docker build . \
  --target builder \
  --secret id=dockerconfig,src=$HOME/.docker/config.json \
  --build-arg AGENT_VERSION=$DD_AGENT_VERSION \
  --build-arg PACKAGE_TYPE=linux \
  --build-arg AGENT_OCI=install.datadoghq.com/agent-package:${DD_AGENT_VERSION}-1 \
  --build-arg OUTPUT_OCI=<YOUR-REGISTRY>/agent-package:${DD_AGENT_VERSION}-1
```

**Google Cloud (GCR / Artifact Registry)**:

```shell
docker build . \
  --target builder \
  --build-arg AGENT_VERSION=$DD_AGENT_VERSION \
  --build-arg PACKAGE_TYPE=linux \
  --build-arg AGENT_OCI=install.datadoghq.com/agent-package:${DD_AGENT_VERSION}-1 \
  --build-arg OUTPUT_OCI=<YOUR-REGISTRY>/agent-package:${DD_AGENT_VERSION}-1 \
  --build-arg REGISTRY_AUTH=gcr
```

**사용자 이름 및 비밀번호**:

```shell
REGISTRY_AUTH=password \
REGISTRY_USERNAME=<YOUR-USERNAME> \
REGISTRY_PASSWORD=<YOUR-PASSWORD> \
docker build . \
  --target builder \
  --build-arg REGISTRY_AUTH \
  --secret id=registry_username,env=REGISTRY_USERNAME \
  --secret id=registry_password,env=REGISTRY_PASSWORD \
  --build-arg AGENT_VERSION=$DD_AGENT_VERSION \
  --build-arg PACKAGE_TYPE=linux \
  --build-arg AGENT_OCI=install.datadoghq.com/agent-package:${DD_AGENT_VERSION}-1 \
  --build-arg OUTPUT_OCI=<YOUR-REGISTRY>/agent-package:${DD_AGENT_VERSION}-1
```

이 도구는 OCI 패키지 내부의 `otel-agent` 바이너리를 교체하고 결과를 `OUTPUT_OCI`에 직접 푸시합니다. 별도의 `docker push` 단계는 필요하지 않습니다.

## Agent의 Collector 패키지 설치 {#install-the-ddot-collector-agent-package}

빌드가 완료된 후, 사용자 지정 Collector 패키지를 설치하여 사용자 지정 `otel-agent` 바이너리에 추가 구성 요소가 포함되었는지 확인하세요.

1. 호스트 준비:
   - Datadog Agent가 **설치되지 않은** 경우, 먼저 Datadog Agent를 설치합니다.
     ```shell
     DD_API_KEY=<DATADOG_API_KEY> DD_SITE="{{< region-param key="dd_site" >}}" DD_AGENT_MAJOR_VERSION=7 bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
     ```
   - Agent의 Collector가 **이미** 설치되어 있다면, 진행하기 전에 기존 패키지를 제거합니다.
     ```shell
     sudo datadog-agent otel remove
     ```

2. 사용자 지정 Collector 패키지를 설치합니다.
   ```shell
   sudo datadog-agent otel install --registry <YOUR-REGISTRY>
   ```
   레지스트리에 인증이 필요한 경우, 레지스트리에 적합한 값을 `DD_INSTALLER_REGISTRY_AUTH`에 인라인으로 설정합니다. 지원되는 값:
   - `gcr`: Google Cloud (GCR / Artifact Registry)
   - `password`: 사용자 이름 및 비밀번호(`DD_INSTALLER_REGISTRY_USERNAME` 및 `DD_INSTALLER_REGISTRY_PASSWORD`도 설정)
   - `dockerconfig`: Docker 구성 파일(기본값, `~/.docker/config.json` 사용)

3. `/etc/datadog-agent/otel-config.yaml`에 있는 OpenTelemetry 구성 파일을 편집하여 추가 구성 요소를 포함합니다.
   다음 예시는 추가 [메트릭 변환 프로세서][7]를 구성합니다.
   ```yaml
   receivers:
     prometheus:
       config:
         scrape_configs:
           - job_name: "otelcol"
             scrape_interval: 60s
             static_configs:
               - targets: ["0.0.0.0:8888"]
     otlp:
       protocols:
         grpc:
           endpoint: 0.0.0.0:4317
         http:
           endpoint: 0.0.0.0:4318
   exporters:
     debug:
       verbosity: detailed
     datadog:
       api:
         key: <DATADOG_API_KEY>
         site: <DATADOG_SITE>
       sending_queue:
         batch:
   processors:
     # Rename system.cpu.usage to system.cpu.usage_time
     metricstransform:
       transforms:
         - include: system.cpu.usage
           action: update
           new_name: system.cpu.usage_time
     infraattributes:
       cardinality: 2
     cumulativetodelta:
   connectors:
     datadog/connector:
       traces:
         compute_top_level_by_span_kind: true
         peer_tags_aggregation: true
         compute_stats_by_span_kind: true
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

4. 구성을 적용하려면 Datadog Agent를 재시작합니다.
   ```shell
   sudo systemctl restart datadog-agent
   ```

5. Agent의 Collector가 시작되면 빌드 프로세스가 성공한 것입니다.

## 문제 해결 {#troubleshooting}

이 섹션에서는 사용자 지정 Collector를 빌드하는 동안 발생할 수 있는 몇 가지 일반적인 문제와 그 해결 방법을 설명합니다.

### `awscontainerinsightreceiver` {#compatibility-issues-with-awscontainerinsightreceiver}와의 호환성 문제

**문제**: 빌드 중에 `awscontainerinsightreceiver`와 관련된 오류가 발생할 수 있습니다:

```text
# github.com/opencontainers/runc/libcontainer/cgroups/ebpf
/go/pkg/mod/github.com/opencontainers/runc@v1.1.12/libcontainer/cgroups/ebpf/ebpf_linux.go:190:3: unknown field Replace in struct literal of type link.RawAttachProgramOptions
# github.com/open-telemetry/opentelemetry-collector-contrib/receiver/awscontainerinsightreceiver/internal/k8sapiserver
/go/pkg/mod/github.com/open-telemetry/opentelemetry-collector-contrib/receiver/awscontainerinsightreceiver@v0.115.0/internal/k8sapiserver/k8sapiserver.go:47:68: undefined: record.EventRecorderLogger
```

**해결 방법**: `manifest.yaml` 파일에서 `awscontainerinsightreceiver`을 제거합니다. 이 수신기는 호환되지 않는 라이브러리를 포함하고 있어 빌드에 포함할 수 없습니다.

### Amazon Linux 2 및 기타 이전 배포판에서의 glibc 호환성 {#glibc-compatibility-on-amazon-linux-2-and-other-older-distributions}

**문제**: `otel-agent` 바이너리가 Amazon Linux 2 또는 2.34보다 이전 버전의 glibc를 사용하는 다른 Linux 배포판에서 다음과 같은 오류와 함께 실행되지 않습니다:

```text
/lib/x86_64-linux-gnu/libc.so.6: version 'GLIBC_2.34' not found
```

이는 Dockerfile 빌더 이미지가 Ubuntu 22.04 이상을 사용할 때 발생하며, 이로 인해 컴파일된 바이너리가 런타임에 glibc 2.34를 요구하게 됩니다.

**해결 방법**: 빌더 이미지로 Ubuntu 20.04(glibc 2.31)를 사용합니다.

```shell
docker build . \
  ... \
  --build-arg UBUNTU_VERSION=20.04
```

결과 바이너리는 glibc 2.17부터 사용 가능한 glibc 심볼에만 의존하므로 Amazon Linux 2(glibc 2.26), CentOS 7 및 이와 유사한 이전 배포판과 호환됩니다.

### 디스크 공간 부족 {#insufficient-disk-space}

**문제**: 다음과 같이 디스크 공간 부족과 관련된 오류가 발생할 수 있습니다:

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
[6]: https://github.com/DataDog/datadog-agent/tree/main/tools/build-ddot-byoc
[7]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/metricstransformprocessor/README.md
[8]: /ko/opentelemetry/setup/agent/collector/linux#installation