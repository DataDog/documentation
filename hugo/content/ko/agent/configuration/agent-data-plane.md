---
description: Datadog Agent에서 DogStatsD 트래픽을 더 낮은 CPU 및 메모리 사용량으로 처리하는 고성능 파이프라인인 Agent
  Data Plane을 활성화합니다.
further_reading:
- link: /extend/dogstatsd/
  tag: 설명서
  text: DogStatsD 소개
- link: /extend/dogstatsd/high_throughput/
  tag: 설명서
  text: 대량의 메트릭 전송
- link: /metrics/guide/agent-side-tag-aggregation/
  tag: 설명서
  text: Agent 측 태그 집계
- link: /agent/architecture/
  tag: 설명서
  text: Agent 아키텍처
title: Agent 데이터 플레인
---
{{< callout url="#" header="false" btn_hidden="true" >}}
Agent Data Plane은 미리 보기 상태입니다. <a href="#default-enablement">기본 활성화</a>에 나열된 배포를 제외하고 기본적으로 비활성화되어 있습니다. 이 페이지의 지침에 따라 활성화할 수 있습니다.
{{< /callout >}}

## 개요 {#overview}

Agent Data Plane(ADP)은 메인 Datadog Agent와 함께 실행되는 고성능 데이터 파이프라인입니다. 더 낮고 예측 가능한 CPU 및 메모리 사용량으로 대량의 텔레메트리를 처리하도록 설계되었습니다.

ADP는 DogStatsD 파이프라인만 구현합니다. ADP가 활성화되면 메인 Agent 대신 모든 DogStatsD 메트릭, 이벤트 및 서비스 점검을 수신, 집계 및 전달합니다. 통합 및 점검에서 생성된 메트릭은 계속해서 메인 Agent에 의해 처리됩니다.

ADP는 Datadog Agent와 함께 제공되며 별도의 설치가 필요하지 않습니다. DogStatsD 클라이언트, 포트 및 소켓은 변경되지 않으며, ADP 사용 여부와 관계없이 Datadog으로 전송되는 메트릭은 동일합니다.

## 전제 조건 {#prerequisites}

ADP는 Agent 버전 7.84.2 이상이 필요합니다.

## 기본 활성화 {#default-enablement}

ADP는 모든 Datadog 사이트에서 [`datadog-operator` Helm 차트][6] 버전 2.33.0 이상으로 Operator가 설치된 경우, Datadog Operator에 의해 배포된 Linux Agent에 대해 기본적으로 활성화됩니다.

이 기본값은 `spec.features.dataPlane.enabled`이(가) `DatadogAgent` 리소스에 설정되어 있지 않고 Agent 버전이 7.84.2 이상인 경우에만 적용됩니다. 명시적인 `spec.features.dataPlane.enabled` 설정이 항상 우선합니다.

Operator가 관리하는 모든 `DatadogAgent` 리소스에 대해 기본값을 끄려면 `datadog-operator` 차트의 `values.yaml`에서 `defaultDataPlaneEnabled.linux` 값을 `false` 값으로 설정합니다.

{{< code-block lang="yaml" >}}
defaultDataPlaneEnabled:
  linux: false # true (default) or false
{{< /code-block >}}

### 변경 내역 {#changelog}

| 날짜       | 변경 사항 | 버전 |
|------------|--------|---------|
| 2026-11-19 | 모든 사이트에서 Datadog Operator가 관리하는 Linux Agent에 대해 ADP가 기본적으로 활성화되었습니다. | `datadog-operator` Helm 차트 [2.33.0][9] |
| 2026-11-09 | AP1 및 AP2 사이트에서 Datadog Operator가 관리하는 Linux Agent에 대해 ADP가 기본적으로 활성화되었습니다. | `datadog-operator` Helm 차트 [2.32.0][7] |

## Agent Data Plane 활성화 {#enable-the-agent-data-plane}

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Operator 버전 1.27.0 이상에서는 `DatadogAgent` 리소스에 다음을 추가합니다.

