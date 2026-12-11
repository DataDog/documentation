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

Go applications include the OpenTelemetry SDK and its instrumentation at build time. A compile-time instrumentation tool can add them to the binary with no changes to your source code, or you can set up the OpenTelemetry SDK and the instrumentation libraries in your code. The binary then reads its configuration from environment variables, and sends traces, metrics, and logs over OTLP to an OpenTelemetry Collector.

- **DDOT SDK for Go** (Preview): `dd-trace-go`, with the environment variables that activate OTLP export and the OpenTelemetry Semantic Conventions. Datadog recommends adding it at build time with [Orchestrion][1], its compile-time instrumentation tool; manual instrumentation, with `dd-trace-go` and its integration packages set up in your code, is also supported. It adds Datadog-specific capabilities such as Live Debugger, Dynamic Instrumentation, SQL query-level Database Monitoring, Data Streams Monitoring, and Continuous Profiler.
- **Upstream OpenTelemetry SDK for Go**: the OpenTelemetry Go SDK, added at build time by the OpenTelemetry Go compile-time instrumentation tool, `otelc`, or set up in your code with manual instrumentation.

## Build and run

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "DDOT SDK" %}}

**Prerequisites**

- A [supported Go version][30].
- The DDOT SDK for Go:
  - **Minimum version**: v2.12.0. `orchestrion pin` adds the latest version to your `go.mod`.
  - **Supported protocols**: `http/protobuf`
- An OTLP receiver that the application can reach. Datadog recommends the [DDOT Collector][31], which is in Public Preview. The [upstream OpenTelemetry Collector][32] also works: you choose the OpenTelemetry SDK and the OpenTelemetry Collector independently.
- Recommended, for the Datadog-specific capabilities: a Datadog Agent deployed alongside the OpenTelemetry setup, only for the DDOT SDK add-ons. It collects no core OpenTelemetry telemetry.

Set the environment variables, install Orchestrion, build the application with it, and start the binary. Run the commands in your Go module's directory. Replace `my-service`, the resource attributes, the `<OTEL_COLLECTOR_HOST>` and `<DATADOG_AGENT_HOST>` placeholders, and `my-app` with your values.

[30]: /tracing/trace_collection/compatibility/go/
[31]: /opentelemetry/setup/ddot_collector/
[32]: /opentelemetry/setup/collector_exporter/

Datadog recommends compile-time instrumentation with [Orchestrion][38]: it instruments your code and all its dependencies, including the Go standard library, with no source code changes.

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

# Let the OpenTelemetry Collector compute the RED metrics (the DDOT SDK computes them too by default)
export OTEL_TRACES_SPAN_METRICS_ENABLED=false

# Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
export DD_AGENT_HOST=<DATADOG_AGENT_HOST>

# Install Orchestrion, and register it and the DDOT SDK for Go in your go.mod
go install github.com/DataDog/orchestrion@latest
orchestrion pin

# Build the application with the DDOT SDK, then start it
orchestrion go build -o my-app .
./my-app
```

Keep the four variables that activate DDOT SDKs, and `DD_LOGS_OTEL_ENABLED=true`. Commit the `go.mod`, `go.sum`, and `orchestrion.tool.go` changes that `orchestrion pin` makes, so every build uses the same versions.

To correlate the logs collected from files or standard output with traces, add the trace and span IDs to your logs with the [Go log integrations][5], for example the logrus hook. The `datadog.log.source` resource attribute activates the Datadog [log integration pipeline][4] that parses these logs. On Kubernetes, you can set it with the `resource.opentelemetry.io/datadog.log.source` pod annotation instead.

[4]: /opentelemetry/config/log_collection/#activate-log-integration-pipelines
[5]: /tracing/other_telemetry/connect_logs_and_traces/go/

The Datadog Agent is only used for the Datadog-specific capabilities: it proxies Remote Configuration and transports the data of these capabilities, such as Continuous Profiler profiles. It collects no core OpenTelemetry telemetry: traces, metrics, and logs keep flowing over OTLP to the OpenTelemetry Collector. Without it, those capabilities are off, and your traces, metrics, and logs are unchanged.

**Without Orchestrion: manual instrumentation.** You can also set up the DDOT SDK for Go in your code, and add the integration packages of the libraries you use, for example `net/http`. Keep the environment variables above. Add the DDOT SDK and the integration packages to your module, start the tracer at the start of `main`, then build and run the application as usual:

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

- A Go version that the [upstream OpenTelemetry SDK for Go supports][33]. For `otelc`, see the Go version that its [README][36] requires.
- An OTLP receiver that the application can reach. Datadog recommends the [DDOT Collector][34], which is in Public Preview. The [upstream OpenTelemetry Collector][35] also works: you choose the OpenTelemetry SDK and the OpenTelemetry Collector independently.

Set the environment variables, install `otelc`, build the application with it, and start the binary. Run the commands in your Go module's directory. Replace `my-service`, the resource attributes, the `<OTEL_COLLECTOR_HOST>` placeholder, and `my-app` with your values.

[33]: https://github.com/open-telemetry/opentelemetry-go#compatibility
[34]: /opentelemetry/setup/ddot_collector/
[35]: /opentelemetry/setup/collector_exporter/
[36]: https://github.com/open-telemetry/opentelemetry-go-compile-instrumentation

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

# Add otelc, the OpenTelemetry Go compile-time instrumentation tool, as a tool dependency of your module
go get -tool go.opentelemetry.io/otelc/tool/cmd/otelc

# Build the application with the upstream OpenTelemetry SDK, then start it
go tool otelc go build -o my-app .
./my-app
```

To pin the instrumentation packages in your `go.mod`, run `go tool otelc pin` and commit the files it generates.

**Without `otelc`: manual instrumentation.** You can also set up the upstream OpenTelemetry SDK for Go in your code, and add instrumentation libraries for the packages you use. Keep the core configuration above: the OTLP exporters of the OpenTelemetry SDK read the same environment variables. Add the upstream OpenTelemetry SDK and the OTLP HTTP exporters to your module, initialize the tracer, meter, and logger providers at the start of `main`, then build and run the application as usual:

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

To switch between the two, change the build tool and the DDOT SDK variables, and rebuild. The core configuration and your OpenTelemetry API instrumentation stay the same.

### Containers

Build the binary in the Dockerfile with the build tool, for example `RUN orchestrion go build -o my-app .`, and set the same environment variables with `ENV` in the Dockerfile or in the container specification. See [Orchestrion in a Dockerfile][6] for a complete example, including build caching.

On Kubernetes, the OpenTelemetry Operator doesn't install the OpenTelemetry SDK in Go applications: they're built with it.

## Configure

The DDOT SDK and the upstream OpenTelemetry SDK for Go read the standard OpenTelemetry environment variables, for example `OTEL_PROPAGATORS` and `OTEL_TRACES_SAMPLER`. DDOT SDKs are configured with environment variables. See the [environment variable reference][7].

### Runtime metrics

The DDOT SDK for Go exports the Go runtime metrics over OTLP, with OpenTelemetry Semantic Conventions names, when you set `DD_RUNTIME_METRICS_ENABLED=true`. See [OpenTelemetry runtime metrics][41].

## Enable Datadog-specific capabilities

The DDOT SDK for Go adds Datadog-specific capabilities on top of the OpenTelemetry SDK capabilities, for example:

- [Continuous Profiler][8]: CPU, memory, and lock profiles. Needs the Datadog Agent.
- [SQL query-level Database Monitoring][9]: connects database queries with the traces that run them.
- [Data Streams Monitoring][10]: end-to-end latency and throughput of your queues and streams. Needs the Datadog Agent.
- [Live Debugger][11] and [Dynamic Instrumentation][12]: inspect and instrument running code from the Datadog UI, with no redeploy. They need the Datadog Agent for Remote Configuration.

Turn them on with the DDOT SDK environment variables above, plus, for example:

```shell
# Continuous Profiler
export DD_PROFILING_ENABLED=true

# SQL query-level Database Monitoring: service passes the service name to the database,
# full also passes the trace context, disabled turns propagation off
export DD_DBM_PROPAGATION_MODE=service

# Data Streams Monitoring
export DD_DATA_STREAMS_ENABLED=true
```

See [Feature Compatibility][13] for the capabilities, the minimum versions, and their requirements.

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
