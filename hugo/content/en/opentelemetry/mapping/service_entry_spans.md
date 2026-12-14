---
title: Mapping OpenTelemetry Semantic Conventions to Service-entry Spans
aliases:
  - /opentelemetry/guide/service_entry_spans_mapping/
  - /opentelemetry/schema_semantics/service_entry_spans/
further_reading:
- link: "/opentelemetry/integrations/trace_metrics"
  tag: "Documentation"
  text: "OpenTelemetry Trace Metrics"
---

## Overview
Datadog uses [service-entry spans][1] throughout the platform for features such as [Trace Metrics][2] and the [APM Trace Explorer][3]. This convention is unique to Datadog, but can be mapped from the [`SpanKind`][4] attribute in OpenTelemetry by following the opt-in guide below.

## Setup

Requirements and configuration depend on your ingestion path:

{{< tabs >}}
{{% tab "OTLP HTTP and span_metrics" %}}

This setup requires OpenTelemetry Collector Contrib v0.154.0 or later.

Use the [recommended OpenTelemetry Collector configuration][6]. Its `span_metrics` dimensions enable Datadog to identify service-entry spans and operation names without additional configuration.

[6]: /opentelemetry/setup/collector_exporter/#span-metrics-connector
{{% /tab %}}
{{% tab "Datadog Exporter and Connector" %}}

This setup requires OpenTelemetry Collector Contrib v0.100.0 or later.

The new service-entry span identification logic can be enabled by setting the `traces::compute_top_level_by_span_kind` config option to true in the [Datadog exporter][2] and [Datadog connector][1]. This config option needs to be enabled in both the exporter and connector if both components are being used. The option defaults to `false`.

The default configuration of the DDOT Collector sets `compute_top_level_by_span_kind: true` in the Datadog connector, but not in the Datadog exporter.

**Note**: The separate `traces::compute_stats_by_span_kind` option defaults to `true`. It computes trace metrics for spans with a server, consumer, client, or producer `span.kind`, but it does not change which spans are service-entry spans.

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/v0.100.0/connector/datadogconnector/examples/config.yaml#L48-L53
[2]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/v0.100.0/exporter/datadogexporter/examples/collector.yaml#L365-L370
{{% /tab %}}
{{% tab "OTLP ingest pipeline in the Datadog Agent" %}}

This setup requires Datadog Agent v7.53.0 or later.

The new service-entry span identification logic can be enabled by adding `"enable_otlp_compute_top_level_by_span_kind"` to [apm_config.features][1] in the Datadog Agent config, or to the `DD_APM_FEATURES` environment variable.

[1]: https://github.com/DataDog/datadog-agent/blob/main/pkg/config/example/datadog-agent_linux.yaml.example
{{% /tab %}}
{{< /tabs >}}

## Supported conventions

[Trace Metrics][2] are generated for service entry spans and measured spans. These span conventions are unique to Datadog, so OpenTelemetry spans are identified with the following mapping:
| OpenTelemetry Convention | Datadog Convention |
| --- | --- |
| Root span | Service entry span |
| Server span (`span.kind: server`) | Service entry span |
| Consumer span (`span.kind: consumer`) | Service entry span |
| Client span (`span.kind: client`) | Measured span |
| Producer span (`span.kind: producer`) | Measured span |
| Internal span (`span.kind: internal`) | No trace metrics generated |

## Migration

This new service-entry span identification logic may increase the number of spans that generate trace metrics, which may affect existing monitors that are based on trace metrics. Users who only have internal spans will see a decrease in trace metrics.

If you have existing monitors based on trace metrics, you can update them after upgrading since this change introduces more consistency in trace metrics. If you only have internal spans, update your instrumentation according to the above table to receive trace metrics and service-entry spans.

[`SpanKind`][4] is typically set when a span is created, but can also be updated by using the [transform processor][5] in the OpenTelemetry Collector to control the mapping above. For example, if trace metrics are desired for an internal span, the following configuration transforms an internal span with `http.path: "/health"` into a client span:
```yaml
  transform:
    trace_statements:
      - context: span
        statements:
          - set(kind.string, "Client") where kind.string == "Internal" and attributes["http.path"] == "/health"
```

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/glossary/#service-entry-span
[2]: https://docs.datadoghq.com/opentelemetry/integrations/trace_metrics/
[3]: https://docs.datadoghq.com/tracing/trace_explorer
[4]: https://opentelemetry.io/docs/specs/otel/trace/api/#spankind
[5]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/transformprocessor/README.md
