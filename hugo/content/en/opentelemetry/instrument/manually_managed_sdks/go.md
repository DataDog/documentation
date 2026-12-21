---
title: Instrument Go Applications with OpenTelemetry
description: Build your Go application with the DDOT SDK for Go (Orchestrion) or the upstream OpenTelemetry Go compile-time instrumentation (otelc), configure it with environment variables, and send traces, metrics, and logs over OTLP.
further_reading:
    - link: '/opentelemetry/instrument/code_based_instrumentation/'
      text: 'Create custom spans with the OpenTelemetry API'
      tag: 'Documentation'
    - link: '/opentelemetry/instrument/configuration/'
      text: 'OpenTelemetry environment variable support'
      tag: 'Documentation'
    - link: 'https://github.com/open-telemetry/opentelemetry-go-compile-instrumentation'
      text: 'OpenTelemetry Go compile-time instrumentation'
      tag: 'Source Code'
---

## Overview

Go applications include the OpenTelemetry SDK and its instrumentation at build time. A compile-time instrumentation tool can add them to the binary with no changes to your source code. The binary reads its configuration from environment variables. It sends traces, metrics, and logs over OTLP to an OpenTelemetry Collector or, where you can't run one, directly to Datadog.

- **DDOT SDK for Go** (Preview): `dd-trace-go`, with the environment variables that activate OTLP export and the OpenTelemetry Semantic Conventions. It adds [Datadog-specific capabilities](#enable-datadog-specific-capabilities). Datadog recommends adding it at build time with [Orchestrion][1], its compile-time instrumentation tool. You can also set up `dd-trace-go` and its integration packages in your code with manual instrumentation.
- **Upstream OpenTelemetry SDK for Go**: the OpenTelemetry Go SDK. Add it at build time with `otelc`, the OpenTelemetry Go compile-time instrumentation tool, or set it up in your code with manual instrumentation.

## Build and run

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "DDOT SDK" %}}

**Prerequisites**

- A [supported Go version][30].
- The DDOT SDK for Go:
  - **Minimum version**: v2.12.0. `orchestrion pin` adds the latest version to your `go.mod`.
  - **Supported protocols**: `http/protobuf`
- An OpenTelemetry Collector that the application can reach, or, where you can't run one, the [Datadog OTLP intake](/opentelemetry/instrument/manually_managed_sdks/send_directly/). On Kubernetes, Datadog recommends the [DDOT Collector][31], which is in Preview. On other platforms, Datadog recommends the [Agent's Collector][42]. It runs alongside the Datadog Agent, which some DDOT SDK capabilities need. The [upstream OpenTelemetry Collector][32] also works. You choose the OpenTelemetry SDK and the OpenTelemetry Collector independently.
- Recommended: a [Datadog Agent for the DDOT SDK add-ons](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons), such as Live Debugger and Continuous Profiler.

Run the commands in your Go module's directory.


[30]: /tracing/trace_collection/compatibility/go/
[31]: /opentelemetry/setup/ddot_collector/
[32]: /opentelemetry/setup/collector_exporter/
[42]: /opentelemetry/setup/agent/collector/

Datadog recommends compile-time instrumentation with [Orchestrion][38]. Orchestrion instruments your code and all its dependencies, including the Go standard library, with no source code changes.

