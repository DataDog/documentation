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

Instrument a Java application by attaching the Java agent of an OpenTelemetry SDK to the JVM with `-javaagent`. The Java agent instruments the supported frameworks and libraries with no code changes. It sends traces, metrics, and logs over OTLP to an OpenTelemetry Collector or, where you can't run one, directly to Datadog.

- **DDOT SDK for Java** (Preview): the `dd-java-agent` JAR, with the environment variables that activate OTLP export and the OpenTelemetry Semantic Conventions. It adds [Datadog-specific capabilities](#enable-datadog-specific-capabilities).
- **Upstream OpenTelemetry SDK for Java**: the `opentelemetry-javaagent` JAR from the OpenTelemetry project.

## Install and run

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "DDOT SDK" %}}

**Prerequisites**

- A [supported Java runtime][30].
- The DDOT SDK for Java:
  - **Minimum version**: v1.68.0. The download command in the example gets the latest version.
  - **Supported protocols**: `http/protobuf` (default), `grpc`, `http/json`
- An OpenTelemetry Collector that the application can reach, or, where you can't run one, the [Datadog OTLP intake](/opentelemetry/instrument/manually_managed_sdks/send_directly/). On Kubernetes, Datadog recommends the [DDOT Collector][31], which is in Preview. On other platforms, Datadog recommends the [Agent's Collector][42]. It runs alongside the Datadog Agent, which some DDOT SDK capabilities need. The [upstream OpenTelemetry Collector][32] also works. You choose the OpenTelemetry SDK and the OpenTelemetry Collector independently.
- Recommended: a [Datadog Agent for the DDOT SDK add-ons](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons), such as Live Debugger and Continuous Profiler.


[30]: /tracing/trace_collection/compatibility/java/
[31]: /opentelemetry/setup/ddot_collector/
[32]: /opentelemetry/setup/collector_exporter/
[42]: /opentelemetry/setup/agent/collector/

1. Set the environment variables. Replace `my-service`, the resource attributes, the `<OTEL_COLLECTOR_HOST>` and `<DATADOG_AGENT_HOST>` placeholders, and `my-app.jar` with your values.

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

   # Let the OpenTelemetry Collector, or the Datadog OTLP intake with compute_stats=true, compute the APM RED metrics
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Recommended: add the trace and span IDs to application logs, for trace-log correlation
   export DD_LOGS_INJECTION=true

   # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
   export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
   ```

   **To send directly to Datadog instead**, where you can't run an OpenTelemetry Collector, replace the `OTEL_EXPORTER_OTLP_ENDPOINT` line with the following lines, and replace `<DATADOG_API_KEY>` with your Datadog API key. See [Send OpenTelemetry Data Directly to Datadog](/opentelemetry/instrument/manually_managed_sdks/send_directly/).

   ```shell
   export OTEL_EXPORTER_OTLP_ENDPOINT=https://otlp.{{< region-param key="dd_site" >}}
   export OTEL_EXPORTER_OTLP_HEADERS=dd-api-key=<DATADOG_API_KEY>,compute_stats=true
   ```

   Without a Datadog Agent, the DDOT SDK logs failed connections to `localhost:8126`, which don't affect the OTLP export: the [add-ons that need the Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons) are off. The DDOT SDK for Java exports only the logs of the OpenTelemetry Logs API over OTLP, not Log4j 2, Logback, or `java.util.logging` logs. To send those logs directly, use the upstream OpenTelemetry SDK Java agent.

2. Download the DDOT SDK Java agent:

   ```shell
   curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

3. Start the application with the DDOT SDK Java agent:

   ```shell
   java -javaagent:./dd-java-agent.jar -jar my-app.jar
   ```

Keep the four variables that activate DDOT SDKs and `DD_LOGS_OTEL_ENABLED=true`.

With `DD_LOGS_INJECTION=true`, the DDOT SDK adds the trace and span IDs to the logs that your application writes. Logs collected from files or standard output then correlate with traces. The `datadog.log.source` resource attribute activates the Datadog [log integration pipeline][1] that parses these logs. On Kubernetes, you can set it with the `resource.opentelemetry.io/datadog.log.source` pod annotation instead.

With `DD_LOGS_OTEL_ENABLED=true`, the DDOT SDK for Java uses OTLP to export the logs that the application emits with the OpenTelemetry Logs API. It doesn't export Log4j 2, Logback, or `java.util.logging` events. Collect those from the standard output or files, with log injection.

