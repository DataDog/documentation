---
title: Instrument Java Applications with OpenTelemetry
description: Attach the DDOT SDK Java agent or the upstream OpenTelemetry SDK Java agent to your JVM, configure it with environment variables, and send traces, metrics, and logs over OTLP.
further_reading:
    - link: '/opentelemetry/instrument/code_based_instrumentation/'
      text: 'Create custom spans with the OpenTelemetry API'
      tag: 'Documentation'
    - link: '/opentelemetry/instrument/configuration/'
      text: 'OpenTelemetry environment variable support'
      tag: 'Documentation'
    - link: 'https://opentelemetry.io/docs/zero-code/java/agent/'
      text: 'OpenTelemetry Java agent'
      tag: 'External Site'
---

## Overview

Instrument a Java application by attaching the Java agent of an OpenTelemetry SDK to the JVM with `-javaagent`. The Java agent instruments the supported frameworks and libraries with no code changes, and sends traces, metrics, and logs over OTLP to an OpenTelemetry Collector.

- **DDOT SDK for Java** (Preview): the `dd-java-agent` JAR, with the environment variables that activate OTLP export and the OpenTelemetry Semantic Conventions. It adds Datadog-specific capabilities such as Live Debugger, Dynamic Instrumentation, SQL query-level Database Monitoring, Data Streams Monitoring, and Continuous Profiler.
- **Upstream OpenTelemetry SDK for Java**: the `opentelemetry-javaagent` JAR of the OpenTelemetry project.

## Install and run

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "DDOT SDK" %}}

**Prerequisites**

- A [supported Java runtime][30].
- The DDOT SDK for Java:
  - **Minimum version**: v1.68.0. The download below gets the latest version.
  - **Supported protocols**: `http/protobuf` (default), `grpc`, `http/json`
- An OTLP receiver that the application can reach. Datadog recommends the [DDOT Collector][31], which is in Public Preview. The [upstream OpenTelemetry Collector][32] also works: you choose the OpenTelemetry SDK and the OpenTelemetry Collector independently.
- Recommended, for the Datadog-specific capabilities: a Datadog Agent deployed alongside the OpenTelemetry setup, only for the DDOT SDK add-ons. It collects no core OpenTelemetry telemetry.

Set the environment variables, download the DDOT SDK Java agent, and start the application with `-javaagent`. Replace `my-service`, the resource attributes, the `<OTEL_COLLECTOR_HOST>` and `<DATADOG_AGENT_HOST>` placeholders, and `my-app.jar` with your values.

[30]: /tracing/trace_collection/compatibility/java/
[31]: /opentelemetry/setup/ddot_collector/
[32]: /opentelemetry/setup/collector_exporter/

```shell
# Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
export OTEL_SERVICE_NAME=my-service
export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=java
export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

# Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
export OTEL_TRACES_EXPORTER=otlp
export DD_TRACE_OTEL_ENABLED=true
export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
export DD_METRICS_OTEL_ENABLED=true
export DD_LOGS_OTEL_ENABLED=true

# Let the OpenTelemetry Collector compute the RED metrics
export OTEL_TRACES_SPAN_METRICS_ENABLED=false

# Recommended: add the trace and span IDs to application logs, for trace-log correlation
export DD_LOGS_INJECTION=true

# Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
export DD_AGENT_HOST=<DATADOG_AGENT_HOST>

# Download the DDOT SDK Java agent
curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'

# Start the application with the DDOT SDK Java agent
java -javaagent:./dd-java-agent.jar -jar my-app.jar
```

Keep the four variables that activate DDOT SDKs, and `DD_LOGS_OTEL_ENABLED=true`.

With `DD_LOGS_INJECTION=true`, the DDOT SDK adds the trace and span IDs to the logs that your application writes, so logs collected from files or standard output correlate with traces. The `datadog.log.source` resource attribute activates the Datadog [log integration pipeline][1] that parses these logs. On Kubernetes, you can set it with the `resource.opentelemetry.io/datadog.log.source` pod annotation instead.

With `DD_LOGS_OTEL_ENABLED=true`, the DDOT SDK for Java exports over OTLP the logs that the application emits with the OpenTelemetry Logs API. It doesn't export the Log4j 2, Logback, or `java.util.logging` events: collect them from the standard output or files, with log injection.

[1]: /opentelemetry/config/log_collection/#activate-log-integration-pipelines

The Datadog Agent handles Remote Configuration and data for features such as Live Debugger and Continuous Profiler. Application telemetry continues through the OpenTelemetry Collector. Features that require the Datadog Agent are unavailable without it.

