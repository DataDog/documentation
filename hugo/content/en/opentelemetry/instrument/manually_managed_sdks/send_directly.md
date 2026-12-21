---
title: Send OpenTelemetry Data Directly to Datadog
description: "Send traces, metrics, and logs from a DDOT SDK or an upstream OpenTelemetry SDK straight to the Datadog OTLP intake, with no OpenTelemetry Collector: to get started or run a trial, and where you can't install an OpenTelemetry Collector, such as on some serverless and managed platforms."
further_reading:
    - link: '/opentelemetry/setup/otlp_ingest/'
      text: 'Datadog OTLP Intake Endpoint'
      tag: 'Documentation'
    - link: '/opentelemetry/setup/otlp_ingest/serverless/'
      text: 'OTLP Intake for Serverless'
      tag: 'Documentation'
    - link: '/opentelemetry/instrument/configuration/'
      text: 'OpenTelemetry environment variable support'
      tag: 'Documentation'
---

## Overview

A manually managed OpenTelemetry SDK can send its traces, metrics, and logs over OTLP straight to the [Datadog OTLP intake][1], with no OpenTelemetry Collector in between. The setup is the same for DDOT SDKs and upstream OpenTelemetry SDKs: only the OTLP endpoint and headers change.

Sending directly is a good way to get started, evaluate OpenTelemetry with Datadog, or run a trial, and it's the way to go where you can't install an OpenTelemetry Collector, such as on some serverless platforms (see [OTLP Intake for Serverless][3]) and managed platforms (see [OTLP Intake for Managed Platforms][17]). It's also a valid choice for any workload where you prefer not to run an OpenTelemetry Collector.

Wherever you can install one, including on Kubernetes, VMs, hosts, and bare metal, Datadog recommends an [OpenTelemetry Collector][2] for what it adds:

- A buffer and retries outside the application process.
- A central place for tail sampling, redaction, and enrichment, such as Kubernetes and cloud attributes.
- One place for the Datadog API key, instead of one in every workload.
- Configuration changes, such as a new sampling rule, without redeploying the application.

To move an application to an OpenTelemetry Collector later, change the OTLP endpoint and remove the headers. The rest of the configuration stays the same.

## Prerequisites

- A [Datadog API key][4].
- An OpenTelemetry SDK that exports OTLP over `http/protobuf` or `http/json`. The Datadog OTLP intake doesn't support `grpc`. See [Language specifics](#language-specifics) for the SDKs that default to `grpc`.

## Configure the OpenTelemetry SDK

Follow the steps for your language in [Manually Managed OpenTelemetry SDKs][5], and replace the `OTEL_EXPORTER_OTLP_ENDPOINT` line with the following lines. Replace `<DATADOG_API_KEY>` with your Datadog API key.

```shell
export OTEL_EXPORTER_OTLP_ENDPOINT=https://otlp.{{< region-param key="dd_site" >}}
export OTEL_EXPORTER_OTLP_HEADERS=dd-api-key=<DATADOG_API_KEY>,compute_stats=true
```

The rest of the configuration stays the same, including `OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta` and, for DDOT SDKs, `OTEL_TRACES_SPAN_METRICS_ENABLED=false`. For logs, choose one of these options:

