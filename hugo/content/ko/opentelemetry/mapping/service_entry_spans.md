---
aliases:
- /ko/opentelemetry/guide/service_entry_spans_mapping/
- /ko/opentelemetry/schema_semantics/service_entry_spans/
further_reading:
- link: /opentelemetry/integrations/trace_metrics
  tag: Documentation
  text: OpenTelemetry 트레이스 메트릭
title: 서비스 엔트리 스팬에 OpenTelemetry 시맨틱 규칙 매핑
---
## Overview {#overview}
Datadog은 [트레이스 메트릭][2] 및 [APM Trace Explorer][3]와 같은 기능을 위해 플랫폼 전반에서 [서비스 진입 스팬][1]을 사용합니다. 이 규칙은 Datadog 고유의 것이지만, 아래의 옵트인 가이드에 따라 OpenTelemetry의 [`SpanKind`][4] 속성에서 매핑할 수 있습니다.

## 설정 {#setup}

요구 사항 및 구성은 수집 경로에 따라 다릅니다.

{{< tabs >}}
{{% tab "OTLP HTTP 및 span_metrics" %}}

이 설정에는 OpenTelemetry Collector Contrib v0.154.0 이상이 필요합니다.

[권장되는 OpenTelemetry Collector 구성][6]을 사용하세요. 해당 `span_metrics` 차원을 사용하면 Datadog이 추가 구성 없이 서비스 진입 스팬과 작업 이름을 식별할 수 있습니다.

[6]: /ko/opentelemetry/setup/collector_exporter/#span-metrics-connector
{{% /tab %}}
{{% tab "Datadog Exporter 및 Connector" %}}

이 설정에는 OpenTelemetry Collector Contrib v0.100.0 이상이 필요합니다.

새로운 서비스 진입 스팬 식별 로직을 활성화하려면 [Datadog exporter][2] 및 [Datadog connector][1]에서 `traces::compute_top_level_by_span_kind` 구성 옵션의 값을 `true`로 설정하세요. 두 구성 요소를 모두 사용하는 경우 두 곳 모두에서 옵션을 설정하세요. 이 옵션의 기본값은 `false`입니다.

DDOT Collector의 기본 구성은 Datadog connector에서 `compute_top_level_by_span_kind: true` 값을 설정하지만, Datadog exporter에서는 설정하지 않습니다.

별도의 `traces::compute_stats_by_span_kind` 옵션의 기본값은 `true`입니다. 이는 `span.kind`이 서버, 컨슈머, 클라이언트 또는 프로듀서인 스팬에 대한 트레이스 메트릭을 계산합니다. 어떤 스팬이 서비스 진입 스팬인지 변경하지는 않습니다.

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/v0.100.0/connector/datadogconnector/examples/config.yaml#L48-L53
[2]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/v0.100.0/exporter/datadogexporter/examples/collector.yaml#L365-L370
{{% /tab %}}
{{% tab "Datadog Agent의 OTLP 수집 파이프라인" %}}

이 설정에는 Datadog Agent v7.53.0 이상이 필요합니다.

새로운 서비스 진입 스팬 식별 로직을 활성화하려면 Datadog Agent 구성의 [apm_config.features][1]에 `"enable_otlp_compute_top_level_by_span_kind"` 항목을 추가하거나 `DD_APM_FEATURES` 환경 변수에 추가하세요.

[1]: https://github.com/DataDog/datadog-agent/blob/main/pkg/config/example/datadog-agent_linux.yaml.example
{{% /tab %}}
{{< /tabs >}}

## 지원되는 규칙 {#supported-conventions}

[트레이스 메트릭][2]는 서비스 진입 스팬 및 측정된 스팬에 대해 생성됩니다. 이러한 스팬 규약은 Datadog 고유의 것이므로, OpenTelemetry 스팬은 다음 매핑을 사용하여 식별됩니다.
| OpenTelemetry 규약 | Datadog 규약 |
| --- | --- |
| 루트 스팬 | 서비스 진입 스팬 |
| 서버 스팬 (`span.kind: server`) | 서비스 진입 스팬 |
| 컨슈머 스팬 (`span.kind: consumer`) | 서비스 진입 스팬 |
| 클라이언트 스팬 (`span.kind: client`) | 측정된 스팬 |
| 프로듀서 스팬 (`span.kind: producer`) | 측정된 스팬 |
| 내부 스팬 (`span.kind: internal`) | 트레이스 메트릭 생성 없음 |

## 마이그레이션 {#migration}

이 새로운 서비스 진입 스팬 식별 로직은 트레이스 메트릭을 생성하는 스팬의 수를 증가시킬 수 있으며, 이는 트레이스 메트릭을 기반으로 하는 기존 모니터에 영향을 줄 수 있습니다. 내부 스팬만 있는 사용자는 트레이스 메트릭이 감소합니다.

트레이스 메트릭을 기반으로 하는 기존 모니터가 있는 경우, 이 변경 사항으로 인해 트레이스 메트릭의 일관성이 향상되므로 업그레이드 후 모니터를 업데이트할 수 있습니다. 내부 스팬만 있는 경우, 트레이스 메트릭과 서비스 진입 스팬을 받으려면 위 표에 따라 계측을 업데이트하세요.

[`SpanKind`][4]은 일반적으로 스팬이 생성될 때 설정되지만, OpenTelemetry Collector의 [transform processor][5]를 사용하여 위 매핑을 제어함으로써 업데이트할 수도 있습니다. 예를 들어, 내부 스팬에 대한 트레이스 메트릭이 필요한 경우, 다음 구성은 `http.path: "/health"`이 있는 내부 스팬을 클라이언트 스팬으로 변환합니다.

```yaml
  transform:
    trace_statements:
      - context: span
        statements:
          - set(kind.string, "Client") where kind.string == "Internal" and attributes["http.path"] == "/health"
```

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/ko/glossary/#service-entry-span
[2]: https://docs.datadoghq.com/ko/opentelemetry/integrations/trace_metrics/
[3]: https://docs.datadoghq.com/ko/tracing/trace_explorer
[4]: https://opentelemetry.io/docs/specs/otel/trace/api/#spankind
[5]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/transformprocessor/README.md