---
title: Instrument .NET Applications with OpenTelemetry
description: Install the DDOT SDK for .NET or the upstream OpenTelemetry SDK for .NET, load it into the .NET runtime, configure it with environment variables, and send traces, metrics, and logs over OTLP.
further_reading:
    - link: '/opentelemetry/instrument/code_based_instrumentation/'
      text: 'Create custom spans with the OpenTelemetry API'
      tag: 'Documentation'
    - link: '/opentelemetry/instrument/configuration/'
      text: 'OpenTelemetry environment variable support'
      tag: 'Documentation'
    - link: 'https://opentelemetry.io/docs/zero-code/dotnet/'
      text: 'OpenTelemetry .NET zero-code instrumentation'
      tag: 'External Site'
---

## Overview

Instrument a .NET application by installing an OpenTelemetry SDK for .NET and loading it into the .NET runtime as a CLR profiler, with environment variables. The OpenTelemetry SDK instruments the supported frameworks and libraries with no code changes, and sends traces, metrics, and logs over OTLP to an OpenTelemetry Collector.

- **DDOT SDK for .NET** (Preview): the `datadog-dotnet-apm` package, with the environment variables that activate OTLP export and the OpenTelemetry Semantic Conventions. It adds Datadog-specific capabilities such as Live Debugger, Dynamic Instrumentation, SQL query-level Database Monitoring, Data Streams Monitoring, and Continuous Profiler.
- **Upstream OpenTelemetry SDK for .NET**: the OpenTelemetry .NET automatic instrumentation of the OpenTelemetry project.

This page covers .NET (Core) and .NET 5+ applications on Linux. For Windows, see [Windows](#windows).

## Install and run

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "DDOT SDK" %}}

**Prerequisites**

- A [supported .NET runtime][30].
- The DDOT SDK for .NET:
  - **Minimum version**: v3.55.0. The example below uses v3.59.0.
  - **Supported protocols**: `http/protobuf` (default from v3.58.0), `http/json` (default in v3.55.0 to v3.57.x)
- An OTLP receiver that the application can reach. Datadog recommends the [DDOT Collector][31], which is in Public Preview. The [upstream OpenTelemetry Collector][32] also works: you choose the OpenTelemetry SDK and the OpenTelemetry Collector independently.
- Recommended, for the Datadog-specific capabilities: a Datadog Agent deployed alongside the OpenTelemetry setup, only for the DDOT SDK add-ons. It collects no core OpenTelemetry telemetry.

Set the environment variables, download and install the DDOT SDK for .NET, load it into the .NET runtime, and start the application. Replace `my-service`, the resource attributes, the `<OTEL_COLLECTOR_HOST>` and `<DATADOG_AGENT_HOST>` placeholders, and `MyApp.dll` with your values. The example installs the Linux x64 package; for other architectures and distributions, see the releases page linked below.

[30]: /tracing/trace_collection/compatibility/dotnet-core/
[31]: /opentelemetry/setup/ddot_collector/
[32]: /opentelemetry/setup/collector_exporter/

```shell
# Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
export OTEL_SERVICE_NAME=my-service
export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=csharp
export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

# Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
export OTEL_TRACES_EXPORTER=otlp
export DD_TRACE_OTEL_ENABLED=true
export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
export DD_METRICS_OTEL_ENABLED=true

# Let the OpenTelemetry Collector compute the RED metrics (the DDOT SDK computes them too by default)
export OTEL_TRACES_SPAN_METRICS_ENABLED=false

# Logs: collect them from the standard output, with the trace and span IDs added for trace-log correlation.
# OTLP logs export stays off: it would also export the `ILogger` logs, which would duplicate the standard output.
export DD_LOGS_INJECTION=true
export DD_LOGS_OTEL_ENABLED=false

# Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
export DD_AGENT_HOST=<DATADOG_AGENT_HOST>

# Download and install the DDOT SDK for .NET
DDOT_SDK_VERSION=3.59.0
curl -Lo datadog-dotnet-apm.tar.gz "https://github.com/DataDog/dd-trace-dotnet/releases/download/v${DDOT_SDK_VERSION}/datadog-dotnet-apm-${DDOT_SDK_VERSION}.tar.gz"
sudo mkdir -p /opt/datadog
sudo tar -C /opt/datadog -xzf datadog-dotnet-apm.tar.gz
sudo /opt/datadog/createLogPath.sh

# Load the DDOT SDK into the .NET runtime
export CORECLR_ENABLE_PROFILING=1
export CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
export CORECLR_PROFILER_PATH=/opt/datadog/Datadog.Trace.ClrProfiler.Native.so
export DD_DOTNET_TRACER_HOME=/opt/datadog

# Start the application
dotnet MyApp.dll
```

Keep the four variables that activate DDOT SDKs. The DDOT SDK packages for other distributions (`.deb`, `.rpm`, musl, arm64) are on the [releases page][4]. On musl-based distributions such as Alpine, `CORECLR_PROFILER_PATH` points to the `linux-musl-x64` directory.

With `DD_LOGS_INJECTION=true`, the DDOT SDK adds the trace and span IDs to the logs that your application writes, so logs collected from files or standard output correlate with traces. The `datadog.log.source` resource attribute activates the Datadog [log integration pipeline][1] that parses these logs. On Kubernetes, you can set it with the `resource.opentelemetry.io/datadog.log.source` pod annotation instead.

**Why `DD_LOGS_OTEL_ENABLED=false`**: with `DD_LOGS_OTEL_ENABLED=true`, the DDOT SDK for .NET also exports the `ILogger` logs over OTLP, in parallel with their usual output. When the standard output is collected too, the same logs reach Datadog twice. Keeping OTLP logs export off sends each log line once, through the standard output, with the trace and span IDs that `DD_LOGS_INJECTION=true` adds.

[1]: /opentelemetry/config/log_collection/#activate-log-integration-pipelines

The Datadog Agent is only used for the Datadog-specific capabilities: it proxies Remote Configuration and transports the data of these capabilities, such as Continuous Profiler profiles. It collects no core OpenTelemetry telemetry: traces, metrics, and logs keep flowing over OTLP to the OpenTelemetry Collector. Without it, those capabilities are off, and your traces, metrics, and logs are unchanged.

{{% /tab %}}
{{% tab "Upstream OpenTelemetry SDK" %}}

**Prerequisites**

- A .NET runtime that the [upstream OpenTelemetry .NET automatic instrumentation supports][33].
- An OTLP receiver that the application can reach. Datadog recommends the [DDOT Collector][34], which is in Public Preview. The [upstream OpenTelemetry Collector][35] also works: you choose the OpenTelemetry SDK and the OpenTelemetry Collector independently.

Set the environment variables, download and install the upstream OpenTelemetry .NET automatic instrumentation with its installer script, load it into the .NET runtime, and start the application. Replace `my-service`, the resource attributes, the `<OTEL_COLLECTOR_HOST>` placeholder, and `MyApp.dll` with your values.

[33]: https://github.com/open-telemetry/opentelemetry-dotnet-instrumentation/blob/main/docs/README.md#compatibility
[34]: /opentelemetry/setup/ddot_collector/
[35]: /opentelemetry/setup/collector_exporter/

```shell
# Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
export OTEL_SERVICE_NAME=my-service
export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=csharp
export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

# Download and install the upstream OpenTelemetry SDK for .NET (automatic instrumentation)
OTEL_DOTNET_AUTO_VERSION=v1.20.0
curl -sSfL "https://github.com/open-telemetry/opentelemetry-dotnet-instrumentation/releases/download/${OTEL_DOTNET_AUTO_VERSION}/otel-dotnet-auto-install.sh" -o otel-dotnet-auto-install.sh
VERSION="${OTEL_DOTNET_AUTO_VERSION}" sh ./otel-dotnet-auto-install.sh

# Load the upstream OpenTelemetry SDK into the .NET runtime
chmod +x "$HOME/.otel-dotnet-auto/instrument.sh"
. "$HOME/.otel-dotnet-auto/instrument.sh"

# Start the application
dotnet MyApp.dll
```

The OpenTelemetry documentation describes how to [verify the installer][5] before running it.

{{% /tab %}}
{{< /tabs >}}