- **Send logs over OTLP**: With DDOT SDKs, set `DD_LOGS_OTEL_ENABLED=true`. See [Language specifics](#language-specifics) for the logs that each OpenTelemetry SDK exports.
- **Collect logs with another technology**: Keep the logs on the standard output or in files, and collect them with your platform's log forwarding or another [Datadog log collection][18] method. With `DD_LOGS_INJECTION=true`, DDOT SDKs add the trace and span IDs to these logs, so they correlate with traces. In Go, add them with the [Go log integrations][19]. Keep `DD_LOGS_OTEL_ENABLED=false` in that case, so that the logs don't reach Datadog twice.

Without a Datadog Agent, the DDOT SDK logs failed connections to `localhost:8126`. They don't affect the OTLP export: they mean that the [add-ons that need the Datadog Agent][16], such as Live Debugger and Continuous Profiler, are off.

- **One endpoint for the three signals**: The OpenTelemetry SDK appends `/v1/traces`, `/v1/metrics`, and `/v1/logs` to `OTEL_EXPORTER_OTLP_ENDPOINT`.
- **`compute_stats=true`**: The traces intake computes the APM RED metrics (fka [trace metrics][6]). Without it, the APM service pages have no RED metrics. The metrics and logs intakes ignore it, so one header value serves the three signals.
- **Resource attributes as metric tags (recommended)**: Append `dd-otel-metric-config=%7B%22resource_attributes_as_tags%22%3Atrue%2C%22instrumentation_scope_metadata_as_tags%22%3Atrue%7D` to `OTEL_EXPORTER_OTLP_HEADERS`. This percent-encoded JSON value turns on `resource_attributes_as_tags` and `instrumentation_scope_metadata_as_tags`, so metrics get tags such as `k8s.pod.name` and `instrumentation_scope`, like through an OpenTelemetry Collector. Resource attributes can add many tags: see [Configure the metric translator][20].
- **Delta temporality**: The metrics intake drops cumulative monotonic sums and histograms. See [Configure delta temporality][7].
- **The API key**: Treat the whole `OTEL_EXPORTER_OTLP_HEADERS` value as a secret. Read it from your platform's secret store, and keep it out of source control and images.

### Add host attributes

With no OpenTelemetry Collector or Datadog Agent, nothing adds the host or platform to your telemetry. Set them in the OpenTelemetry SDK, with its resource detectors or with `OTEL_RESOURCE_ATTRIBUTES`, for example `host.name` on a host or VM. Otherwise, Datadog can't correlate the telemetry with infrastructure. For the attributes of each serverless platform, see [OTLP Intake for Serverless][3].

## Language specifics

| Language | Protocol | Logs |
|---|---|---|
| Java | The DDOT SDK and the upstream OpenTelemetry SDK Java agent default to `http/protobuf`. The upstream SDK autoconfiguration module (`opentelemetry-sdk-extension-autoconfigure`) defaults to `grpc`: set `OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf`. | The DDOT SDK exports only the logs of the OpenTelemetry Logs API, not Log4j 2, Logback, or `java.util.logging`. To send those logs directly, use the upstream OpenTelemetry SDK Java agent, or collect them from the standard output. |
| .NET | The upstream OpenTelemetry .NET automatic instrumentation defaults to `http/protobuf`. The upstream OpenTelemetry .NET SDK configured in code defaults to `grpc`: set `OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf`. | The DDOT SDK and the upstream OpenTelemetry SDK export `ILogger` logs. |
| Node.js | Leave `OTEL_EXPORTER_OTLP_PROTOCOL` unset. The DDOT SDK exports traces over `http/json`. | The DDOT SDK exports only the logs of the OpenTelemetry Logs API, not pino or winston. To send those logs directly, use the upstream OpenTelemetry SDK, or collect them from the standard output. |
| Python | The upstream `opentelemetry-distro` defaults to `grpc`. Set `OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf` for the DDOT SDK and the upstream OpenTelemetry SDK. | The DDOT SDK exports the `logging` module logs with `DD_LOGS_OTEL_ENABLED=true`. The upstream OpenTelemetry SDK exports them with `OTEL_PYTHON_LOGGING_AUTO_INSTRUMENTATION_ENABLED=true`. You can also collect them with another technology instead. |
| Go | `http/protobuf` by default. | The DDOT SDK exports only the logs of the OpenTelemetry Logs API, not `log` or `log/slog`. Collect those from the standard output. |

If your application sets up the OpenTelemetry SDK in code, leave the endpoint and headers out of the code, so that the OpenTelemetry SDK reads these environment variables. For the options of each signal, such as the `dd-otel-metric-config` and `dd-otel-log-config` headers, see the [OTLP traces intake][8], [metrics intake][9], and [logs intake][10] pages.

## Verify

1. Generate traffic, then find the service's traces in the [Trace Explorer][11], its metrics in the [Metrics Explorer][12], and its logs in the [Log Explorer][13].
2. If nothing arrives, check the OpenTelemetry SDK's export errors:
   - **403 Forbidden**: The API key is missing, invalid, or for another Datadog site.
   - **413 Request Entity Too Large**: Reduce the export batch size. See [Intake limits][14].
   - **gRPC status code errors**: The OpenTelemetry SDK exports over `grpc`. Set `OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf`.

For other problems, see [Troubleshoot application instrumentation][15].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/setup/otlp_ingest/
[2]: /opentelemetry/setup/
[3]: /opentelemetry/setup/otlp_ingest/serverless/
[4]: https://app.datadoghq.com/organization-settings/api-keys
[5]: /opentelemetry/instrument/manually_managed_sdks/#choose-your-language
[6]: /tracing/metrics/metrics_namespace/
[7]: /opentelemetry/guide/otlp_delta_temporality/
[8]: /opentelemetry/setup/otlp_ingest/traces/
[9]: /opentelemetry/setup/otlp_ingest/metrics/
[10]: /opentelemetry/setup/otlp_ingest/logs/
[11]: /tracing/trace_explorer/
[12]: /metrics/explorer/
[13]: /logs/explorer/
[14]: /opentelemetry/setup/otlp_ingest/#intake-limits
[15]: /opentelemetry/instrument/troubleshooting/
[16]: /opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons
[17]: /opentelemetry/setup/otlp_ingest/managed_platforms/
[18]: /logs/log_collection/
[19]: /tracing/other_telemetry/connect_logs_and_traces/go/
[20]: /opentelemetry/setup/otlp_ingest/metrics/#optional-configure-the-metric-translator
