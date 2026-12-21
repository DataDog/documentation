---
title: Send OpenTelemetry Data Directly to Datadog
description: Send traces, metrics, and logs from a DDOT SDK or an upstream OpenTelemetry SDK straight to the Datadog OTLP intake, with no OpenTelemetry Collector, for serverless, single hosts, and quick trials.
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

A manually managed OpenTelemetry SDK can send its traces, metrics, and logs over OTLP straight to the [Datadog OTLP intake][1], with no OpenTelemetry Collector in between. The setup is the same for DDOT SDKs and upstream OpenTelemetry SDKs: only the OTLP endpoint and two HTTP headers change.

Datadog recommends an [OpenTelemetry Collector][2] wherever you can run one, including on Kubernetes, hosts, and VMs. When the application sends directly to Datadog:

- The application holds the telemetry it can't send yet. There's no buffer or retry outside the application process.
- There's no central place for tail sampling, redaction, or enrichment, such as Kubernetes and cloud attributes.
- Every workload needs a Datadog API key.
- Every configuration change, such as a new sampling rule, means redeploying the application.

Send directly to Datadog where you can't run an OpenTelemetry Collector, or where it costs more than it gives:

- Serverless functions and containers, such as AWS Lambda, AWS Fargate, Google Cloud Run, and Azure Container Apps. See also [OTLP Intake for Serverless][3].
- A single host or VM, and small edge setups.
- Local development, tests, and quick trials.

On Kubernetes, use an OpenTelemetry Collector. To move an application to a Collector later, change the OTLP endpoint and remove the headers. The rest of the configuration stays the same.

## Prerequisites

- A [Datadog API key][4].
- An OpenTelemetry SDK that exports OTLP over `http/protobuf` or `http/json`. The Datadog OTLP intake doesn't support `grpc`. See [Language specifics](#language-specifics) for the SDKs that default to `grpc`.

## Configure the OpenTelemetry SDK

Follow the steps of your language page, such as [Java][5], and replace the OTLP export to the OpenTelemetry Collector with the variables below. Replace `my-service`, the resource attributes, and `<DATADOG_API_KEY>` with your values.

{{< tabs >}}
{{% tab "DDOT SDK" %}}

```shell
# Core configuration: service identity and log source
export OTEL_SERVICE_NAME=my-service
export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0
export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

# OTLP export to the Datadog OTLP intake
export OTEL_EXPORTER_OTLP_ENDPOINT=https://otlp.{{< region-param key="dd_site" >}}
export OTEL_EXPORTER_OTLP_HEADERS=dd-api-key=<DATADOG_API_KEY>,compute_stats=true

# Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
export OTEL_TRACES_EXPORTER=otlp
export DD_TRACE_OTEL_ENABLED=true
export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
export DD_METRICS_OTEL_ENABLED=true
export DD_LOGS_OTEL_ENABLED=true

# Let the Datadog OTLP intake compute the RED metrics (compute_stats=true)
export OTEL_TRACES_SPAN_METRICS_ENABLED=false
```

Without a Datadog Agent, the DDOT SDK logs failed connections to `localhost:8126`. They don't affect the OTLP export: they mean that the add-ons that need the [Datadog Agent][1], such as Live Debugger and Continuous Profiler, are off.

[1]: /opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons

{{% /tab %}}
{{% tab "Upstream OpenTelemetry SDK" %}}

```shell
# Core configuration: service identity and log source
export OTEL_SERVICE_NAME=my-service
export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0
export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

# OTLP export to the Datadog OTLP intake
export OTEL_EXPORTER_OTLP_ENDPOINT=https://otlp.{{< region-param key="dd_site" >}}
export OTEL_EXPORTER_OTLP_HEADERS=dd-api-key=<DATADOG_API_KEY>,compute_stats=true
```

{{% /tab %}}
{{< /tabs >}}

- **One endpoint for the three signals**: The OpenTelemetry SDK appends `/v1/traces`, `/v1/metrics`, and `/v1/logs` to `OTEL_EXPORTER_OTLP_ENDPOINT`.
- **`compute_stats=true`**: The traces intake computes the APM RED metrics (requests, errors, and duration), which the Datadog documentation calls [trace metrics][6]. Without it, the APM service pages have no RED metrics. The metrics and logs intakes ignore it, so one header value serves the three signals.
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
| Python | The upstream `opentelemetry-distro` defaults to `grpc`. Set `OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf` for the DDOT SDK and the upstream OpenTelemetry SDK. | The DDOT SDK and the upstream OpenTelemetry SDK export the `logging` module logs. |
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
[5]: /opentelemetry/instrument/manually_managed_sdks/java/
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
