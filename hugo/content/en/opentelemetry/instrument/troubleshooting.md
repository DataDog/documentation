---
title: Troubleshoot Application Instrumentation
description: Troubleshoot OpenTelemetry instrumentation with DDOT SDKs and upstream OpenTelemetry SDKs, injected by the OpenTelemetry Operator or manually managed.
further_reading:
    - link: '/opentelemetry/troubleshooting/'
      text: 'OpenTelemetry troubleshooting: OpenTelemetry Collector, hostnames, and tags'
      tag: 'Documentation'
    - link: '/tracing/troubleshooting/tracer_startup_logs/'
      text: 'Startup logs'
      tag: 'Documentation'
    - link: 'https://opentelemetry.io/docs/platforms/kubernetes/operator/troubleshooting/automatic/'
      text: 'Troubleshoot the OpenTelemetry Operator automatic instrumentation'
      tag: 'External Site'
---

## Overview

Use this page to fix application instrumentation problems with either setup method: [automatic injection with the OpenTelemetry Operator][1] or [manually managed OpenTelemetry SDKs][2]. For OpenTelemetry Collector, hostname, and tag problems, see [OpenTelemetry troubleshooting][3].

Start by checking the effective configuration of the OpenTelemetry SDK: its OTLP endpoint, protocol, and enabled signals. With DDOT SDKs, check the [startup logs][4]. A configuration log doesn't confirm that telemetry is delivered.

## The OpenTelemetry Operator doesn't inject the OpenTelemetry SDK

**Symptom**: The pods start without the OpenTelemetry SDK. They have no `opentelemetry-auto-instrumentation-*` init container and no `OTEL_*` environment variables.

**Resolution**:

- **Annotation location**: Put the `instrumentation.opentelemetry.io/inject-<language>` annotation on the **pod template** (`spec.template.metadata.annotations`), not on the Deployment's own metadata.
- **Pod restart**: Restart the pods after you add the annotation or change the `Instrumentation` resource, for example with `kubectl rollout restart deployment/my-app -n my-namespace`. The OpenTelemetry Operator injects pods only when they're created.
- **`Instrumentation` resource**: Create the `Instrumentation` resource in the namespace of the workload, or name it in the annotation as `<namespace>/<instrumentation-name>`. When a namespace has several `Instrumentation` resources, the annotation must name one.
- **OpenTelemetry Operator health**: Check that the OpenTelemetry Operator and its admission webhook are running. Read the logs of the OpenTelemetry Operator for injection errors. The webhook needs a certificate, typically from cert-manager.

## Spans are duplicated

**Symptom**: Each request produces two traces or two spans for the same operation, or two services with the same name.

**Cause**: Two OpenTelemetry SDKs or instrumentations run for the same code.

**Resolution**: Run one OpenTelemetry SDK per application process. Find the case that matches your setup:

- **Datadog Admission Controller and OpenTelemetry Operator**: Both inject an SDK into the same pod. Add the `admission.datadoghq.com/enabled: "false"` label to the pod template, so that the Datadog Admission Controller (Datadog Operator, Single Step Instrumentation) doesn't inject a Datadog SDK. It must be a label, not an annotation.
- **Injected and bundled OpenTelemetry SDKs**: The application already includes an OpenTelemetry SDK, for example the OpenTelemetry Spring Boot starter, and the OpenTelemetry Operator injects another one. For these workloads, use `instrumentation.opentelemetry.io/inject-sdk` instead of `inject-<language>`, or remove the bundled SDK.
- **Instrumentation libraries**: The application registers an upstream OpenTelemetry instrumentation library for a library that the DDOT SDK also instruments. See [Using upstream OpenTelemetry instrumentation libraries][5].

## No telemetry reaches the OpenTelemetry Collector

**Symptom**: The startup logs show the OpenTelemetry SDK, but no traces, metrics, or logs reach the OpenTelemetry Collector or Datadog.

**Resolution**:

- **Endpoint and protocol**: Match `OTEL_EXPORTER_OTLP_PROTOCOL` with the port. Port `4318` is OTLP over HTTP, and port `4317` is OTLP over gRPC. The upstream OpenTelemetry SDK for Python uses `grpc` by default. The DDOT SDK for Node.js only supports `http/json`. See the supported protocols on each [language page][2].
- **DDOT SDK variables**: Set `OTEL_TRACES_EXPORTER=otlp` and the other variables that activate DDOT SDKs. Without them, a DDOT SDK sends its traces to the Datadog Agent instead of the OpenTelemetry Collector.
- **Reachability**: On Kubernetes, point the OpenTelemetry SDK at the Service of the `daemon` OpenTelemetry Collector, which runs on every node. Check that no network policy blocks the traffic.

