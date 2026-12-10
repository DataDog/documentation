---
title: Instrument Python Applications with OpenTelemetry
description: Install the DDOT SDK for Python or the upstream OpenTelemetry SDK for Python, start your application with its launcher, configure it with environment variables, and send traces, metrics, and logs over OTLP.
further_reading:
    - link: '/opentelemetry/instrument/code_based_instrumentation/'
      text: 'Create custom spans with the OpenTelemetry API'
      tag: 'Documentation'
    - link: '/opentelemetry/instrument/configuration/'
      text: 'OpenTelemetry environment variable support'
      tag: 'Documentation'
    - link: 'https://opentelemetry.io/docs/zero-code/python/'
      text: 'OpenTelemetry Python zero-code instrumentation'
      tag: 'External Site'
---

## Overview

Instrument a Python application by installing an OpenTelemetry SDK for Python and starting the application with the OpenTelemetry SDK's launcher. The OpenTelemetry SDK instruments the supported frameworks and libraries with no code changes. It sends traces, metrics, and logs over OTLP to an OpenTelemetry Collector.

- **DDOT SDK for Python** (Preview): the `ddtrace` package, started with `ddtrace-run`, with the environment variables that activate OTLP export and the OpenTelemetry Semantic Conventions. It adds Datadog-specific capabilities such as Live Debugger, Dynamic Instrumentation, SQL query-level Database Monitoring, Data Streams Monitoring, and Continuous Profiler.
- **Upstream OpenTelemetry SDK for Python**: the `opentelemetry-distro` package from the OpenTelemetry project, started with `opentelemetry-instrument`.

## Install and run

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "DDOT SDK" %}}

**Prerequisites**

- A [supported Python runtime][30].
- The DDOT SDK for Python:
  - **Minimum version**: v4.17.0. `pip install` gets the latest version.
  - **Supported protocols**: `http/protobuf`, `http/json`, `grpc`. Set `OTEL_EXPORTER_OTLP_PROTOCOL` explicitly, as the example does. The `ddtrace` default is `http/protobuf` for traces but `grpc` for metrics and logs. Metrics and logs export over `grpc` to an HTTP endpoint, such as port 4318, fails without an error. A fix that makes `http/protobuf` the default for every signal is planned for a future release ([dd-trace-py#21593][91]).
- An OTLP receiver that the application can reach. Datadog recommends the [DDOT Collector][31], which is in Preview. The [upstream OpenTelemetry Collector][32] also works. You choose the OpenTelemetry SDK and the OpenTelemetry Collector independently.
- Recommended: a [Datadog Agent for the DDOT SDK add-ons](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons), such as Live Debugger and Continuous Profiler.

Set the environment variables, install the DDOT SDK for Python, and start the application with its launcher, `ddtrace-run`. Replace `my-service`, the resource attributes, the `<OTEL_COLLECTOR_HOST>` and `<DATADOG_AGENT_HOST>` placeholders, and `app.py` with your values.

[30]: /tracing/trace_collection/compatibility/python/
[31]: /opentelemetry/setup/ddot_collector/
[32]: /opentelemetry/setup/collector_exporter/

```shell
# Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
export OTEL_SERVICE_NAME=my-service
export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=python
export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
# Required with the current ddtrace releases, which export metrics and logs over grpc by default
export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

# Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
export OTEL_TRACES_EXPORTER=otlp
export DD_TRACE_OTEL_ENABLED=true
export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
export DD_METRICS_OTEL_ENABLED=true

# Let the OpenTelemetry Collector compute the RED metrics
export OTEL_TRACES_SPAN_METRICS_ENABLED=false

# Logs: collect them from the standard output, with the trace and span IDs added for trace-log correlation.
# OTLP logs export stays off: it would also export the `logging` module's logs, which would duplicate the standard output.
export DD_LOGS_INJECTION=true
export DD_LOGS_OTEL_ENABLED=false

# Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
export DD_AGENT_HOST=<DATADOG_AGENT_HOST>

# Install the DDOT SDK for Python, with the OpenTelemetry packages for OTLP metrics
pip install "ddtrace[opentelemetry]"

# Start the application with the DDOT SDK
ddtrace-run python app.py
```

Keep the four variables that activate DDOT SDKs. The `opentelemetry` extra installs the OpenTelemetry SDK and OTLP exporter packages that the DDOT SDK for Python uses for metrics.

With `DD_LOGS_INJECTION=true`, the DDOT SDK adds the trace and span IDs to the logs that your application writes. Logs collected from files or standard output then correlate with traces. The `datadog.log.source` resource attribute activates the Datadog [log integration pipeline][1] that parses these logs. On Kubernetes, you can set it with the `resource.opentelemetry.io/datadog.log.source` pod annotation instead.

Before running this example, [configure collection from files or standard output][90]. For OTLP-only log collection, set `DD_LOGS_OTEL_ENABLED=true` instead.

[90]: /opentelemetry/config/log_collection/

[1]: /opentelemetry/config/log_collection/#activate-log-integration-pipelines

The Datadog Agent serves only the Datadog-specific capabilities. Your traces, metrics, and logs go to the OpenTelemetry Collector whether or not you deploy it. See [The Datadog Agent for the add-ons](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

**OTLP metrics**: The DDOT SDK for Python sets them up when the application first imports the OpenTelemetry API. If your application doesn't use the OpenTelemetry API, import it at startup:

```python
import opentelemetry.metrics  # noqa: F401
```

[91]: https://github.com/DataDog/dd-trace-py/pull/21593

{{% /tab %}}
{{% tab "Upstream OpenTelemetry SDK" %}}

**Prerequisites**

- A Python runtime that the [upstream OpenTelemetry SDK for Python supports][33].
- An OTLP receiver that the application can reach. Datadog recommends the [DDOT Collector][34], which is in Preview. The [upstream OpenTelemetry Collector][35] also works. You choose the OpenTelemetry SDK and the OpenTelemetry Collector independently.

Set the environment variables, install the upstream OpenTelemetry SDK for Python and its instrumentation, and start the application with its launcher, `opentelemetry-instrument`. Replace `my-service`, the resource attributes, the `<OTEL_COLLECTOR_HOST>` placeholder, and `app.py` with your values.

[33]: https://github.com/open-telemetry/opentelemetry-python#python-version-support
[34]: /opentelemetry/setup/ddot_collector/
[35]: /opentelemetry/setup/collector_exporter/

```shell
# Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
export OTEL_SERVICE_NAME=my-service
export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=python
export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

# Export the logs of the Python logging module over OTLP
export OTEL_PYTHON_LOGGING_AUTO_INSTRUMENTATION_ENABLED=true

# Install the upstream OpenTelemetry SDK for Python and the instrumentation libraries of your dependencies
pip install opentelemetry-distro opentelemetry-exporter-otlp
opentelemetry-bootstrap -a install

# Start the application with the upstream OpenTelemetry SDK
opentelemetry-instrument python app.py
```

The upstream OpenTelemetry SDK for Python uses `grpc` by default. The example sets `OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf` to match the OTLP HTTP port, 4318.

{{% /tab %}}
{{< /tabs >}}

To switch between the DDOT SDK and the upstream OpenTelemetry SDK, change the installed package, the launcher, and the DDOT SDK variables. The core configuration and your OpenTelemetry API instrumentation stay the same.

### Containers

Set the same environment variables with `ENV` in the Dockerfile or in the container specification. Install the packages at build time, and prefix the startup command with the launcher, for example `CMD ["ddtrace-run", "python", "app.py"]`.

## Configure

The DDOT SDK and the upstream OpenTelemetry SDK for Python both read the standard OpenTelemetry environment variables, such as `OTEL_PROPAGATORS` and `OTEL_TRACES_SAMPLER`. You configure DDOT SDKs with environment variables. See the [environment variable reference][4].

### Runtime metrics

The DDOT SDK for Python sends its runtime metrics (`DD_RUNTIME_METRICS_ENABLED=true`) through DogStatsD to the Datadog Agent, on UDP port 8125, not over OTLP. Export over OTLP, with OpenTelemetry Semantic Conventions names, is planned for a future `ddtrace` release ([dd-trace-py#21928][93]). See [OpenTelemetry runtime metrics][92].

## Enable Datadog-specific capabilities

The DDOT SDK for Python adds Datadog-specific capabilities to the OpenTelemetry SDK capabilities, such as:

- [Continuous Profiler][5]: CPU, memory, and lock profiles. Needs the Datadog Agent.
- [SQL query-level Database Monitoring][6]: connects database queries with the traces that run them.
- [Data Streams Monitoring][7]: end-to-end latency and throughput of your queues and streams. Needs the Datadog Agent.
- [Live Debugger][8] and [Dynamic Instrumentation][9]: inspect and instrument running code from the Datadog UI, with no redeploy. They need the Datadog Agent for Remote Configuration.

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

For the capabilities, their minimum versions, and their requirements, see [Feature Compatibility][10].

## Verify

1. Check the effective configuration of the OpenTelemetry SDK. With DDOT SDKs, run `ddtrace-run --info` and check the [startup logs][11].
2. Generate traffic, then find the service's traces in the [Trace Explorer][12], its metrics in the [Metrics Explorer][13], and its logs in the [Log Explorer][14].

For missing telemetry and other problems, see [Troubleshoot application instrumentation][15].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[4]: /opentelemetry/instrument/configuration/
[5]: /profiler/enabling/?prog_lang=python
[6]: /database_monitoring/connect_dbm_and_apm/
[7]: /data_streams/
[8]: /tracing/live_debugger/
[9]: /tracing/trace_collection/dynamic_instrumentation/
[10]: /opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[11]: /tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[12]: /tracing/trace_explorer/
[13]: /metrics/explorer/
[14]: /logs/explorer/
[15]: /opentelemetry/instrument/troubleshooting/
[92]: /tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp
[93]: https://github.com/DataDog/dd-trace-py/pull/21928