{{% /tab %}}
{{% tab "Upstream OpenTelemetry SDK" %}}

**Prerequisites**

- A Java runtime that the [upstream OpenTelemetry SDK Java agent supports][33].
- An OTLP receiver that the application can reach. Datadog recommends the [DDOT Collector][34], which is in Public Preview. The [upstream OpenTelemetry Collector][35] also works: you choose the OpenTelemetry SDK and the OpenTelemetry Collector independently.

Set the environment variables, download the upstream OpenTelemetry SDK Java agent, and start the application with `-javaagent`. Replace `my-service`, the resource attributes, the `<OTEL_COLLECTOR_HOST>` placeholder, and `my-app.jar` with your values.

[33]: https://github.com/open-telemetry/opentelemetry-java-instrumentation/blob/main/docs/supported-libraries.md#jvms-and-operating-systems
[34]: /opentelemetry/setup/ddot_collector/
[35]: /opentelemetry/setup/collector_exporter/

```shell
# Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
export OTEL_SERVICE_NAME=my-service
export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=java
export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

# Download the upstream OpenTelemetry SDK Java agent
curl -Lo opentelemetry-javaagent.jar 'https://github.com/open-telemetry/opentelemetry-java-instrumentation/releases/latest/download/opentelemetry-javaagent.jar'

# Start the application with the upstream OpenTelemetry SDK Java agent
java -javaagent:./opentelemetry-javaagent.jar -jar my-app.jar
```

{{% /tab %}}
{{< /tabs >}}

To switch between the two, change the JAR and the DDOT SDK variables. The core configuration and your OpenTelemetry API instrumentation stay the same.

### Containers and application servers

- **Containers:** set the same environment variables with `ENV` in the Dockerfile or in the container specification, download the JAR at build time, and add `-javaagent` to the startup command or to `JAVA_TOOL_OPTIONS`.
- **Application servers:** pass `-javaagent` the way your server expects, for example `CATALINA_OPTS` for Tomcat or `JAVA_OPTS` for Spring Boot. See [Add the Java SDK to the JVM][4] for server-specific instructions; they apply to both Java agents.

## Configure

The DDOT SDK and the upstream OpenTelemetry SDK for Java read the standard OpenTelemetry environment variables, for example `OTEL_EXPORTER_OTLP_PROTOCOL` (`http/protobuf` by default), `OTEL_PROPAGATORS`, and `OTEL_TRACES_SAMPLER`. DDOT SDKs are configured with environment variables or system properties. See the [environment variable reference][5].

### Runtime metrics

The DDOT SDK for Java exports the JVM runtime metrics over OTLP, in the same export as the application metrics, with OpenTelemetry Semantic Conventions names such as `jvm.memory.used` and `jvm.gc.duration`. They're on by default (`DD_RUNTIME_METRICS_ENABLED`). See [OpenTelemetry runtime metrics][41].

The JMXFetch integration metrics, such as the Tomcat or Kafka JMX metrics, still go through DogStatsD to the Datadog Agent: keep UDP port 8125 of the Datadog Agent reachable from the workload.

<!-- Internal: APMAPI-2870 tracks the remaining DogStatsD metric paths of the SDKs, JMXFetch included. Update this paragraph when JMXFetch metrics go over OTLP. -->

## Enable Datadog-specific capabilities

The DDOT SDK for Java adds Datadog-specific capabilities on top of the OpenTelemetry SDK capabilities, for example:

- [Continuous Profiler][6]: CPU, memory, and lock profiles. Needs the Datadog Agent.
- [SQL query-level Database Monitoring][7]: connects database queries with the traces that run them.
- [Data Streams Monitoring][8]: end-to-end latency and throughput of your queues and streams. Needs the Datadog Agent.
- [Live Debugger][9] and [Dynamic Instrumentation][10]: inspect and instrument running code from the Datadog UI, with no redeploy. They need the Datadog Agent for Remote Configuration.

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

See [Feature Compatibility][11] for the capabilities, the minimum versions, and their requirements.

## Verify

1. Check the effective configuration of the OpenTelemetry SDK. With DDOT SDKs, use the [startup logs][12].
2. Generate traffic, then find the service's traces in the [Trace Explorer][13], its metrics in the [Metrics Explorer][14], and its logs in the [Log Explorer][15].

For missing telemetry and other problems, see [Troubleshoot application instrumentation][16].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[4]: /tracing/trace_collection/dd_libraries/java/#add-the-java-sdk-to-the-jvm
[5]: /opentelemetry/instrument/configuration/
[6]: /profiler/enabling/?prog_lang=java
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