## Services or trace metrics are missing in APM

**Symptom**: Traces arrive in Datadog, but the service doesn't appear in the Catalog, or its request rate, errors, and latency are missing.

**Resolution**:

- **Trace metrics with DDOT SDKs**: Set `OTEL_TRACES_SPAN_METRICS_ENABLED=false` with DDOT SDKs, so that the OpenTelemetry Collector computes the trace metrics of every service, once.
- **OpenTelemetry Collector pipeline**: Check that the pipeline has the Datadog connector with the Datadog exporter, or the span metrics connector with the OTLP HTTP exporter. See [Services or trace metrics are missing in APM][6] in OpenTelemetry troubleshooting.

## The service name, version, or environment is wrong

**Symptom**: The service appears as `unknown_service`, under the wrong name, or without its version or environment.

**Resolution**:

- **`service.name`**: Set it with the `OTEL_SERVICE_NAME` environment variable, or on Kubernetes with the `resource.opentelemetry.io/service.name` pod annotation.
- **`service.version`**: On Kubernetes, let it come from the container image tag, following the OpenTelemetry [Kubernetes resource attributes conventions][7]. Otherwise, set it in `OTEL_RESOURCE_ATTRIBUTES`.
- **`deployment.environment.name`**: Set it in `OTEL_RESOURCE_ATTRIBUTES`, or in the `resource.resourceAttributes` of the `Instrumentation` resource.

## Traces use Datadog semantics

**Symptom**: The spans of a DDOT SDK carry Datadog attributes, such as `http.status_code`, instead of the OpenTelemetry ones, such as `http.response.status_code`.

**Resolution**: Set `DD_TRACE_OTEL_SEMANTICS_ENABLED=true` with the other variables that activate DDOT SDKs. Use at least the minimum version listed on your [language page][2].

## Logs are duplicated, not correlated with traces, or not parsed

**Symptom**: The same log line appears twice in Datadog, the logs have no trace ID, or their attributes aren't parsed.

**Resolution**:

- **Duplicated logs**: With `DD_LOGS_OTEL_ENABLED=true`, the DDOT SDKs for .NET and Python also export the `ILogger` and `logging` logs over OTLP. This duplicates the logs collected from the standard output. Set `DD_LOGS_OTEL_ENABLED=false` for these languages.
- **No trace ID with DDOT SDKs**: Set `DD_LOGS_INJECTION=true`. In Node.js, also set `DD_LOGS_OTEL_ENABLED=false`, because `DD_LOGS_OTEL_ENABLED=true` turns off log injection. Log in JSON so that Datadog reads the trace and span IDs without parsing rules.
- **Not parsed**: Set the `datadog.log.source` resource attribute, for example `java`, to activate the Datadog [log integration pipeline][8]. On Kubernetes, use the `resource.opentelemetry.io/datadog.log.source` pod annotation.

## Datadog-specific capabilities don't work

**Symptom**: Continuous Profiler, Live Debugger, Dynamic Instrumentation, or Data Streams Monitoring has no data, while traces, metrics, and logs work.

**Resolution**:

- **OpenTelemetry SDK**: These capabilities need a DDOT SDK, not an upstream OpenTelemetry SDK.
- **Datadog Agent**: Set `DD_AGENT_HOST` to a Datadog Agent that the application can reach on port `8126`. The Datadog Agent proxies Remote Configuration and transports the data of these capabilities.
- **Capability variables**: Turn on each capability with its variable, for example `DD_PROFILING_ENABLED=true`. For the requirements of each capability, see [Feature Compatibility][9].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/instrument/automatic_injection/
[2]: /opentelemetry/instrument/manually_managed_sdks/
[3]: /opentelemetry/troubleshooting/
[4]: /tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[5]: /opentelemetry/instrument/instrumentation_libraries/
[6]: /opentelemetry/troubleshooting/#services-or-trace-metrics-are-missing-in-apm
[7]: https://opentelemetry.io/docs/specs/semconv/non-normative/k8s-attributes/
[8]: /opentelemetry/config/log_collection/#activate-log-integration-pipelines
[9]: /opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
