---
title: Instrument Node.js Applications with OpenTelemetry
description: Install the DDOT SDK for Node.js or the upstream OpenTelemetry SDK for Node.js, load it with --require, configure it with environment variables, and send traces, metrics, and logs over OTLP.
further_reading:
    - link: '/opentelemetry/instrument/code_based_instrumentation/'
      text: 'Create custom spans with the OpenTelemetry API'
      tag: 'Documentation'
    - link: '/opentelemetry/instrument/configuration/'
      text: 'OpenTelemetry environment variable support'
      tag: 'Documentation'
    - link: 'https://opentelemetry.io/docs/zero-code/js/'
      text: 'OpenTelemetry JavaScript zero-code instrumentation'
      tag: 'External Site'
---

## Overview

Instrument a Node.js application by installing an OpenTelemetry SDK for Node.js and loading it before the application code with `--require`. The OpenTelemetry SDK instruments the supported frameworks and libraries with no code changes. It sends traces, metrics, and logs over OTLP to an OpenTelemetry Collector or directly to Datadog.

- **DDOT SDK for Node.js** (Preview): the `dd-trace` package, with the environment variables that activate OTLP export and the OpenTelemetry Semantic Conventions. It adds [Datadog-specific capabilities](#enable-datadog-specific-capabilities).
- **Upstream OpenTelemetry SDK for Node.js**: the `@opentelemetry/auto-instrumentations-node` package from the OpenTelemetry project.

## Install and run

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "DDOT SDK" %}}

**Prerequisites**

- A [supported Node.js runtime][30]: Node.js 22 or later for the DDOT SDK for Node.js v6, or Node.js 18 or later for the v5 release line. On an older runtime, the DDOT SDK for Node.js v6 doesn't load and doesn't log an error. On Node.js 18 and 20, use the v5 release line.
- The DDOT SDK for Node.js:
  - **Minimum version**: v6.0.0, or v5.110.0 on the v5 release line. `npm install dd-trace` gets the latest v6 version. On Node.js 18 or 20, use `npm install dd-trace@5`.
  - **Supported protocols**: `http/json`