1. Set the environment variables. Replace `my-service`, the resource attributes, the `<OTEL_COLLECTOR_HOST>` and `<DATADOG_AGENT_HOST>` placeholders, and `my-app` with your values.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=go
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true
   export DD_LOGS_OTEL_ENABLED=true

   # Let the OpenTelemetry Collector, or the Datadog OTLP intake with compute_stats=true, compute the APM RED metrics (the DDOT SDK computes them too by default)
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
   export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
   ```

   **To send directly to Datadog instead**, where you can't run an OpenTelemetry Collector, replace the `OTEL_EXPORTER_OTLP_ENDPOINT` line with the following lines, and replace `<DATADOG_API_KEY>` with your Datadog API key. See [Send OpenTelemetry Data Directly to Datadog](/opentelemetry/instrument/manually_managed_sdks/send_directly/).

   ```shell
   export OTEL_EXPORTER_OTLP_ENDPOINT=https://otlp.{{< region-param key="dd_site" >}}
   export OTEL_EXPORTER_OTLP_HEADERS=dd-api-key=<DATADOG_API_KEY>,compute_stats=true
   ```

   Without a Datadog Agent, the DDOT SDK logs failed connections to `localhost:8126`, which don't affect the OTLP export: the [add-ons that need the Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons) are off. The DDOT SDK for Go exports only the logs of the OpenTelemetry Logs API over OTLP, not `log` or `log/slog` output.

2. Install Orchestrion, and register it and the DDOT SDK for Go in your go.mod:

   ```shell
   go install github.com/DataDog/orchestrion@latest
   orchestrion pin
   ```

3. Build the application with the DDOT SDK, then start it:

   ```shell
   orchestrion go build -o my-app .
   ./my-app
   ```

Keep the four variables that activate DDOT SDKs and `DD_LOGS_OTEL_ENABLED=true`. Commit the `go.mod`, `go.sum`, and `orchestrion.tool.go` changes that `orchestrion pin` makes, so every build uses the same versions.

To correlate the logs collected from files or standard output with traces, add the trace and span IDs to your logs with the [Go log integrations][5], for example the logrus hook. The `datadog.log.source` resource attribute activates the Datadog [log integration pipeline][4] that parses these logs. On Kubernetes, you can set it with the `resource.opentelemetry.io/datadog.log.source` pod annotation instead.

[4]: /opentelemetry/config/log_collection/#activate-log-integration-pipelines
[5]: /tracing/other_telemetry/connect_logs_and_traces/go/

The Datadog Agent serves only the Datadog-specific capabilities. Your traces, metrics, and logs go to the OpenTelemetry Collector whether or not you deploy the Datadog Agent. See [The Datadog Agent for the add-ons](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

**Manual instrumentation without Orchestrion**: You can also set up the DDOT SDK for Go in your code, with the integration packages of the libraries you use, for example `net/http`. Keep the environment variables above. Add the DDOT SDK and the integration packages to your module, and start the tracer at the beginning of `main`. Then build and run the application as usual:

```shell
go get github.com/DataDog/dd-trace-go/v2 \
  github.com/DataDog/dd-trace-go/contrib/net/http/v2
go build -o my-app .
./my-app
```

For the code that starts the tracer, see [Library Configuration][2]. For the integration packages of each library, see [Go compatibility requirements][3].

[38]: https://github.com/DataDog/orchestrion
[2]: /tracing/trace_collection/library_config/go/
[3]: /tracing/trace_collection/compatibility/go/

{{% /tab %}}
{{% tab "Upstream OpenTelemetry SDK" %}}

**Prerequisites**

- A Go version that the [upstream OpenTelemetry SDK for Go supports][33]. For the Go version that `otelc` requires, see its [README][36].
- An OpenTelemetry Collector that the application can reach, or, where you can't run one, the [Datadog OTLP intake](/opentelemetry/instrument/manually_managed_sdks/send_directly/). Datadog recommends the [DDOT Collector][34], which is in Preview. The [upstream OpenTelemetry Collector][35] also works. You choose the OpenTelemetry SDK and the OpenTelemetry Collector independently.

Run the commands in your Go module's directory.


[33]: https://github.com/open-telemetry/opentelemetry-go#compatibility
[34]: /opentelemetry/setup/ddot_collector/
[35]: /opentelemetry/setup/collector_exporter/
[36]: https://github.com/open-telemetry/opentelemetry-go-compile-instrumentation

1. Set the environment variables. Replace `my-service`, the resource attributes, the `<OTEL_COLLECTOR_HOST>` placeholder, and `my-app` with your values.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=go
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Export traces, metrics, and logs over OTLP
   export OTEL_TRACES_EXPORTER=otlp
   export OTEL_METRICS_EXPORTER=otlp
   export OTEL_LOGS_EXPORTER=otlp
   ```

   **To send directly to Datadog instead**, where you can't run an OpenTelemetry Collector, replace the `OTEL_EXPORTER_OTLP_ENDPOINT` line with the following lines, and replace `<DATADOG_API_KEY>` with your Datadog API key. See [Send OpenTelemetry Data Directly to Datadog](/opentelemetry/instrument/manually_managed_sdks/send_directly/).

   ```shell
   export OTEL_EXPORTER_OTLP_ENDPOINT=https://otlp.{{< region-param key="dd_site" >}}
   export OTEL_EXPORTER_OTLP_HEADERS=dd-api-key=<DATADOG_API_KEY>,compute_stats=true
   ```

2. Add otelc, the OpenTelemetry Go compile-time instrumentation tool, as a tool dependency of your module:

   ```shell
   go get -tool go.opentelemetry.io/otelc/tool/cmd/otelc
   ```