To switch between the two, change the installed OpenTelemetry SDK, the variables that load it into the .NET runtime, and the DDOT SDK variables. The core configuration and your OpenTelemetry API instrumentation stay the same.

### Containers

Set the same environment variables with `ENV` in the Dockerfile or in the container specification, and install the OpenTelemetry SDK at build time. Keep the variables that load the OpenTelemetry SDK into the .NET runtime in the container's environment: for the upstream OpenTelemetry SDK, set the variables that `instrument.sh` sets, listed in the [OpenTelemetry .NET documentation][6].

### Windows

On Windows, install the DDOT SDK for .NET with its MSI package, following the installation steps of the [Datadog SDK for .NET][7], then set the core configuration and the variables that activate DDOT SDKs above. For the upstream OpenTelemetry SDK for .NET, use its PowerShell module, `OpenTelemetry.DotNet.Auto.psm1`; see the [OpenTelemetry .NET documentation][6].

## Configure

The DDOT SDK and the upstream OpenTelemetry SDK for .NET read the standard OpenTelemetry environment variables, for example `OTEL_EXPORTER_OTLP_PROTOCOL`, `OTEL_PROPAGATORS`, and `OTEL_TRACES_SAMPLER`. DDOT SDKs are configured with environment variables. See the [environment variable reference][8].

### Runtime metrics

The DDOT SDK for .NET exports the .NET runtime metrics over OTLP, with OpenTelemetry Semantic Conventions names, when you set `DD_RUNTIME_METRICS_ENABLED=true`, on .NET 6 and later. See [OpenTelemetry runtime metrics][41].

## Enable Datadog-specific capabilities

The DDOT SDK for .NET adds Datadog-specific capabilities on top of the OpenTelemetry SDK capabilities, for example:

- [Continuous Profiler][9]: CPU, memory, and lock profiles. Needs the Datadog Agent.
- [SQL query-level Database Monitoring][10]: connects database queries with the traces that run them.
- [Data Streams Monitoring][11]: end-to-end latency and throughput of your queues and streams. Needs the Datadog Agent.
- [Live Debugger][12] and [Dynamic Instrumentation][13]: inspect and instrument running code from the Datadog UI, with no redeploy. They need the Datadog Agent for Remote Configuration.

Turn them on with the DDOT SDK environment variables above, plus, for example:

```shell
# Continuous Profiler (Linux x64)
export LD_PRELOAD="/opt/datadog/continuousprofiler/Datadog.Linux.ApiWrapper.x64.so${LD_PRELOAD:+:$LD_PRELOAD}"
export DD_PROFILING_ENABLED=true

# SQL query-level Database Monitoring: service passes the service name to the database,
# full also passes the trace context, disabled turns propagation off
export DD_DBM_PROPAGATION_MODE=service

# Data Streams Monitoring
export DD_DATA_STREAMS_ENABLED=true
```

See [Feature Compatibility][14] for the capabilities, the minimum versions, and their requirements.

## Verify

1. Check the effective configuration of the OpenTelemetry SDK. With DDOT SDKs, use the [startup logs][15].
2. Generate traffic, then find the service's traces in the [Trace Explorer][16], its metrics in the [Metrics Explorer][17], and its logs in the [Log Explorer][18].

For missing telemetry and other problems, see [Troubleshoot application instrumentation][19].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[4]: https://github.com/DataDog/dd-trace-dotnet/releases
[5]: https://opentelemetry.io/docs/zero-code/dotnet/
[6]: https://opentelemetry.io/docs/zero-code/dotnet/
[7]: /tracing/trace_collection/dd_libraries/dotnet-core/#install-the-sdk
[8]: /opentelemetry/instrument/configuration/
[9]: /profiler/enabling/?prog_lang=dot_net
[10]: /database_monitoring/connect_dbm_and_apm/
[11]: /data_streams/
[12]: /tracing/live_debugger/
[13]: /tracing/trace_collection/dynamic_instrumentation/
[14]: /opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[15]: /tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[16]: /tracing/trace_explorer/
[17]: /metrics/explorer/
[18]: /logs/explorer/
[19]: /opentelemetry/instrument/troubleshooting/
[41]: /tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp
