---
title: Set Up the OpenTelemetry Operator Yourself
description: On Kubernetes, set up automatic injection with an OpenTelemetry Operator and OpenTelemetry Collectors that you install and manage yourself, instead of with the OpenTelemetry Kube Stack installer.
further_reading:
    - link: '/opentelemetry/instrument/automatic_injection/'
      text: 'Automatic Injection with the OpenTelemetry Operator'
      tag: 'Documentation'
    - link: '/opentelemetry/setup/ddot_collector/kubernetes/'
      text: 'Install the DDOT Collector on Kubernetes'
      tag: 'Documentation'
    - link: 'https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/'
      text: 'OpenTelemetry Operator automatic instrumentation'
      tag: 'External Site'
---

## Overview

Use this page when you already run an OpenTelemetry Operator and OpenTelemetry Collectors in your cluster, or when you install them yourself instead of with the [OpenTelemetry Kube Stack installer][1]. You set up:

1. The OpenTelemetry Operator.
2. An OpenTelemetry Collector running as a DaemonSet.
3. With DDOT SDKs, a Datadog Agent deployed alongside the OpenTelemetry setup, only for the DDOT SDK add-ons.
4. The `Instrumentation` resource, which gives the OpenTelemetry SDK images and their configuration.

Then [annotate your workloads][2]. Skip the steps whose components are already installed.

## Install the OpenTelemetry Operator

Install the [OpenTelemetry Operator][3] and cert-manager, which its admission webhook needs. See [Install the OpenTelemetry Operator][4] for the commands.

## Deploy the OpenTelemetry Collector as a DaemonSet

Datadog recommends running the OpenTelemetry Collector as a DaemonSet, so that each node's OpenTelemetry Collector receives the telemetry of its pods, and enriches it with their Kubernetes and host metadata, such as the pod, the workload, and the host name, with the `k8s_attributes` processor. Note the endpoint that the pods use to reach it: it's the `<OTEL_COLLECTOR_HOST>` of the `Instrumentation` resource.

{{< tabs >}}
{{% tab "DDOT Collector (recommended)" %}}

Deploy the [DDOT Collector][11], which is in Public Preview, as a DaemonSet with the OpenTelemetry Operator. See [Install the DDOT Collector on Kubernetes][12].

[11]: /opentelemetry/setup/ddot_collector/
[12]: /opentelemetry/setup/ddot_collector/kubernetes/

{{% /tab %}}
{{% tab "Upstream OpenTelemetry Collector" %}}

Deploy the upstream OpenTelemetry Collector as a DaemonSet, with the Datadog components of the OpenTelemetry Collector Contrib. See [Deploy the OpenTelemetry Collector][13].

[13]: /opentelemetry/setup/collector_exporter/deploy/

{{% /tab %}}
{{< /tabs >}}

## Deploy the Datadog Agent for the DDOT SDK add-ons

This section applies to DDOT SDKs. Datadog recommends a Datadog Agent deployed alongside the OpenTelemetry setup, only for the DDOT SDK add-ons, such as Live Debugger, Dynamic Instrumentation, and Continuous Profiler. It proxies Remote Configuration and transports the data of the add-ons. It collects no core OpenTelemetry telemetry: traces, metrics, and logs still go over OTLP to the OpenTelemetry Collector. Note its host: it's the `<DATADOG_AGENT_HOST>` of the `Instrumentation` resource. See [Add the Datadog Agent][5], and [The Datadog Agent for the DDOT SDK add-ons][6].

## Create the Instrumentation resource

Create the `Instrumentation` resource in the namespace of your workloads. Choose the tab of your OpenTelemetry SDK. Replace `<OTEL_COLLECTOR_HOST>` and the deployment environment with your values. With DDOT SDKs, also replace `<DATADOG_AGENT_HOST>` for the add-ons that need the Datadog Agent.

{{< tabs >}}
{{% tab "DDOT SDKs" %}}

```shell
kubectl apply -n my-namespace -f - <<'EOF'
apiVersion: opentelemetry.io/v1alpha1
kind: Instrumentation
metadata:
  name: ddot-instrumentation
spec:
  # Core configuration: OTLP export to the OpenTelemetry Collector, propagation, sampling, and environment
  exporter:
    endpoint: http://<OTEL_COLLECTOR_HOST>:4318
  propagators: [tracecontext, baggage]
  sampler:
    type: parentbased_always_on
  resource:
    resourceAttributes:
      deployment.environment.name: production
  env:
    - name: OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE
      value: delta
    # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
    - name: OTEL_TRACES_EXPORTER
      value: otlp
    - name: DD_TRACE_OTEL_ENABLED
      value: "true"
    - name: DD_TRACE_OTEL_SEMANTICS_ENABLED
      value: "true"
    - name: DD_METRICS_OTEL_ENABLED
      value: "true"
    # OTLP logs export: on for Java, and for Go through inject-sdk. The dotnet, nodejs, and python sections turn it off
    - name: DD_LOGS_OTEL_ENABLED
      value: "true"
    # Let the OpenTelemetry Collector compute the RED metrics
    - name: OTEL_TRACES_SPAN_METRICS_ENABLED
      value: "false"
    # Recommended: add the trace and span IDs to application logs, for trace-log correlation
    - name: DD_LOGS_INJECTION
      value: "true"
    # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
    - name: DD_AGENT_HOST
      value: <DATADOG_AGENT_HOST>
  # DDOT SDK images. The env of a language section takes precedence over the env list above
  java:
    image: datadog/dd-otel-autoinstrumentation-java:1.69.1-preview
  dotnet:
    image: datadog/dd-otel-autoinstrumentation-dotnet:3.59.0-preview
    env:
      # Load the DDOT SDK for .NET instead of the upstream OpenTelemetry SDK
      - name: CORECLR_PROFILER
        value: "{846F5F1C-F9AE-4B07-969E-05C26BC060D8}"
      - name: CORECLR_PROFILER_PATH
        value: /otel-auto-instrumentation-dotnet/linux/Datadog.Trace.ClrProfiler.Native.so
      - name: DD_DOTNET_TRACER_HOME
        value: /otel-auto-instrumentation-dotnet
      # Logs are collected from the standard output: OTLP export of the ILogger logs would duplicate them
      - name: DD_LOGS_OTEL_ENABLED
        value: "false"
  nodejs:
    image: datadog/dd-otel-autoinstrumentation-js:6.27-preview
    env:
      # Logs are collected from the standard output: OTLP logs export would turn off the log injection
      - name: DD_LOGS_OTEL_ENABLED
        value: "false"
  python:
    image: datadog/dd-otel-autoinstrumentation-python:4.17.2-preview
    env:
      # Logs are collected from the standard output: OTLP export of the logging module's logs would duplicate them
      - name: DD_LOGS_OTEL_ENABLED
        value: "false"
EOF
```

Keep the four variables that activate DDOT SDKs. `DD_LOGS_OTEL_ENABLED` depends on the language, for the reasons on each [language page][10]: `true` in the shared `env` list for Java, and for Go workloads annotated with `inject-sdk`, and `false` in the `dotnet`, `nodejs`, and `python` sections, whose `env` takes precedence. The logs of .NET, Node.js, and Python are collected from the standard output, with the trace and span IDs that `DD_LOGS_INJECTION=true` adds.

For .NET applications on musl-based images such as Alpine, `CORECLR_PROFILER_PATH` points to the `linux-musl` directory instead.

The Datadog Agent is only used for the Datadog-specific capabilities: it proxies Remote Configuration and transports the data of these capabilities, such as Continuous Profiler profiles. It collects no core OpenTelemetry telemetry: traces, metrics, and logs keep flowing over OTLP to the OpenTelemetry Collector. Without it, those capabilities are off, and your traces, metrics, and logs are unchanged.

[10]: /opentelemetry/instrument/manually_managed_sdks/

{{% /tab %}}
{{% tab "Upstream OpenTelemetry SDKs" %}}

```shell
kubectl apply -n my-namespace -f - <<'EOF'
apiVersion: opentelemetry.io/v1alpha1
kind: Instrumentation
metadata:
  name: upstream-otel-instrumentation
spec:
  # Core configuration: OTLP export to the OpenTelemetry Collector, propagation, sampling, and environment
  exporter:
    endpoint: http://<OTEL_COLLECTOR_HOST>:4318
  propagators: [tracecontext, baggage]
  sampler:
    type: parentbased_always_on
  resource:
    resourceAttributes:
      deployment.environment.name: production
  env:
    - name: OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE
      value: delta
EOF
```

The OpenTelemetry Operator uses the upstream OpenTelemetry SDK images of its release by default. To pin them, set `image` in the `java`, `dotnet`, `nodejs`, and `python` sections.

{{% /tab %}}
{{< /tabs >}}

To switch between the two, change the images and the DDOT SDK variables. The core configuration stays the same.

## Next steps

[Annotate your workloads][2], then [verify the setup][7]. In the annotations, use the namespace and name of your `Instrumentation` resource, for example `my-namespace/ddot-instrumentation` or `my-namespace/upstream-otel-instrumentation`, or `"true"` when it's the only `Instrumentation` resource in the namespace of the workload.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/instrument/automatic_injection/#install-with-the-opentelemetry-kube-stack-installer-recommended
[2]: /opentelemetry/instrument/automatic_injection/#annotate-your-workloads
[3]: https://opentelemetry.io/docs/platforms/kubernetes/operator/
[4]: /opentelemetry/setup/ddot_collector/kubernetes/#install-the-opentelemetry-operator
[5]: /opentelemetry/setup/ddot_collector/kubernetes/#install-the-core-datadog-agent-alongside-ddot
[6]: /opentelemetry/architecture/#the-datadog-agent-for-the-ddot-sdk-add-ons
[7]: /opentelemetry/instrument/automatic_injection/#verify
