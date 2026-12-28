---
aliases:
- /ko/logs/faq/how-to-set-up-only-logs
further_reading:
- link: /containers/docker/log/?tab=containerinstallation
  tag: 설명서
  text: Docker Log Collection
- link: /containers/kubernetes/log/
  tag: 설명서
  text: Kubernetes Log Collection
title: Log Collection에만 Datadog Agent 사용
---
<div class="alert alert-warning">페이로드를 비활성화하면 APM 런타임 메트릭 및 Custom Metrics를 포함하여 호스트로부터의 모든 메트릭 전송이 중단됩니다. 이 호스트가 APM 데이터도 전송하는 경우 APM 플랜에 대한 지침을 따르세요.
<ul>
<li><strong>Infrastructure Monitoring과 함께 구매한 APM</strong>: 페이로드를 비활성화하지 마세요. Infrastructure Monitoring은 APM의 선행 조건입니다.</li>
<li><strong>Infrastructure Monitoring 없이 구매한 APM</strong>: 페이로드를 비활성화하는 대신 Agent의 <a href="/agent/configuration/infrastructure-modes/#none">infrastructure mode</a>를 다음 값으로 설정하세요. <code>none</code> (Agent v7.77.0+). Agent는 APM 트레이스, 런타임 메트릭 및 Custom Metrics를 계속 전송합니다.</li>
</ul>
어떤 플랜을 사용 중인지 확실하지 않은 경우 페이로드를 비활성화하지 마세요. 계정 담당자 또는 <a href="mailto:success@datadoghq.com">success@datadoghq.com</a>으로 문의하세요.</div>

페이로드를 비활성화하려면 Agent v6.4+를 실행 중이어야 합니다. 이렇게 하면 메트릭 데이터 전송(Custom Metrics 포함)이 비활성화되어 호스트가 Datadog에 표시되지 않게 됩니다. 다음 단계를 따르세요.

{{< tabs >}}
{{% tab "호스트 " %}}

1. [datadog.yaml 구성 파일][1]을 엽니다.
2. 구성 파일의 아무 곳에나 `enable_payloads` 항목을 최상위 속성으로 추가하고 다음과 같이 설정합니다.

    ```yaml
    enable_payloads:
        series: false
        events: false
        service_checks: false
        sketches: false
    ```

3. [로그를 수집하도록 Agent를 구성][2]하세요.
4. [Agent를 다시 시작][3]합니다.

[1]: /ko/agent/configuration/agent-configuration-files/
[2]: /ko/logs/log_collection/
[3]: /ko/agent/configuration/agent-commands/#restart-the-agent
{{% /tab %}}
{{% tab "Docker" %}}

Docker 컨테이너화된 Agent를 사용하는 경우 다음 환경 변수를 `false` 값으로 설정하세요.
- `DD_ENABLE_PAYLOADS_EVENTS`
- `DD_ENABLE_PAYLOADS_SERIES`
- `DD_ENABLE_PAYLOADS_SERVICE_CHECKS`
- `DD_ENABLE_PAYLOADS_SKETCHES`

Docker 실행 명령에 이러한 설정을 포함하는 방법의 예는 다음과 같습니다.

```shell
docker run -d --name datadog-agent \
           --cgroupns host \
           --pid host \
           -e DD_API_KEY=<DATADOG_API_KEY> \
           -e DD_LOGS_ENABLED=true \
           -e DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL=true \
           -e DD_CONTAINER_EXCLUDE="name:datadog-agent" \
           -e DD_ENABLE_PAYLOADS_EVENTS=false \
           -e DD_ENABLE_PAYLOADS_SERIES=false \
           -e DD_ENABLE_PAYLOADS_SERVICE_CHECKS=false \
           -e DD_ENABLE_PAYLOADS_SKETCHES=false \
           -e DD_PROCESS_AGENT_ENABLED=false \
           -e DD_PROCESS_CONFIG_CONTAINER_COLLECTION_ENABLED=false \
           -v /var/run/docker.sock:/var/run/docker.sock:ro \
           -v /proc/:/host/proc/:ro \
           -v /opt/datadog-agent/run:/opt/datadog-agent/run:rw \
           -v /sys/fs/cgroup/:/host/sys/fs/cgroup:ro \
           registry.datadoghq.com/agent:latest
```

{{% /tab %}}
{{% tab "Kubernetes" %}}

Kubernetes에 Agent를 배포하는 경우 Agent 구성 외에도 Helm 차트에 다음 변경 사항을 적용하세요.

```yaml
 ## Send logs only
clusterAgent:
  enabled: false
datadog:
[...]
  processAgent:
    enabled: false
    containerCollection: false
[...]
  env:
    - name: DD_ENABLE_PAYLOADS_EVENTS
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SERIES
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SERVICE_CHECKS
      value: "false"
    - name: DD_ENABLE_PAYLOADS_SKETCHES
      value: "false"
```

{{% /tab %}}
{{< /tabs >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}