{{< code-block lang="yaml" >}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  features:
    dataPlane:
      enabled: true
  override:
    nodeAgent:
      image:
        tag: "7.84.2" # use 7.84.2 or later
{{< /code-block >}}

{{% /tab %}}
{{% tab "Helm" %}}

Helm 차트 버전 3.202.5 이상에서는 `values.yaml`에 다음을 추가합니다.

{{< code-block lang="yaml" >}}
datadog:
  dataPlane:
    enabled: true
agents:
  image:
    tag: "7.84.2" # use 7.84.2 or later
{{< /code-block >}}

{{% /tab %}}
{{% tab "호스트" %}}

[`datadog.yaml`][1] 파일에 다음을 추가한 다음 [Agent를 재시작][2]합니다.

{{< code-block lang="yaml" filename="datadog.yaml" >}}
data_plane:
  enabled: true
{{< /code-block >}}

[1]: /ko/agent/configuration/agent-configuration-files/#main-configuration-file
[2]: /ko/agent/configuration/agent-commands/#restart-the-agent

{{% /tab %}}
{{% tab "Docker 및 ECS" %}}

Agent 컨테이너에서 다음 환경 변수를 설정합니다.

{{< code-block lang="shell" >}}
DD_DATA_PLANE_ENABLED=true
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## 예상 결과 {#what-to-expect}

ADP 활성화 시:

- **새 컨테이너 또는 프로세스 실행**:
  - Kubernetes에서 Agent 파드에는 `agent-data-plane` 컨테이너가 포함됩니다.
  - Docker 및 ECS에서는 기존 Agent 컨테이너 내부에서 `agent-data-plane` 프로세스가 실행됩니다.
  - Linux 호스트에서는 `datadog-agent-data-plane` systemd 서비스가 실행됩니다.
  - macOS 호스트에서는 `agent-data-plane` launchd 서비스가 실행됩니다.
  - Windows 호스트에서는 Agent가 관리하는 `agent-data-plane` 프로세스가 실행됩니다.
- **리소스 사용량이 ADP로 전환됨**: `agent-data-plane` 컨테이너 또는 프로세스가 이전에 메인 Agent가 사용하던 DogStatsD용 CPU와 메모리를 사용합니다. 단일 컨테이너나 프로세스가 아닌 전체 Agent의 리소스 사용량을 비교합니다. 대량의 DogStatsD 트래픽을 처리하는 워크로드에서는 일반적으로 전체 리소스 사용량이 감소합니다.
- **ADP에는 자체 상태 및 로그가 있음**: [Agent 상태][2] 출력에는 **Agent Data Plane** 섹션이 포함됩니다. ADP는 [Agent 로그 디렉터리][3]의 `agent-data-plane.log`에 로그를 기록합니다.
- **일부 DogStatsD 튜닝 옵션은 효과가 없음**: `dogstatsd_pipeline_count`, `dogstatsd_queue_size`, `dogstatsd_mem_based_rate_limiter`, `dogstatsd_stats_enable` 등의 옵션은 무시됩니다. 지원되는 옵션의 전체 목록은 [ADP 구성 참조][4]를 확인하세요.

### Run DogStatsD debug commands {#run-dogstatsd-debug-commands}

ADP가 활성화된 경우 `agent` 바이너리 대신 `agent-data-plane` 바이너리를 사용하여 DogStatsD 디버그 명령을 실행합니다. 예를 들어, 가장 많이 처리된 메트릭을 보려면 다음과 같이 합니다.

{{< tabs >}}
{{% tab "Kubernetes" %}}

{{< code-block lang="shell" >}}
kubectl exec -it <AGENT_POD_NAME> -c agent-data-plane -- agent-data-plane dogstatsd stats
{{< /code-block >}}

{{% /tab %}}
{{% tab "Docker" %}}

{{< code-block lang="shell" >}}
docker exec -it <AGENT_CONTAINER_NAME> agent-data-plane dogstatsd stats
{{< /code-block >}}

{{% /tab %}}
{{% tab "Linux and macOS" %}}

{{< code-block lang="shell" >}}
sudo -u dd-agent /opt/datadog-agent/embedded/bin/agent-data-plane dogstatsd stats
{{< /code-block >}}

{{% /tab %}}
{{% tab "Windows" %}}

PowerShell에서 관리자 권한으로 다음을 실행합니다.

{{< code-block lang="powershell" >}}
& "$env:ProgramFiles\Datadog\Datadog Agent\bin\agent\agent-data-plane.exe" dogstatsd stats
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

다음 표는 메인 Agent 명령과 그에 상응하는 ADP 명령을 매핑한 것입니다.

| 메인 Agent 명령                | ADP 명령                                  |
|-----------------------------------|----------------------------------------------|
| `agent dogstatsd-stats`           | `agent-data-plane dogstatsd stats`           |
| `agent dogstatsd top`             | `agent-data-plane dogstatsd top`             |
| `agent dogstatsd-capture`         | `agent-data-plane dogstatsd capture`         |
| `agent dogstatsd-replay`          | `agent-data-plane dogstatsd replay`          |
| `agent dogstatsd dump-contexts`   | `agent-data-plane dogstatsd dump-contexts`   |

`agent-data-plane dogstatsd stats` 명령은 항상 사용할 수 있습니다. `dogstatsd_stats_enable` 설정을 활성화하거나 Agent를 다시 시작할 필요가 없습니다.

### Agent 텔레메트리 {#agent-telemetry}

[Go-Expvar 통합][5]을 사용하여 Agent의 DogStatsD 내부를 모니터링하는 경우, ADP가 활성화되면 메인 Agent의 DogStatsD 카운터는 `0` 값을 보고합니다. ADP가 해당 트래픽을 대신 처리하므로 이는 예상된 결과입니다. ADP의 내부 메트릭은 Agent의 OpenMetrics 텔레메트리 엔드포인트(`localhost:5000/telemetry`)를 통해 노출되며 `emitter:agent-data-plane` 태그가 지정됩니다. 일부 메트릭 이름과 태그는 메인 Agent에서 내보내는 것과 다릅니다.

## 리소스 요구 사항 {#resource-requirements}

ADP의 CPU 사용량은 초당 수신되는 DogStatsD 패킷 수에 따라 조정됩니다. 메모리 사용량은 활성 컨텍스트 수에 따라 조정됩니다. 컨텍스트는 메트릭 이름과 해당 태그 세트의 고유한 조합입니다. Kubernetes에서 `agent-data-plane` 컨테이너는 기본적으로 리소스 요청이나 제한이 없습니다.

초당 DogStatsD 패킷 수를 기준으로 다음 표를 사용하여 `agent-data-plane` 컨테이너의 리소스를 설정합니다.

| 초당 패킷 수 | CPU 요청 | 메모리 요청 및 제한 |
|--------------------|-------------|--------------------------|
| 1,000 미만   | 150m        | 256Mi                    |
| 1,000 ~ 10,000    | 500m        | 2Gi                      |
| 10,000~50,000   | 2           | 2.5Gi                    |
| 50,000 초과   | 2 이상   | 2.5Gi 이상            |

활성 컨텍스트의 최대 개수를 알고 있다면 대신 컨텍스트를 기준으로 메모리 크기를 조정합니다. 메모리 요청 및 제한을 최소 128 MiB에 컨텍스트당 2.5 KiB를 더한 값으로 설정합니다. 예를 들어, 1,000,000개의 컨텍스트에는 약 2.5Gi가 필요합니다.

Datadog은 `agent-data-plane` 컨테이너에 CPU 제한을 설정하지 않는 것을 권장합니다. DogStatsD 트래픽 볼륨은 변동될 수 있으며, CPU 스로틀링으로 인해 패킷이 손실될 수 있습니다. 클러스터에 CPU 제한이 필요한 경우, 관찰된 최대치보다 훨씬 높게 설정하세요.

DogStatsD 볼륨을 측정하려면 Agent의 [OpenMetrics 텔레메트리 엔드포인트](#agent-telemetry) (`localhost:5000/telemetry`)에서 다음 메트릭을 사용하세요.

| 측정값        | 메트릭                                             |
|--------------------|----------------------------------------------------|
| 초당 패킷 수 | `dogstatsd__udp_packets`, `dogstatsd__uds_packets` |
| 활성 컨텍스트    | `aggregator__dogstatsd_contexts`                   |

패킷 메트릭은 카운터이므로 초당 패킷 수를 확인하려면 변화율로 그래프에 표시하세요. [Agent 상태][2] 출력에서도 패킷 수를 확인할 수 있습니다. 패킷 수는 **DogStatsD** 섹션에 나타나며, ADP가 활성화된 경우 **Agent Data Plane** 섹션에 나타납니다.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

{{< code-block lang="yaml" >}}
spec:
  override:
    nodeAgent:
      containers:
        agent-data-plane:
          resources:
            requests:
              cpu: 500m
              memory: 2Gi
            limits:
              memory: 2Gi
{{< /code-block >}}

{{% /tab %}}
{{% tab "Helm" %}}

{{< code-block lang="yaml" >}}
agents:
  containers:
    agentDataPlane:
      resources:
        requests:
          cpu: 500m
          memory: 2Gi
        limits:
          memory: 2Gi
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

**참고**:
- 이 값은 Datadog 자체 인프라 전반에서 관찰된 사용량을 기준으로 합니다. 분포 메트릭이 많거나, 태그 카디널리티가 높거나, 버퍼링되지 않은 DogStatsD 클라이언트를 사용하는 워크로드는 더 많은 리소스가 필요할 수 있습니다.
- 이 값은 `agent-data-plane` 컨테이너에만 적용됩니다. 메인 `agent` 컨테이너의 크기를 별도로 조정하세요.

## Agent Data Plane 비활성화 {#disable-the-agent-data-plane}

ADP를 비활성화하면 DogStatsD 처리가 메인 Agent로 돌아갑니다. 배포 시 ADP가 [기본적으로 활성화][8]되어 있는 경우, 이 설정을 사용하여 옵트아웃하세요.

문제로 인해 ADP를 비활성화하는 경우, 먼저 Datadog 지원팀에 [flare를 보내세요][1]. flare에는 ADP가 실행 중일 때만 ADP 진단 데이터가 포함됩니다.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

`DatadogAgent` 리소스에 다음을 설정합니다.

{{< code-block lang="yaml" >}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  features:
    dataPlane:
      enabled: false
{{< /code-block >}}

{{% /tab %}}
{{% tab "Helm" %}}

`values.yaml`에 다음을 설정합니다.

{{< code-block lang="yaml" >}}
datadog:
  dataPlane:
    enabled: false
{{< /code-block >}}

{{% /tab %}}
{{% tab "호스트" %}}

[`datadog.yaml`][1] 파일에 다음을 설정한 다음, [Agent를 다시 시작][2]합니다.

{{< code-block lang="yaml" filename="datadog.yaml" >}}
data_plane:
  enabled: false
{{< /code-block >}}

[1]: /ko/agent/configuration/agent-configuration-files/#main-configuration-file
[2]: /ko/agent/configuration/agent-commands/#restart-the-agent

{{% /tab %}}
{{% tab "Docker 및 ECS" %}}

Agent 컨테이너에 다음 환경 변수를 설정합니다.

{{< code-block lang="shell" >}}
DD_DATA_PLANE_ENABLED=false
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/agent/troubleshooting/send_a_flare/
[2]: /ko/agent/configuration/agent-status-page/
[3]: /ko/agent/configuration/agent-log-files/
[4]: https://github.com/DataDog/saluki/blob/main/docs/agent-data-plane/configuration/configuration.md
[5]: /ko/integrations/go_expvar/
[6]: https://github.com/DataDog/helm-charts/tree/main/charts/datadog-operator
[7]: https://github.com/DataDog/helm-charts/releases/tag/datadog-operator-2.32.0
[8]: #default-enablement
[9]: https://github.com/DataDog/helm-charts/releases/tag/datadog-operator-2.33.0