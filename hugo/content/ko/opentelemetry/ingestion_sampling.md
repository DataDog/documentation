---
aliases:
- /ko/opentelemetry/guide/ingestion_sampling_with_opentelemetry/
further_reading:
- link: /tracing/guide/trace_ingestion_volume_control
  tag: 가이드
  text: 트레이스 수집량 제어
- link: /tracing/trace_pipeline/ingestion_controls
  tag: Documentation
  text: 수집 제어
- link: /opentelemetry/
  tag: Documentation
  text: Datadog의 OpenTelemetry 지원
title: OpenTelemetry를 사용한 수집 샘플링
---
## Overview {#overview}

OpenTelemetry SDK와 OpenTelemetry Collector는 샘플링 기능을 제공하며, 애플리케이션 상태에 대한 가시성을 확보하는 데 트레이스를 100% 수집할 필요는 없는 경우가 많습니다. 비즈니스 및 관측 가능성 목표와 가장 관련성이 높은 데이터를 수집하는 동시에 전체 비용을 제어하고 관리할 수 있도록 Datadog으로 트레이스를 보내기 전에 샘플링 비율을 설정하세요.

이 문서에서는 OpenTelemetry를 사용하여 Datadog으로 트레이스를 보내는 두 가지 주요 방법을 설명합니다.

- 트레이스를 **[OpenTelemetry Collector][1]**로 보내고 OTLP HTTP 익스포터를 사용하여 Datadog으로 전달합니다.
- 트레이스를 **[Datadog Agent OTLP 수집][3]**으로 보내면 Datadog으로 전달됩니다.

**참고**: Datadog은 동일한 호스트에서 OpenTelemetry Collector와 Datadog Agent를 실행하는 것을 지원하지 않습니다.

### OpenTelemetry Collector 사용 {#using-the-opentelemetry-collector}

이 방법을 사용하면 OpenTelemetry Collector가 OpenTelemetry SDK로부터 트레이스를 수신하여 OTLP HTTP를 통해 Datadog으로 내보냅니다.

{{< img src="/opentelemetry/setup/oss-collector.png" alt="OpenTelemetry SDK는 OTLP 데이터를 OpenTelemetry Collector로 전송하고, 컬렉터는 이를 OTLP HTTP를 통해 Datadog으로 내보냅니다." style="width:100%;" >}}

권장되는 Collector 구성에서는 `span_metrics` 커넥터가 Collector에서 샘플링을 적용하기 전에 [APM 트레이스 메트릭][4]을 계산합니다.

테일링 기반 샘플링과 같은 고급 OpenTelemetry Collector 처리 기능이 필요한 경우 이 방법을 선택하세요. Collector를 구성하려면 [OpenTelemetry Collector 설정][1]을 따르세요.

### Datadog Agent OTLP 수집 사용 {#using-datadog-agent-otlp-ingestion}

이 방법을 사용하면 Datadog Agent가 OTLP 프로토콜을 사용하여 OpenTelemetry SDK로부터 트레이스를 직접 수신합니다. 이를 통해 별도의 OpenTelemetry Collector 서비스를 실행하지 않고도 Datadog으로 트레이스를 보낼 수 있습니다. 이 시나리오에서는 APM 트레이스 메트릭이 Agent에 의해 계산됩니다.

{{< img src="/opentelemetry/guide/ingestion_otel/otel_apm_metrics_computation_agent.png" alt="Datadog Agent를 사용한 OpenTelemetry APM 메트릭 계산" style="width:100%;" >}}

별도의 OpenTelemetry Collector 서비스가 필요 없는 더 간단한 설정을 선호하는 경우 이 방법을 선택하세요. Datadog Agent가 OTLP를 사용하여 트레이스를 수신하도록 구성하려면 [Agent의 OTLP 엔드포인트 설정][15]의 지침을 따르세요.

## 수집량 줄이기 {#reducing-ingestion-volume}

OpenTelemetry를 사용하면 OpenTelemetry 라이브러리와 OpenTelemetry Collector 모두에서 샘플링을 구성할 수 있습니다.

- **헤드 기반 샘플링** (OpenTelemetry SDK)
- **테일링 기반 샘플링** (OpenTelemetry Collector)
- **확률적 샘플링** (Datadog Agent)