3. Build the application with the upstream OpenTelemetry SDK, then start it:

   ```shell
   go tool otelc go build -o my-app .
   ./my-app
   ```

To pin the instrumentation packages in your `go.mod`, run `go tool otelc pin` and commit the files it generates.

**Manual instrumentation without `otelc`**: You can also set up the upstream OpenTelemetry SDK for Go in your code, with instrumentation libraries for the packages you use. Keep the core configuration above, because the OTLP exporters of the OpenTelemetry SDK read the same environment variables. Add the upstream OpenTelemetry SDK and the OTLP HTTP exporters to your module, and initialize the tracer, meter, and logger providers at the start of `main`. Then build and run the application as usual:

```shell
go get go.opentelemetry.io/otel \
  go.opentelemetry.io/otel/sdk \
  go.opentelemetry.io/otel/sdk/metric \
  go.opentelemetry.io/otel/sdk/log \
  go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp \
  go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetrichttp \
  go.opentelemetry.io/otel/exporters/otlp/otlplog/otlploghttp
go build -o my-app .
./my-app
```

For the initialization code, see [OpenTelemetry Go instrumentation][37] in the OpenTelemetry documentation.

[37]: https://opentelemetry.io/docs/languages/go/instrumentation/

{{% /tab %}}
{{< /tabs >}}

To switch between the DDOT SDK and the upstream OpenTelemetry SDK, change the build tool and the DDOT SDK variables, and rebuild. The core configuration and your OpenTelemetry API instrumentation stay the same.

### Containers

Set the same environment variables with `ENV` in the Dockerfile or in the container specification. Build the binary in the Dockerfile with the build tool, for example `RUN orchestrion go build -o my-app .`. For a complete example, including build caching, see [Orchestrion in a Dockerfile][6].

On Kubernetes, the OpenTelemetry Operator doesn't install the OpenTelemetry SDK in Go applications, because Go applications include it at build time.

## Configure

The DDOT SDK and the upstream OpenTelemetry SDK for Go both read the standard OpenTelemetry environment variables, such as `OTEL_PROPAGATORS` and `OTEL_TRACES_SAMPLER`. You configure DDOT SDKs with environment variables. See the [environment variable reference][7].

### Runtime metrics

To export the Go runtime metrics over OTLP, with OpenTelemetry Semantic Conventions names, set `DD_RUNTIME_METRICS_ENABLED=true`. See [OpenTelemetry runtime metrics][41].

## Enable Datadog-specific capabilities

With the DDOT SDK for Go, you can use Datadog-specific capabilities such as:

- [Continuous Profiler][8]: CPU, memory, and lock profiles. Needs the Datadog Agent.
- [SQL query-level Database Monitoring][9]: connects database queries with the traces that run them.
- [Data Streams Monitoring][10]: end-to-end latency and throughput of your queues and streams. Needs the Datadog Agent.
- [Live Debugger][11] and [Dynamic Instrumentation][12]: inspect and instrument running code from the Datadog UI, with no redeploy. They need the Datadog Agent for Remote Configuration.

To turn them on, add variables like these to the DDOT SDK environment variables above:

```shell
# Continuous Profiler
export DD_PROFILING_ENABLED=true

# SQL query-level Database Monitoring: service passes the service name to the database,
# full also passes the trace context, disabled turns propagation off
export DD_DBM_PROPAGATION_MODE=service

# Data Streams Monitoring
export DD_DATA_STREAMS_ENABLED=true
```

For the capabilities, their minimum versions, and their requirements, see [Feature Compatibility][13].

## Verify

1. Check the effective configuration of the OpenTelemetry SDK. With DDOT SDKs, use the [startup logs][14].
2. Generate traffic, then find the service's traces in the [Trace Explorer][15], its metrics in the [Metrics Explorer][16], and its logs in the [Log Explorer][17].

For missing telemetry and other problems, see [Troubleshoot application instrumentation][18].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/orchestrion
[6]: /tracing/guide/orchestrion_dockerfile/
[7]: /opentelemetry/instrument/configuration/
[8]: /profiler/enabling/?prog_lang=go
[9]: /database_monitoring/connect_dbm_and_apm/
[10]: /data_streams/
[11]: /tracing/live_debugger/
[12]: /tracing/trace_collection/dynamic_instrumentation/
[13]: /opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[14]: /tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[15]: /tracing/trace_explorer/
[16]: /metrics/explorer/
[17]: /logs/explorer/
[18]: /opentelemetry/instrument/troubleshooting/
[41]: /tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp
