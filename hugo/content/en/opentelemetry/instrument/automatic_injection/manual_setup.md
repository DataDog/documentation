---
title: Use Your Own OpenTelemetry Operator
description: Set up automatic injection on Kubernetes with an OpenTelemetry Operator and OpenTelemetry Collectors that you install and manage yourself, instead of with the OpenTelemetry Kube Stack installer.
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

Use this page if you already run an OpenTelemetry Operator and OpenTelemetry Collectors in your cluster, or if you install them yourself instead of with the [OpenTelemetry Kube Stack installer][1]. You set up:

1. The OpenTelemetry Operator.
2. An OpenTelemetry Collector running as a DaemonSet.
3. With DDOT SDKs, a Datadog Agent deployed alongside the OpenTelemetry setup, only for the DDOT SDK add-ons.
4. An `Instrumentation` custom resource, a Kubernetes resource type that the OpenTelemetry Operator defines. It gives the OpenTelemetry SDK images and their configuration.

Skip the steps for components that are already installed. Then [annotate your workloads][2].

## Install the OpenTelemetry Operator

Install the [OpenTelemetry Operator][3] and cert-manager. The OpenTelemetry Operator's admission webhook needs cert-manager. For the commands, see [Install the OpenTelemetry Operator][4].

## Deploy the OpenTelemetry Collector as a DaemonSet

Datadog recommends running the OpenTelemetry Collector as a DaemonSet. Each node's OpenTelemetry Collector then receives the telemetry of the pods on that node. Its `k8s_attributes` processor enriches the telemetry with the Kubernetes and host metadata of the pods, such as the pod, the workload, and the host name.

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

Note the endpoint that the pods use to reach the OpenTelemetry Collector. You use it as `<OTEL_COLLECTOR_HOST>` in the `Instrumentation` resource.

## Deploy the Datadog Agent for the DDOT SDK add-ons

This section applies only to DDOT SDKs. Datadog recommends a [Datadog Agent for the DDOT SDK add-ons][6], such as Live Debugger, Dynamic Instrumentation, and Continuous Profiler.

1. Deploy the Datadog Agent. See [Add the Datadog Agent][5].
2. Note the host of the Datadog Agent. You use it as `<DATADOG_AGENT_HOST>` in the `Instrumentation` resource.

## Create the Instrumentation resource

1. Choose the tab for your OpenTelemetry SDK.
2. Replace `<OTEL_COLLECTOR_HOST>` and the deployment environment with your values. With DDOT SDKs, also replace `<DATADOG_AGENT_HOST>` for the add-ons that need the Datadog Agent.
3. Run the command to create the `Instrumentation` resource in the namespace of your workloads.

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

Keep the four variables that activate DDOT SDKs.

The value of `DD_LOGS_OTEL_ENABLED` depends on the language. Each [language page][10] gives the reasons:

- **`true`**: in the shared `env` list, for Java and for Go workloads annotated with `inject-sdk`.
- **`false`**: in the `dotnet`, `nodejs`, and `python` sections, whose `env` takes precedence.

The logs of .NET, Node.js, and Python are collected from the standard output. They include the trace and span IDs that `DD_LOGS_INJECTION=true` adds.

For .NET applications on musl-based images such as Alpine, point `CORECLR_PROFILER_PATH` to the `linux-musl` directory instead.

The Datadog Agent serves only the Datadog-specific capabilities. Your traces, metrics, and logs go to the OpenTelemetry Collector with or without it. See [The Datadog Agent for the add-ons](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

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

1. [Annotate your workloads][2]. In the annotations, use the namespace and name of your `Instrumentation` resource, for example `my-namespace/ddot-instrumentation` or `my-namespace/upstream-otel-instrumentation`. You can also use `"true"` when it's the only `Instrumentation` resource in the namespace of the workload.
2. [Verify the setup][7].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/instrument/automatic_injection/#install-with-the-opentelemetry-kube-stack-installer
[2]: /opentelemetry/instrument/automatic_injection/#annotate-your-workloads
[3]: https://opentelemetry.io/docs/platforms/kubernetes/operator/
[4]: /opentelemetry/setup/ddot_collector/kubernetes/#install-the-opentelemetry-operator
[5]: /opentelemetry/setup/ddot_collector/kubernetes/#install-the-core-datadog-agent-alongside-ddot
[6]: /opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons
[7]: /opentelemetry/instrument/automatic_injection/#verify
