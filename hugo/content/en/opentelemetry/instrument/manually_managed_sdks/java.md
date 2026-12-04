---
title: Instrument Java Applications with OpenTelemetry
description: Attach the DDOT SDK Java agent or the upstream OpenTelemetry Java agent to your JVM, configure it with environment variables, and send traces, metrics, and logs over OTLP.
further_reading:
    - link: '/opentelemetry/instrument/ddot_sdks/api_support/'
      text: 'Use the OpenTelemetry API with DDOT SDKs'
      tag: 'Documentation'
    - link: '/opentelemetry/config/environment_variable_support/'
      text: 'OpenTelemetry environment variable support'
      tag: 'Documentation'
    - link: 'https://opentelemetry.io/docs/zero-code/java/agent/'
      text: 'OpenTelemetry Java agent'
      tag: 'External Site'
---

## Overview

Instrument a Java application by attaching a Java agent to the JVM with `-javaagent`. The Java agent instruments the supported frameworks and libraries with no code changes, and sends traces, metrics, and logs over OTLP to an OpenTelemetry Collector.

- **DDOT SDK for Java** (Preview): the `dd-java-agent` JAR, with the environment variables that turn on OTLP export and the OpenTelemetry Semantic Conventions. It adds Datadog capabilities such as Live Debugger, Dynamic Instrumentation, Data Streams Monitoring, and Continuous Profiler.
- **Upstream OpenTelemetry SDK for Java**: the `opentelemetry-javaagent` JAR of the OpenTelemetry project.

## Prerequisites

- A [supported Java runtime][1].
- For the DDOT SDK, `dd-java-agent` 1.62.0 or later for OTLP export, and 1.68.0 or later for the OpenTelemetry Semantic Conventions of HTTP clients and servers. The download below gets the latest version.
- An OTLP receiver that the application can reach. Datadog recommends the [DDOT Collector][2], which is in Public Preview. The [upstream OpenTelemetry Collector][3] also works.

## Install and run

Set the environment variables, download the Java agent, and start the application with `-javaagent`. Replace `my-service`, the resource attributes, the OTLP endpoint, and `my-app.jar` with your values.

{{< tabs >}}
{{% tab "DDOT SDK" %}}

```shell
# Turn the Datadog SDK into a DDOT SDK: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
export OTEL_TRACES_EXPORTER=otlp
export DD_TRACE_OTEL_ENABLED=true
export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
export DD_METRICS_OTEL_ENABLED=true
export DD_LOGS_OTEL_ENABLED=true

# Identify the service
export OTEL_SERVICE_NAME=my-service
export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0

# Send OTLP to the OpenTelemetry Collector, with delta temporality for metrics
export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

# Download the DDOT SDK Java agent
curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'

# Start the application with the Java agent
java -javaagent:./dd-java-agent.jar -jar my-app.jar
```

Keep all five DDOT SDK variables. Without `DD_TRACE_OTEL_SEMANTICS_ENABLED=true`, traces use Datadog semantics, and the SDK isn't a DDOT SDK. With `DD_METRICS_OTEL_ENABLED=true`, the DDOT SDK also exports the JVM runtime metrics over OTLP, with their OpenTelemetry names, such as `jvm.memory.used`.

{{% /tab %}}
{{% tab "Upstream OpenTelemetry SDK" %}}

```shell
# Identify the service
export OTEL_SERVICE_NAME=my-service
export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0

# Send OTLP to the OpenTelemetry Collector, with delta temporality for metrics
export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

# Download the upstream OpenTelemetry Java agent
curl -Lo opentelemetry-javaagent.jar 'https://github.com/open-telemetry/opentelemetry-java-instrumentation/releases/latest/download/opentelemetry-javaagent.jar'

# Start the application with the Java agent
java -javaagent:./opentelemetry-javaagent.jar -jar my-app.jar
```

The upstream OpenTelemetry Java agent exports traces, metrics, and logs over OTLP by default.

{{% /tab %}}
{{< /tabs >}}

To switch between the two, change the JAR and the DDOT SDK variables. The OpenTelemetry environment variables and your OpenTelemetry API instrumentation stay the same.

### Containers and application servers

- **Containers:** set the same environment variables with `ENV` in the Dockerfile or in the container specification, download the JAR at build time, and add `-javaagent` to the startup command or to `JAVA_TOOL_OPTIONS`.
- **Application servers:** pass `-javaagent` the way your server expects, for example `CATALINA_OPTS` for Tomcat or `JAVA_OPTS` for Spring Boot. See [Add the Java SDK to the JVM][4] for server-specific instructions; they apply to both Java agents.

## Configure

The Java agent reads the standard OpenTelemetry environment variables, for example `OTEL_EXPORTER_OTLP_PROTOCOL` (`http/protobuf` by default), `OTEL_PROPAGATORS`, and `OTEL_TRACES_SAMPLER`. DDOT SDKs don't support OpenTelemetry declarative configuration (`OTEL_CONFIG_FILE`): use environment variables or system properties. See the [environment variable reference][5].

## Enable Datadog capabilities

These capabilities need the DDOT SDK and a Datadog Agent deployed alongside the OpenTelemetry setup, only for the DDOT SDK add-ons. That Datadog Agent proxies Remote Configuration and transports the add-ons' data. Traces, metrics, and logs keep flowing over OTLP to the OpenTelemetry Collector.

For example, to enable Continuous Profiler, add:

```shell
export DD_PROFILING_ENABLED=true
export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
```

See [Feature Compatibility][6] for the capabilities and their requirements.

## Verify

1. Check the Java agent's [startup logs][7] for the effective OpenTelemetry configuration.
2. Generate traffic, then find the service's traces in the [Trace Explorer][8], its metrics in the [Metrics Explorer][9], and its logs in the [Log Explorer][10].

For missing telemetry, see [OpenTelemetry troubleshooting][11].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /tracing/trace_collection/compatibility/java/
[2]: /opentelemetry/setup/ddot_collector/
[3]: /opentelemetry/setup/collector_exporter/
[4]: /tracing/trace_collection/dd_libraries/java/#add-the-java-sdk-to-the-jvm
[5]: /opentelemetry/config/environment_variable_support/
[6]: /opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[7]: /tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[8]: /tracing/trace_explorer/
[9]: /metrics/explorer/
[10]: /logs/explorer/
[11]: /opentelemetry/troubleshooting/