- An OpenTelemetry Collector that the application can reach, or the [Datadog OTLP intake](/opentelemetry/instrument/manually_managed_sdks/send_directly/). On Kubernetes, Datadog recommends the [DDOT Collector][31], which is in Preview. On other platforms, Datadog recommends the [Agent's Collector][42]. It runs alongside the Datadog Agent, which some DDOT SDK capabilities need. The [upstream OpenTelemetry Collector][32] also works. You choose the OpenTelemetry SDK and the OpenTelemetry Collector independently.
- Recommended: a [Datadog Agent for the DDOT SDK add-ons](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons), such as Live Debugger and Continuous Profiler.


[30]: /tracing/trace_collection/compatibility/nodejs/
[31]: /opentelemetry/setup/ddot_collector/
[32]: /opentelemetry/setup/collector_exporter/
[42]: /opentelemetry/setup/agent/collector/

1. Set the environment variables. Replace `my-service`, the resource attributes, the `<OTEL_COLLECTOR_HOST>` and `<DATADOG_AGENT_HOST>` placeholders, and `app.js` with your values.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=nodejs
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true

   # Let the OpenTelemetry Collector, or the Datadog OTLP intake with compute_stats=true, compute the APM RED metrics
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Logs: collect them from the standard output, with the trace and span IDs added for trace-log correlation.
   # OTLP logs export stays off: it would turn off the log injection.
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

   Without a Datadog Agent, the DDOT SDK logs failed connections to `localhost:8126`, which don't affect the OTLP export: the [add-ons that need the Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons) are off. Leave `OTEL_EXPORTER_OTLP_PROTOCOL` unset. To send logs over OTLP too, set `DD_LOGS_OTEL_ENABLED=true`: the DDOT SDK for Node.js then exports the logs of the OpenTelemetry Logs API, not pino or winston logs, and turns off log injection. To send pino or winston logs over OTLP, use the upstream OpenTelemetry SDK. Or keep `DD_LOGS_OTEL_ENABLED=false` and collect the logs from the standard output or files with another technology, such as your platform's log forwarding.

2. Install the DDOT SDK for Node.js:

   ```shell
   npm install dd-trace
   ```

3. Start the application with the DDOT SDK:

   ```shell
   node --require dd-trace/init app.js
   ```

Keep the four variables that activate DDOT SDKs.

With `DD_LOGS_INJECTION=true`, the DDOT SDK adds the trace and span IDs to the logs that your application writes. Logs collected from files or standard output then correlate with traces. The `datadog.log.source` resource attribute activates the Datadog [log integration pipeline][2] that parses these logs. On Kubernetes, you can set it with the `resource.opentelemetry.io/datadog.log.source` pod annotation instead.

**Why `DD_LOGS_OTEL_ENABLED=false`**: With `DD_LOGS_OTEL_ENABLED=true`, the DDOT SDK for Node.js turns off log injection, even with `DD_LOGS_INJECTION=true`. The logs collected from the standard output then lose their trace and span IDs. With OTLP logs export off, these logs keep their trace-log correlation.

[2]: /opentelemetry/config/log_collection/#activate-log-integration-pipelines

The Datadog Agent serves only the Datadog-specific capabilities. Your traces, metrics, and logs go to the OpenTelemetry Collector whether or not you deploy the Datadog Agent. See [The Datadog Agent for the add-ons](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

**Spans created with the OpenTelemetry API**: If your application creates spans with the OpenTelemetry API, register the DDOT SDK's `TracerProvider` at the start of the application, before the code that creates spans. The DDOT SDK registers the OpenTelemetry metrics and logs APIs by itself. For complete examples, see [Use the OpenTelemetry API with DDOT SDKs][1].

```javascript
const tracer = require('dd-trace')
new tracer.TracerProvider().register()
```

[1]: /opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=node_js

{{% /tab %}}
{{% tab "Upstream OpenTelemetry SDK" %}}

**Prerequisites**

- A Node.js runtime that the [upstream OpenTelemetry SDK for JavaScript supports][33].
- An OpenTelemetry Collector that the application can reach, or the [Datadog OTLP intake](/opentelemetry/instrument/manually_managed_sdks/send_directly/). Datadog recommends the [DDOT Collector][34], which is in Preview. The [upstream OpenTelemetry Collector][35] also works. You choose the OpenTelemetry SDK and the OpenTelemetry Collector independently.


[33]: https://github.com/open-telemetry/opentelemetry-js#supported-runtimes
[34]: /opentelemetry/setup/ddot_collector/
[35]: /opentelemetry/setup/collector_exporter/

1. Set the environment variables. Replace `my-service`, the resource attributes, the `<OTEL_COLLECTOR_HOST>` placeholder, and `app.js` with your values.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=nodejs
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Export traces, metrics, and logs over OTLP
   export OTEL_TRACES_EXPORTER=otlp
   export OTEL_METRICS_EXPORTER=otlp
   export OTEL_LOGS_EXPORTER=otlp
   ```

   **To send directly to Datadog instead**, for example to get started or where you can't install an OpenTelemetry Collector, replace the `OTEL_EXPORTER_OTLP_ENDPOINT` line with the following lines, and replace `<DATADOG_API_KEY>` with your Datadog API key. See [Send OpenTelemetry Data Directly to Datadog](/opentelemetry/instrument/manually_managed_sdks/send_directly/).

   ```shell
   export OTEL_EXPORTER_OTLP_ENDPOINT=https://otlp.{{< region-param key="dd_site" >}}
   export OTEL_EXPORTER_OTLP_HEADERS=dd-api-key=<DATADOG_API_KEY>,compute_stats=true
   ```

2. Install the upstream OpenTelemetry SDK for Node.js:

   ```shell
   npm install @opentelemetry/api @opentelemetry/auto-instrumentations-node
   ```

3. Start the application with the upstream OpenTelemetry SDK:

   ```shell
   node --require @opentelemetry/auto-instrumentations-node/register app.js
   ```

{{% /tab %}}
{{< /tabs >}}

To switch between the DDOT SDK and the upstream OpenTelemetry SDK, change the installed package, the `--require` module, and the DDOT SDK variables. The core configuration and your OpenTelemetry API instrumentation stay the same.

### Containers

Set the same environment variables with `ENV` in the Dockerfile or in the container specification. Install the package at build time, and add `--require` to the startup command or to `NODE_OPTIONS`, for example `NODE_OPTIONS="--require dd-trace/init"`.

## Configure

The DDOT SDK and the upstream OpenTelemetry SDK for Node.js both read the standard OpenTelemetry environment variables, such as `OTEL_PROPAGATORS` and `OTEL_TRACES_SAMPLER`. You configure DDOT SDKs with environment variables. See the [environment variable reference][5].

### Runtime metrics

To export the Node.js runtime metrics over OTLP, with OpenTelemetry Semantic Conventions names, set `DD_RUNTIME_METRICS_ENABLED=true`. See [OpenTelemetry runtime metrics][41].

## Enable Datadog-specific capabilities

With the DDOT SDK for Node.js, you can use Datadog-specific capabilities such as:

- [Continuous Profiler][6]: CPU and memory profiles. Needs the Datadog Agent.
- [SQL query-level Database Monitoring][7]: connects database queries with the traces that run them.
- [Data Streams Monitoring][8]: end-to-end latency and throughput of your queues and streams. Needs the Datadog Agent.
- [Live Debugger][9] and [Dynamic Instrumentation][10]: inspect and instrument running code from the Datadog UI, with no redeploy. They need the Datadog Agent for Remote Configuration.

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

For the capabilities, their minimum versions, and their requirements, see [Feature Compatibility][11].

## Verify

1. Check the effective configuration of the OpenTelemetry SDK. With DDOT SDKs, use the [startup logs][12].
2. Generate traffic, then find the service's traces in the [Trace Explorer][13], its metrics in the [Metrics Explorer][14], and its logs in the [Log Explorer][15].

For missing telemetry and other problems, see [Troubleshoot application instrumentation][16].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[5]: /opentelemetry/instrument/configuration/
[6]: /profiler/enabling/?prog_lang=node
[7]: /database_monitoring/connect_dbm_and_apm/
[8]: /data_streams/
[9]: /tracing/live_debugger/
[10]: /tracing/trace_collection/dynamic_instrumentation/
[11]: /opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[12]: /tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[13]: /tracing/trace_explorer/
[14]: /metrics/explorer/
[15]: /logs/explorer/
[16]: /opentelemetry/instrument/troubleshooting/
[41]: /tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp
