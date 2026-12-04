---
title: Instrument .NET Applications with OpenTelemetry
description: Install the DDOT SDK for .NET or the upstream OpenTelemetry SDK for .NET, load it into the .NET runtime, configure it with environment variables, and send traces, metrics, and logs over OTLP.
further_reading:
    - link: '/opentelemetry/instrument/ddot_sdks/api_support/'
      text: 'Use the OpenTelemetry API with DDOT SDKs'
      tag: 'Documentation'
    - link: '/opentelemetry/config/environment_variable_support/'
      text: 'OpenTelemetry environment variable support'
      tag: 'Documentation'
    - link: 'https://opentelemetry.io/docs/zero-code/dotnet/'
      text: 'OpenTelemetry .NET zero-code instrumentation'
      tag: 'External Site'
---

## Overview

Instrument a .NET application by installing an OpenTelemetry SDK for .NET and loading it into the .NET runtime as a CLR profiler, with environment variables. The SDK instruments the supported frameworks and libraries with no code changes, and sends traces, metrics, and logs over OTLP to an OpenTelemetry Collector.

- **DDOT SDK for .NET** (Preview): the `datadog-dotnet-apm` package, with the environment variables that activate OTLP export and the OpenTelemetry Semantic Conventions. It adds Datadog-specific capabilities such as Live Debugger, Dynamic Instrumentation, SQL query-level Database Monitoring, Data Streams Monitoring, and Continuous Profiler.
- **Upstream OpenTelemetry SDK for .NET**: the OpenTelemetry .NET automatic instrumentation of the OpenTelemetry project.

This page covers .NET (Core) and .NET 5+ applications on Linux. For Windows, see [Windows](#windows).

## Prerequisites

- A [supported .NET runtime][1].
- For the DDOT SDK for .NET:
  - **Minimum version**: v3.41.0 (v3.55.0 or later for the OpenTelemetry Semantic Conventions of HTTP clients and servers). The example below uses v3.59.0.
  - **Supported protocols**: `http/protobuf` (v3.45.0+, default from v3.58.0), `http/json` (default before v3.58.0)
- An OTLP receiver that the application can reach. Datadog recommends the [DDOT Collector][2], which is in Public Preview. The [upstream OpenTelemetry Collector][3] also works.

## Install and run

Set the environment variables, download and install the SDK, load it into the .NET runtime, and start the application. Replace `my-service`, the resource attributes, the `<OTEL_COLLECTOR_HOST>` and `<DATADOG_AGENT_HOST>` placeholders, and `MyApp.dll` with your values. The examples install the Linux x64 packages; for other architectures and distributions, see the release pages linked below.

{{< tabs >}}
{{% tab "DDOT SDK" %}}

```shell
# Core configuration: service identity and OTLP export to the OpenTelemetry Collector
export OTEL_SERVICE_NAME=my-service
export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0
export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

# Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
export OTEL_TRACES_EXPORTER=otlp
export DD_TRACE_OTEL_ENABLED=true
export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
export DD_METRICS_OTEL_ENABLED=true
export DD_LOGS_OTEL_ENABLED=true

# Let the OpenTelemetry Collector compute the RED metrics (the SDK computes them too by default from v3.49.0)
export OTEL_TRACES_SPAN_METRICS_ENABLED=false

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

Keep all five variables that activate DDOT SDKs. The DDOT SDK packages for other distributions (`.deb`, `.rpm`, musl, arm64) are on the [releases page][4]. On musl-based distributions such as Alpine, `CORECLR_PROFILER_PATH` points to the `linux-musl-x64` directory.

The Datadog Agent is only used for the Datadog-specific capabilities: it proxies Remote Configuration and transports the data of these capabilities, such as Continuous Profiler profiles. It collects no traces, metrics, or logs, which keep flowing over OTLP to the OpenTelemetry Collector. Without it, those capabilities are off, and your traces, metrics, and logs are unchanged.

{{% /tab %}}
{{% tab "Upstream OpenTelemetry SDK" %}}

```shell
# Core configuration: service identity and OTLP export to the OpenTelemetry Collector
export OTEL_SERVICE_NAME=my-service
export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0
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

To switch between the two, change the installed SDK, the variables that load it into the .NET runtime, and the DDOT SDK variables. The core configuration and your OpenTelemetry API instrumentation stay the same.

### Containers

Set the same environment variables with `ENV` in the Dockerfile or in the container specification, and install the SDK at build time. Keep the variables that load the SDK into the .NET runtime in the container's environment: for the upstream OpenTelemetry SDK, set the variables that `instrument.sh` sets, listed in the [OpenTelemetry .NET documentation][6].

### Windows

On Windows, install the DDOT SDK for .NET with its MSI package, following [Install the SDK][7], then set the core configuration and the variables that activate DDOT SDKs above. For the upstream OpenTelemetry SDK for .NET, use its PowerShell module, `OpenTelemetry.DotNet.Auto.psm1`; see the [OpenTelemetry .NET documentation][6].

## Configure

The DDOT SDK and the upstream OpenTelemetry SDK for .NET read the standard OpenTelemetry environment variables, for example `OTEL_EXPORTER_OTLP_PROTOCOL`, `OTEL_PROPAGATORS`, and `OTEL_TRACES_SAMPLER`. DDOT SDKs don't support OpenTelemetry declarative configuration (`OTEL_CONFIG_FILE`): use environment variables. See the [environment variable reference][8].

## Enable Datadog-specific capabilities

The DDOT SDK for .NET adds Datadog-specific capabilities on top of the OpenTelemetry SDK capabilities, for example:

- [Continuous Profiler][9]: CPU, memory, and lock profiles. Needs the Datadog Agent.
- [SQL query-level Database Monitoring][10]: connects database queries with the traces that run them.
- [Data Streams Monitoring][11]: end-to-end latency and throughput of your queues and streams. Needs the Datadog Agent.
- [Live Debugger][12] and [Dynamic Instrumentation][13]: inspect and instrument running code from the Datadog UI, with no redeploy. They need the Datadog Agent for Remote Configuration.

Turn them on with the DDOT SDK environment variables above, plus, for example:

```shell
# Continuous Profiler
export DD_PROFILING_ENABLED=true

# SQL query-level Database Monitoring: full (recommended) passes the trace context to the database,
# service passes only the service name, disabled turns propagation off
export DD_DBM_PROPAGATION_MODE=full

# Data Streams Monitoring
export DD_DATA_STREAMS_ENABLED=true
```

See [Feature Compatibility][14] for the capabilities, the minimum versions, and their requirements.

## Verify

1. Check the DDOT SDK's [startup logs][15] for the effective OpenTelemetry configuration.
2. Generate traffic, then find the service's traces in the [Trace Explorer][16], its metrics in the [Metrics Explorer][17], and its logs in the [Log Explorer][18].

For missing telemetry, see [OpenTelemetry troubleshooting][19].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /tracing/trace_collection/compatibility/dotnet-core/
[2]: /opentelemetry/setup/ddot_collector/
[3]: /opentelemetry/setup/collector_exporter/
[4]: https://github.com/DataDog/dd-trace-dotnet/releases
[5]: https://opentelemetry.io/docs/zero-code/dotnet/
[6]: https://opentelemetry.io/docs/zero-code/dotnet/
[7]: /tracing/trace_collection/dd_libraries/dotnet-core/#install-the-sdk
[8]: /opentelemetry/config/environment_variable_support/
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
[19]: /opentelemetry/troubleshooting/