### 헤드 기반 샘플링 {#head-based-sampling}

SDK 수준에서 _헤드 기반 샘플링_을 구현할 수 있습니다. 이는 트레이스 시작 시점에 샘플링 결정이 내려지는 방식입니다. 이러한 유형의 샘플링은 어떤 트레이스를 수집하는 것이 가장 중요한지 명확하게 파악하고 있고 트레이싱 프로세스 초기에 샘플링 결정을 내리려는 고처리량 애플리케이션에 특히 유용합니다.

#### 구성 {#configuring}

헤드 기반 샘플링을 구성하려면 OpenTelemetry SDK에서 제공하는 [TraceIdRatioBased][5] 또는 [ParentBased][6] 샘플러를 사용하세요. 이를 통해 SDK 수준에서 `trace_id`에 기반한 결정론적 헤드 기반 샘플링을 구현할 수 있습니다.

#### 고려 사항 {#considerations}

헤드 기반 샘플링은 APM 메트릭 계산에 사용할 수 있는 스팬을 줄입니다. DDOT SDK의 경우 [트레이스 메트릭 외삽][27]을 참조하세요.

[수집 볼륨 제어 가이드][8]를 사용하여 트레이스 샘플링 설정이 트레이스 분석 모니터와 스팬에서 생성된 메트릭에 미치는 영향에 대해 자세히 알아보세요.

#### Datadog SDK를 위한 트레이스 메트릭 외삽 {#trace-metric-extrapolation-for-datadog-sdks}

DDOT SDK는 내보낸 스팬의 `tracestate`에 샘플링 확률을 기록합니다. 호환되는 수신기는 이를 사용하여 샘플링된 트레이스에서 전체 트래픽을 추정합니다. 외삽(업샘플링) 작동 방식에 대해서는 [OpenTelemetry 사양][21] 및 [상세 샘플링 임계값 제안(OTEP 235)][22]을 참조하세요.

자동 외삽을 위해 다음 최소 버전을 사용하세요.

| 트레이스 메트릭을 계산하는 구성 요소 | 최소 버전 |
| --- | --- |
| OpenTelemetry Collector Contrib의 Span Metrics Connector(SMC) | [0.148.0][24] |
| OpenTelemetry Collector Contrib의 Datadog 커넥터 | [0.159.0][25] |
| DDOT의 Datadog 커넥터 또는 Datadog Agent OTLP 수신기 | [7.82.0][26] |

샘플링된 스팬에서 트레이스 메트릭 구성:

1. [지원되는 DDOT SDK 버전][23]을 사용하세요.
2. `tracestate`를 유지하고 메트릭 커넥터를 모든 Collector 샘플링 프로세서 앞에 배치하세요.

유효한 `ot.th` 임계값이 있으면 외삽이 자동으로 수행됩니다. 정확한 카운트를 위해 기록된 확률은 실제로 내보낸 스팬과 일치해야 합니다.

### 테일링 기반 샘플링 {#tail-based-sampling}

OpenTelemetry Collector 수준에서 _테일링 기반 샘플링_을 수행할 수 있으며, 이를 통해 오류나 높은 지연 시간이 있는 트레이스에 대한 가시성을 유지하기 위한 더 고급 규칙을 정의할 수 있습니다.

#### 구성 {#configuring-1}

테일링 기반 샘플링을 구성하려면 [Tail Sampling Processor][9] 또는 [Probabilistic Sampling Processor][10]를 사용하여 Collector 수준에서 일련의 규칙을 기반으로 트레이스를 샘플링하세요.

#### 고려 사항 {#considerations-1}

테일링 기반 샘플링의 제한 사항은 효과적인 샘플링 결정을 위해 특정 트레이스의 모든 스팬이 동일한 Collector 인스턴스에 의해 수신되어야 한다는 것입니다. 트레이스가 여러 Collector 인스턴스에 분산되어 있고 테일링 기반 샘플링이 사용되는 경우, 해당 트레이스의 일부가 Datadog으로 전송되지 않을 수 있습니다.

권장되는 Collector 구성은 에이전트 배포 패턴을 사용하며 여러 Collector 간의 트레이스 인식 라우팅을 제공하지 않습니다. 분산 테일링 기반 샘플링의 경우 [게이트웨이 배포][19]를 사용하고 트레이스의 모든 스팬이 동일한 게이트웨이 Collector에 도달하도록 라우팅을 구성하세요.

샘플링 프로세서 앞에 [`span_metrics` 커넥터][20]를 구성하세요. 내보내기 전에 트레이스를 샘플링하는 DDOT SDK의 경우 [트레이스 메트릭 외삽 요구 사항][27]을 따르세요.

트레이스 분석 모니터와 스팬에서 생성된 메트릭에 트레이스 샘플링 설정이 미치는 영향에 대한 정보는 [수집 볼륨 제어 가이드][8]를 참조하세요.

### 확률적 샘플링 {#probabilistic-sampling}

Datadog Agent OTLP 수집을 사용할 때, Agent 버전 7.70.0 이상에서 확률적 샘플러를 사용할 수 있습니다.

<div class="alert alert-danger">확률적 샘플링은 Agent v7.54.0에서 도입되었으나, v7.70.0 이전 버전의 Agent는 샘플러가 활성화되면 들어오는 모든 OTLP 트레이스 데이터를 삭제할 수 있습니다. OTLP 수집과 함께 확률적 샘플링을 사용하기 전에 v7.70.0 이상으로 업그레이드하세요.</div>

#### 구성 {#configuring-2}

확률적 샘플링을 구성하려면 다음 중 하나를 수행합니다.

- `DD_APM_PROBABILISTIC_SAMPLER_ENABLED`에는 `true`, `DD_APM_PROBABILISTIC_SAMPLER_SAMPLING_PERCENTAGE`에는 샘플링할 트레이스의 비율(`0`에서 `100` 사이)을 설정합니다.
- Agent의 구성 파일에 다음 YAML을 추가합니다.

  ```yaml
  apm_config:
    # ...
    # features: ["probabilistic_sampler_full_trace_id"] #Uncomment if you also sample with the OTel Collector.
    probabilistic_sampler:
        enabled: true
        sampling_percentage: 51 #In this example, 51% of traces are captured.
        hash_seed: 22 #A seed used for the hash algorithm. This must match other agents and OTel
  ```

**Datadog SDK와 OTel SDK의 혼합 설정을 사용하는 경우**:

- 확률적 샘플링은 Datadog SDK와 OTel SDK 모두의 스팬에 적용됩니다.
- Datadog Agent **및** OTel Collector 인스턴스 모두에 스팬을 보내는 경우, Agent가 Collector와 동일한 샘플링 결정을 내리도록 구성합니다.
  1. Agent(`DD_APM_PROBABILISTIC_SAMPLER_HASH_SEED`)와 Collector(`hash_seed`)에 동일한 시드를 설정합니다.
  2. Agent의 APM 기능에 `probabilistic_sampler_full_trace_id` 항목을 추가합니다. `DD_APM_FEATURES` 값을 `probabilistic_sampler_full_trace_id`로 설정하거나 `apm_config` 아래에 `features: ["probabilistic_sampler_full_trace_id"]` 항목을 추가합니다. 이미 APM 기능을 설정한 경우, 기존 목록에 해당 플래그를 추가합니다.

  기본적으로 Agent는 트레이스 ID의 하위 64비트만 해싱하고, Collector는 128비트 전체를 해싱합니다. 이 플래그가 없으면 동일한 시드를 사용하더라도 두 구성 요소는 동일한 트레이스에 대해 서로 다른 결정을 내립니다. Agent는 Collector의 `hash_seed` 모드에서만 Collector와 일치하며, 이는 기본값입니다.

<div class="alert alert-danger"><code>DD_OTLP_CONFIG_TRACES_PROBABILISTIC_SAMPLER_SAMPLING_PERCENTAGE</code> 더 이상 사용되지 않으며 다음으로 대체되었습니다 <code>DD_APM_PROBABILISTIC_SAMPLER_SAMPLING_PERCENTAGE</code>대신 사용합니다.</div>

#### 고려 사항 {#considerations-2}

- 확률적 샘플러는 SDK 수준에서 설정된 스팬의 샘플링 우선순위를 무시합니다. 결과적으로 확률적 샘플링은 **[헤드 기반 샘플링][16]과 호환되지 않습니다**. 즉, 헤드 기반 샘플링으로 선택된 트레이스도 확률적 샘플링에 의해 제외될 수 있습니다.
- 확률적 샘플러에 의해 캡처되지 않은 스팬도 Datadog Agent의 [오류 및 희귀 샘플러][12]에 의해 캡처될 수 있습니다.
- `probabilistic_sampler_full_trace_id` 활성화 시 모든 SDK는 [128비트 트레이스 ID][17]를 생성하고 전파해야 합니다. SDK가 트레이스 ID의 상위 64비트를 누락하면 Agent가 해당 SDK의 스팬에 대해 다른 샘플링 결정을 내리게 되어 트레이스가 불완전해집니다.

## Datadog에서 수집된 볼륨 모니터링 {#monitoring-ingested-volumes-in-datadog}

[APM 예상 사용량 대시보드][13]와 `datadog.estimated_usage.apm.ingested_bytes` 메트릭을 사용하여 특정 기간 동안 수집된 볼륨을 확인하세요. 대시보드를 특정 환경 및 서비스로 필터링하여 어떤 서비스가 수집된 볼륨의 가장 큰 비중을 차지하는지 확인하세요.

수집된 볼륨이 예상보다 높으면 샘플링 비율 조정을 고려하세요.

## Unified Service Tagging {#unified-service-tagging}

OpenTelemetry에서 Datadog으로 데이터를 보낼 때, Unified Service Tagging을 사용하여 트레이스 데이터를 연결하는 것이 중요합니다.

Unified Service Tagging을 설정하면 트레이스가 해당 서비스 및 환경에 정확하게 연결됩니다. 이렇게 하면 호스트가 잘못 귀속되는 것을 방지하여 예상치 못한 사용량 및 비용 증가를 막을 수 있습니다.

자세한 내용은 [Unified Service Tagging][18]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/opentelemetry/setup/collector_exporter/
[3]: /ko/opentelemetry/otlp_ingest_in_the_agent
[4]: /ko/tracing/metrics/metrics_namespace/
[5]: https://github.com/open-telemetry/opentelemetry-specification/blob/main/specification/trace/sdk.md#traceidratiobased
[6]: https://github.com/open-telemetry/opentelemetry-specification/blob/main/specification/trace/sdk.md#parentbased
[8]: /ko/tracing/guide/trace_ingestion_volume_control/#effects-of-reducing-trace-ingestion-volume
[9]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/tailsamplingprocessor/README.md
[10]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/probabilisticsamplerprocessor/README.md
[12]: /ko/tracing/trace_pipeline/ingestion_mechanisms/#error-and-rare-traces
[13]: https://app.datadoghq.com/dash/integration/apm_estimated_usage
[15]: /ko/opentelemetry/interoperability/otlp_ingest_in_the_agent/?tab=host
[16]: /ko/tracing/trace_pipeline/ingestion_mechanisms#head-based-sampling
[17]: /ko/tracing/guide/span_and_trace_id_format/#128-bit-trace-ids
[18]: /ko/getting_started/tagging/unified_service_tagging/#opentelemetry
[19]: https://opentelemetry.io/docs/collector/deploy/gateway/
[20]: /ko/opentelemetry/setup/collector_exporter/#span-metrics-connector
[21]: https://opentelemetry.io/docs/specs/otel/trace/tracestate-handling/#sampling-threshold-value-th
[22]: https://github.com/open-telemetry/oteps/blob/main/text/trace/0235-sampling-threshold-in-trace-state.md
[23]: /ko/opentelemetry/instrument/configuration/#sampling-and-trace-metrics
[24]: https://github.com/open-telemetry/opentelemetry-collector-contrib/releases/tag/v0.148.0
[25]: https://github.com/open-telemetry/opentelemetry-collector-contrib/releases/tag/v0.159.0
[26]: https://github.com/DataDog/datadog-agent/releases/tag/7.82.0
[27]: /ko/opentelemetry/ingestion_sampling/#trace-metric-extrapolation-for-datadog-sdks