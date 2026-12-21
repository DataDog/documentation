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

Instrument a .NET application by installing an OpenTelemetry SDK for .NET and loading it into the .NET runtime as a CLR profiler, with environment variables. The OpenTelemetry SDK instruments the supported frameworks and libraries with no code changes. It sends traces, metrics, and logs over OTLP to an OpenTelemetry Collector or directly to Datadog.

- **DDOT SDK for .NET** (Preview): the `datadog-dotnet-apm` package, with the environment variables that activate OTLP export and the OpenTelemetry Semantic Conventions. It adds [Datadog-specific capabilities](#enable-datadog-specific-capabilities).
- **Upstream OpenTelemetry SDK for .NET**: the OpenTelemetry .NET automatic instrumentation from the OpenTelemetry project.

This page covers .NET (Core) and .NET 5+ applications on Linux. For Windows, see [Windows](#windows).

## Install and run

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "DDOT SDK" %}}

**Prerequisites**

- A [supported .NET runtime][30].
- The DDOT SDK for .NET:
  - **Minimum version**: v3.55.0. The example uses v3.59.0.
  - **Supported protocols**: `http/protobuf` (default from v3.58.0), `http/json` (default in v3.55.0 to v3.57.x)
- An OpenTelemetry Collector that the application can reach, or the [Datadog OTLP intake](/opentelemetry/instrument/manually_managed_sdks/send_directly/). On Kubernetes, Datadog recommends the [DDOT Collector][31], which is in Preview. On other platforms, Datadog recommends the [Agent's Collector][42]. It runs alongside the Datadog Agent, which some DDOT SDK capabilities need. The [upstream OpenTelemetry Collector][32] also works. You choose the OpenTelemetry SDK and the OpenTelemetry Collector independently.
- Recommended: a [Datadog Agent for the DDOT SDK add-ons](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons), such as Live Debugger and Continuous Profiler.

The example installs the Linux x64 package.


[30]: /tracing/trace_collection/compatibility/dotnet-core/
[31]: /opentelemetry/setup/ddot_collector/
[32]: /opentelemetry/setup/collector_exporter/
[42]: /opentelemetry/setup/agent/collector/

1. Set the environment variables. Replace `my-service`, the resource attributes, the `<OTEL_COLLECTOR_HOST>` and `<DATADOG_AGENT_HOST>` placeholders, and `MyApp.dll` with your values.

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

   # Let the OpenTelemetry Collector, or the Datadog OTLP intake with compute_stats=true, compute the APM RED metrics (the DDOT SDK computes them too by default)
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Logs: collect them from the standard output, with the trace and span IDs added for trace-log correlation.
   # OTLP logs export stays off: it would also export the `ILogger` logs, which would duplicate the standard output.
   export DD_LOGS_INJECTION=true
   export DD_LOGS_OTEL_ENABLED=false

   # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
   export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
   ```

   **To send directly to Datadog instead**, for example to get started or where you can't install an OpenTelemetry Collector, replace the `OTEL_EXPORTER_OTLP_ENDPOINT` line with the following lines, and replace `<DATADOG_API_KEY>` with your Datadog API key. See [Send OpenTelemetry Data Directly to Datadog](/opentelemetry/instrument/manually_managed_sdks/send_directly/).

   ```shell
   export OTEL_EXPORTER_OTLP_ENDPOINT=https://otlp.{{< region-param key="dd_site" >}}
   export OTEL_EXPORTER_OTLP_HEADERS=dd-api-key=<DATADOG_API_KEY>,compute_stats=true
   ```

   Without a Datadog Agent, the DDOT SDK logs failed connections to `localhost:8126`, which don't affect the OTLP export: the [add-ons that need the Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons) are off. To send the `ILogger` logs over OTLP too, set `DD_LOGS_OTEL_ENABLED=true`. Or keep `DD_LOGS_OTEL_ENABLED=false` and collect the logs from the standard output or files with another technology, such as your platform's log forwarding.

2. Download and install the DDOT SDK for .NET:

   ```shell
   DDOT_SDK_VERSION=3.59.0
   curl -Lo datadog-dotnet-apm.tar.gz "https://github.com/DataDog/dd-trace-dotnet/releases/download/v${DDOT_SDK_VERSION}/datadog-dotnet-apm-${DDOT_SDK_VERSION}.tar.gz"
   sudo mkdir -p /opt/datadog
   sudo tar -C /opt/datadog -xzf datadog-dotnet-apm.tar.gz
   sudo /opt/datadog/createLogPath.sh
   ```

3. Load the DDOT SDK into the .NET runtime:

   ```shell
   export CORECLR_ENABLE_PROFILING=1
   export CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
   export CORECLR_PROFILER_PATH=/opt/datadog/Datadog.Trace.ClrProfiler.Native.so
   export DD_DOTNET_TRACER_HOME=/opt/datadog
   ```

4. Start the application:

   ```shell
   dotnet MyApp.dll
   ```

Keep the four variables that activate DDOT SDKs. For other architectures and distributions (`.deb`, `.rpm`, musl, arm64), get the DDOT SDK package from the [releases page](https://github.com/DataDog/dd-trace-dotnet/releases). On musl-based distributions such as Alpine, `CORECLR_PROFILER_PATH` points to the `linux-musl-x64` directory.

With `DD_LOGS_INJECTION=true`, the DDOT SDK adds the trace and span IDs to the logs that your application writes. Logs collected from files or standard output then correlate with traces. The `datadog.log.source` resource attribute activates the Datadog [log integration pipeline][1] that parses these logs. On Kubernetes, you can set it with the `resource.opentelemetry.io/datadog.log.source` pod annotation instead.

**Why `DD_LOGS_OTEL_ENABLED=false`**: With `DD_LOGS_OTEL_ENABLED=true`, the DDOT SDK for .NET also exports the `ILogger` logs over OTLP, alongside their usual output. If you also collect the standard output, the same logs reach Datadog twice. With OTLP logs export off, each log line reaches Datadog one time, through the standard output. It carries the trace and span IDs that `DD_LOGS_INJECTION=true` adds.

[1]: /opentelemetry/config/log_collection/#activate-log-integration-pipelines

The Datadog Agent serves only the Datadog-specific capabilities. Your traces, metrics, and logs go to the OpenTelemetry Collector whether or not you deploy the Datadog Agent. See [The Datadog Agent for the add-ons](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

{{% /tab %}}
{{% tab "Upstream OpenTelemetry SDK" %}}

**Prerequisites**

- A .NET runtime that the [upstream OpenTelemetry .NET automatic instrumentation supports][33].
- An OpenTelemetry Collector that the application can reach, or the [Datadog OTLP intake](/opentelemetry/instrument/manually_managed_sdks/send_directly/). Datadog recommends the [DDOT Collector][34], which is in Preview. The [upstream OpenTelemetry Collector][35] also works. You choose the OpenTelemetry SDK and the OpenTelemetry Collector independently.


[33]: https://github.com/open-telemetry/opentelemetry-dotnet-instrumentation/blob/main/docs/README.md#compatibility
[34]: /opentelemetry/setup/ddot_collector/
[35]: /opentelemetry/setup/collector_exporter/

1. Set the environment variables. Replace `my-service`, the resource attributes, the `<OTEL_COLLECTOR_HOST>` placeholder, and `MyApp.dll` with your values.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=csharp
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta
   ```

   **To send directly to Datadog instead**, for example to get started or where you can't install an OpenTelemetry Collector, replace the `OTEL_EXPORTER_OTLP_ENDPOINT` line with the following lines, and replace `<DATADOG_API_KEY>` with your Datadog API key. See [Send OpenTelemetry Data Directly to Datadog](/opentelemetry/instrument/manually_managed_sdks/send_directly/).

   ```shell
   export OTEL_EXPORTER_OTLP_ENDPOINT=https://otlp.{{< region-param key="dd_site" >}}
   export OTEL_EXPORTER_OTLP_HEADERS=dd-api-key=<DATADOG_API_KEY>,compute_stats=true
   ```

2. Download and install the upstream OpenTelemetry SDK for .NET (automatic instrumentation):

   ```shell
   OTEL_DOTNET_AUTO_VERSION=v1.20.0
   curl -sSfL "https://github.com/open-telemetry/opentelemetry-dotnet-instrumentation/releases/download/${OTEL_DOTNET_AUTO_VERSION}/otel-dotnet-auto-install.sh" -o otel-dotnet-auto-install.sh
   VERSION="${OTEL_DOTNET_AUTO_VERSION}" sh ./otel-dotnet-auto-install.sh
   ```

3. Load the upstream OpenTelemetry SDK into the .NET runtime:

   ```shell
   chmod +x "$HOME/.otel-dotnet-auto/instrument.sh"
   . "$HOME/.otel-dotnet-auto/instrument.sh"
   ```

4. Start the application:

   ```shell
   dotnet MyApp.dll
   ```

To verify the installer before you run it, see the [OpenTelemetry documentation](https://opentelemetry.io/docs/zero-code/dotnet/).

{{% /tab %}}
{{< /tabs >}}

To switch between the DDOT SDK and the upstream OpenTelemetry SDK, change the installed OpenTelemetry SDK, the variables that load it into the .NET runtime, and the DDOT SDK variables. The core configuration and your OpenTelemetry API instrumentation stay the same.

### Containers

Set the same environment variables with `ENV` in the Dockerfile or in the container specification. Install the OpenTelemetry SDK at build time. Keep the variables that load the OpenTelemetry SDK into the .NET runtime in the container's environment. For the upstream OpenTelemetry SDK, set the variables that `instrument.sh` sets, which the [OpenTelemetry .NET documentation][6] lists.

### Windows

On Windows, install the DDOT SDK for .NET with its MSI package, following the installation steps of the [Datadog SDK for .NET][7]. Then set the core configuration and the variables that activate DDOT SDKs above. For the upstream OpenTelemetry SDK for .NET, use its PowerShell module, `OpenTelemetry.DotNet.Auto.psm1`. See the [OpenTelemetry .NET documentation][6].

## Configure

The DDOT SDK and the upstream OpenTelemetry SDK for .NET both read the standard OpenTelemetry environment variables, such as `OTEL_EXPORTER_OTLP_PROTOCOL`, `OTEL_PROPAGATORS`, and `OTEL_TRACES_SAMPLER`. You configure DDOT SDKs with environment variables. See the [environment variable reference][8].

### Runtime metrics

To export the .NET runtime metrics over OTLP, with OpenTelemetry Semantic Conventions names, set `DD_RUNTIME_METRICS_ENABLED=true`. This works on .NET 6 and later. See [OpenTelemetry runtime metrics][41].

## Enable Datadog-specific capabilities

With the DDOT SDK for .NET, you can use Datadog-specific capabilities such as:

- [Continuous Profiler][9]: CPU, memory, and lock profiles. Needs the Datadog Agent.
- [SQL query-level Database Monitoring][10]: connects database queries with the traces that run them.
- [Data Streams Monitoring][11]: end-to-end latency and throughput of your queues and streams. Needs the Datadog Agent.
- [Live Debugger][12] and [Dynamic Instrumentation][13]: inspect and instrument running code from the Datadog UI, with no redeploy. They need the Datadog Agent for Remote Configuration.

To turn them on, add variables like these to the DDOT SDK environment variables above:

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

For the capabilities, their minimum versions, and their requirements, see [Feature Compatibility][14].

## Verify

1. Check the effective configuration of the OpenTelemetry SDK. With DDOT SDKs, use the [startup logs][15].
2. Generate traffic, then find the service's traces in the [Trace Explorer][16], its metrics in the [Metrics Explorer][17], and its logs in the [Log Explorer][18].

For missing telemetry and other problems, see [Troubleshoot application instrumentation][19].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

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
