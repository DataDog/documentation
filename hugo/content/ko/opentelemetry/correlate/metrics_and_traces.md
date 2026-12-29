---
further_reading:
- link: /opentelemetry/setup/
  tag: 설명서
  text: OpenTelemetry 데이터를 Datadog으로 전송하기
title: OpenTelemetry 추적 및 메트릭 상관관계 분석
---
## 개요 {#overview}

추적과 호스트 메트릭을 연관시키면 느린 요청에서 해당 요청이 실행된 호스트 또는 컨테이너의 CPU 및 메모리 메트릭으로 직접 전환할 수 있습니다. 이를 통해 리소스 경합이 성능 문제의 근본 원인인지 판단할 수 있습니다.

추적과 메트릭 간의 상관관계는 다음 리소스 속성에 의존합니다.

- `host.name`: 호스트 메트릭(CPU, 메모리, 디스크)과의 상관관계 분석용.
- `container.id`: 컨테이너 메트릭과의 상관관계 분석용.

## 요구 사항 {#requirements}

시작하기 전에 [unified service tagging][1]이 구성되었는지 확인하세요. 이는 Datadog의 모든 데이터 상관관계 분석에 필요합니다.

## 설정 {#setup}

추적과 메트릭을 연관시키려면 다음을 수행해야 합니다.

1. **호스트 메트릭 수집**: OpenTelemetry Collector가 호스트 메트릭을 수집하여 Datadog으로 전송하도록 구성되어 있어야 합니다.

2. **일관된 태깅 보장**: Datadog이 추적과 메트릭을 연결하려면 추적과 메트릭이 일관된 `host.name` (호스트의 경우) 또는 `container.id` (컨테이너의 경우) 속성을 공유해야 합니다.


### 1. 호스트 메트릭 수집 {#1-collect-host-metrics}

인프라에서 시스템 수준 메트릭을 수집하려면 OpenTelemetry Collector 구성에서 `hostmetrics` 수신기를 활성화합니다. 이 수신기는 CPU, 메모리, 디스크 및 네트워크 사용량과 같은 메트릭을 수집합니다.

Collector 구성의 `receivers` 섹션에 `hostmetrics` 수신기를 추가하고 `metrics` 파이프라인에서 활성화합니다.


```yaml
receivers:
  hostmetrics:
    collection_interval: 10s
    scrapers:
      cpu:
      memory:
      disk:
      ...

service:
  pipelines:
    metrics:
      receivers: [hostmetrics, ...]
      processors: [...]
      exporters: [...]
```

Kubernetes 관련 설정을 포함한 전체 작동 구성은 [Host Metrics][2] 문서를 참조하세요.

### 2. 일관된 호스트 및 컨테이너 태깅 보장 {#2-ensure-consistent-host-and-container-tagging}

상관관계가 작동하려면 추적의 `host.name` (또는 `container.id`) 속성이 `hostmetrics` 수신기에 의해 수집된 메트릭의 해당 속성과 일치해야 합니다.

## Datadog에서 상관관계가 있는 데이터 보기 {#view-correlated-data-in-datadog}

애플리케이션이 추적을 전송하고 Collector가 호스트 메트릭을 전송한 후에는 APM Trace View에서 상관관계를 확인할 수 있습니다.

1. [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][3]로 이동하세요.
2. 계측된 서비스에서 트레이스를 찾아 클릭하세요.
3. 추적의 플레임 그래프에서 계측된 호스트에서 실행된 스팬을 선택합니다.
4. 세부 정보 패널에서 {{< ui >}}Infrastructure{{< /ui >}} 탭을 클릭합니다. 요청의 해당 부분을 실행한 호스트의 CPU 및 메모리 사용률과 같은 호스트 메트릭을 확인할 수 있습니다.

이를 통해 호스트 메트릭의 급증이 특정 요청의 성능과 관련이 있는지 즉시 확인할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/opentelemetry/correlate/#prerequisite-unified-service-tagging
[2]: /ko/opentelemetry/integrations/host_metrics
[3]: https://app.datadoghq.com/apm/traces