[1]: /opentelemetry/config/log_collection/#activate-log-integration-pipelines

The Datadog Agent serves only the Datadog-specific capabilities. Your traces, metrics, and logs go to the OpenTelemetry Collector whether or not you deploy the Datadog Agent. See [The Datadog Agent for the add-ons](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

{{% /tab %}}
{{% tab "Upstream OpenTelemetry SDK" %}}

**Prerequisites**

- A Java runtime that the [upstream OpenTelemetry SDK Java agent supports][33].
- An OpenTelemetry Collector that the application can reach, or, where you can't run one, the [Datadog OTLP intake](/opentelemetry/instrument/manually_managed_sdks/send_directly/). Datadog recommends the [DDOT Collector][34], which is in Preview. The [upstream OpenTelemetry Collector][35] also works. You choose the OpenTelemetry SDK and the OpenTelemetry Collector independently.


[33]: https://github.com/open-telemetry/opentelemetry-java-instrumentation/blob/main/docs/supported-libraries.md#jvms-and-operating-systems
[34]: /opentelemetry/setup/ddot_collector/
[35]: /opentelemetry/setup/collector_exporter/

1. Set the environment variables. Replace `my-service`, the resource attributes, the `<OTEL_COLLECTOR_HOST>` placeholder, and `my-app.jar` with your values.

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=java
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta
   ```

   **To send directly to Datadog instead**, where you can't run an OpenTelemetry Collector, replace the `OTEL_EXPORTER_OTLP_ENDPOINT` line with the following lines, and replace `<DATADOG_API_KEY>` with your Datadog API key. See [Send OpenTelemetry Data Directly to Datadog](/opentelemetry/instrument/manually_managed_sdks/send_directly/).

   ```shell
   export OTEL_EXPORTER_OTLP_ENDPOINT=https://otlp.{{< region-param key="dd_site" >}}
   export OTEL_EXPORTER_OTLP_HEADERS=dd-api-key=<DATADOG_API_KEY>,compute_stats=true
   ```

2. Download the upstream OpenTelemetry SDK Java agent:

   ```shell
   curl -Lo opentelemetry-javaagent.jar 'https://github.com/open-telemetry/opentelemetry-java-instrumentation/releases/latest/download/opentelemetry-javaagent.jar'
   ```

3. Start the application with the upstream OpenTelemetry SDK Java agent:

   ```shell
   java -javaagent:./opentelemetry-javaagent.jar -jar my-app.jar
   ```

{{% /tab %}}
{{< /tabs >}}

To switch between the DDOT SDK and the upstream OpenTelemetry SDK, change the JAR and the DDOT SDK variables. The core configuration and your OpenTelemetry API instrumentation stay the same.

### Containers and application servers

- **Containers**: Set the same environment variables with `ENV` in the Dockerfile or in the container specification. Download the JAR at build time, and add `-javaagent` to the startup command or to `JAVA_TOOL_OPTIONS`.
- **Application servers**: Pass `-javaagent` the way your server expects, for example `CATALINA_OPTS` for Tomcat or `JAVA_OPTS` for Spring Boot. For server-specific instructions, see [Add the Java SDK to the JVM][4]. They apply to both Java agents.

## Configure

The DDOT SDK and the upstream OpenTelemetry SDK for Java both read the standard OpenTelemetry environment variables, such as `OTEL_EXPORTER_OTLP_PROTOCOL` (`http/protobuf` by default), `OTEL_PROPAGATORS`, and `OTEL_TRACES_SAMPLER`. You configure DDOT SDKs with environment variables or system properties. See the [environment variable reference][5].

### Runtime metrics

The DDOT SDK for Java exports the JVM runtime metrics over OTLP, in the same export as the application metrics. They use OpenTelemetry Semantic Conventions names, such as `jvm.memory.used` and `jvm.gc.duration`. They're on by default (`DD_RUNTIME_METRICS_ENABLED`). See [OpenTelemetry runtime metrics][41].

The JMXFetch integration metrics, such as the Tomcat or Kafka JMX metrics, go through DogStatsD to the Datadog Agent. Keep UDP port 8125 of the Datadog Agent reachable from the workload.

## Enable Datadog-specific capabilities

With the DDOT SDK for Java, you can use Datadog-specific capabilities such as:

- [Continuous Profiler][6]: CPU, memory, and lock profiles. Needs the Datadog Agent.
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
