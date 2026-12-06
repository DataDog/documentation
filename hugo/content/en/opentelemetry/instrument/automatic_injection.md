---
title: Automatic Injection with the OpenTelemetry Operator
description: On Kubernetes, inject DDOT SDKs or upstream OpenTelemetry SDKs into annotated workloads with the OpenTelemetry Operator and an Instrumentation resource, with no changes to your applications or images.
further_reading:
    - link: 'https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/'
      text: 'OpenTelemetry Operator automatic instrumentation'
      tag: 'External Site'
    - link: '/opentelemetry/instrument/manually_managed_sdks/'
      text: 'Manually Managed SDKs'
      tag: 'Documentation'
    - link: '/opentelemetry/instrument/configuration/'
      text: 'OpenTelemetry environment variable support'
      tag: 'Documentation'
---

## Overview

On Kubernetes, the [OpenTelemetry Operator][1] injects an OpenTelemetry SDK into the pods of annotated workloads when they start. An `Instrumentation` custom resource gives the OpenTelemetry SDK image for each language and the configuration, as environment variables. You don't change your applications or their images, and you configure every workload in one place.

- **DDOT SDKs** (Preview, recommended): set the DDOT SDK images in the `Instrumentation` resource, with the environment variables that activate DDOT SDKs. They add Datadog-specific capabilities such as Live Debugger, Dynamic Instrumentation, SQL query-level Database Monitoring, Data Streams Monitoring, and Continuous Profiler.
- **Upstream OpenTelemetry SDKs**: the OpenTelemetry Operator uses the images of the OpenTelemetry project by default.

For each workload, the OpenTelemetry Operator injects either:

- **The OpenTelemetry SDK and its configuration**, for Java, .NET, Node.js, and Python applications, with the `instrumentation.opentelemetry.io/inject-<language>` annotation.
- **Only the OpenTelemetry SDK configuration**, for workloads that already include their OpenTelemetry SDK: applications with a [manually managed OpenTelemetry SDK][15], including all Go applications, which are built with their OpenTelemetry SDK (see the [Go page][2]). Use the `instrumentation.opentelemetry.io/inject-sdk` annotation. These workloads get the same configuration from the `Instrumentation` resource as the injected ones, so you manage the configuration of every workload in one place.

{{< tabs >}}
{{% tab "DDOT (recommended)" %}}

{{< img src="/opentelemetry/architecture/otel-architecture-ddot-and-datadog-agent.svg" alt="The OpenTelemetry Operator injects the DDOT SDK, Datadog's version of the OpenTelemetry SDKs, or only its configuration, into your applications. The DDOT SDK sends traces, metrics, and logs over OTLP to the DDOT Collector, which sends them to Datadog, and optionally to other OTLP backends. A Datadog Agent for the add-ons, which collects no core OpenTelemetry telemetry, proxies Remote Configuration for the DDOT SDKs and sends the add-on data to Datadog." style="width:100%;" >}}

{{% /tab %}}
{{% tab "Upstream OpenTelemetry" %}}

{{< img src="/opentelemetry/architecture/otel-architecture-upstream.svg" alt="The OpenTelemetry Operator injects the upstream OpenTelemetry SDK, or only its configuration, into your applications. The upstream OpenTelemetry SDK sends traces, metrics, and logs over OTLP to the upstream OpenTelemetry Collector, which sends them to Datadog, and optionally to other OTLP backends." style="width:100%;" >}}

{{% /tab %}}
{{< /tabs >}}

The OpenTelemetry Operator only sets up the workloads: the OpenTelemetry SDKs send their telemetry to the OpenTelemetry Collector, and DDOT SDKs connect to the Datadog Agent for the add-ons, independently of the OpenTelemetry Operator. See [OpenTelemetry Architecture][18].

## Prerequisites

- A Kubernetes cluster with the [OpenTelemetry Operator][3] installed.
- An OpenTelemetry Collector that the pods can reach. Datadog recommends:
  - running it as a DaemonSet, so that each node's OpenTelemetry Collector enriches the telemetry of its pods with their Kubernetes and host metadata, such as the pod, the workload, and the host name;
  - the [DDOT Collector][4], which is in Public Preview. The [upstream OpenTelemetry Collector][5] also works.
- For the Datadog-specific capabilities of DDOT SDKs, recommended: a Datadog Agent deployed alongside the OpenTelemetry setup, only for the DDOT SDK add-ons. It collects no core OpenTelemetry telemetry. See the [DDOT SDK capabilities that need it][9].

Use your existing OpenTelemetry Operator and OpenTelemetry Collector, [install the OpenTelemetry Operator][3], or use the OpenTelemetry Kube Stack installer below.

## Install with the OpenTelemetry Kube Stack installer (recommended)

<span id="install-the-components"></span>

Datadog recommends its OpenTelemetry Kube Stack installer, built on the [OpenTelemetry Kube Stack Helm chart][16]. It supports DDOT and upstream components, and installs the OpenTelemetry Operator with an `Instrumentation` resource, a `daemon` OpenTelemetry Collector (a DaemonSet that receives the telemetry of the pods and enriches it with their Kubernetes and host metadata), and a `cluster` OpenTelemetry Collector for the cluster-level telemetry. It also installs cert-manager, if it isn't installed yet. The installer has two flows, set with `DD_INSTALL_FLOW`:

- **`ddot`** (recommended): DDOT SDKs and DDOT Collectors, with the Datadog exporter. This flow also installs the Datadog Operator, with a Datadog Agent deployed alongside the OpenTelemetry setup, only for the DDOT SDK add-ons.
- **`upstream`**: upstream OpenTelemetry SDKs and upstream OpenTelemetry Collectors, with the OTLP HTTP exporter.

In Datadog, the OpenTelemetry onboarding page guides you through these steps and generates the commands for your cluster: **TODO: link to the OpenTelemetry onboarding page**.

To run the installer yourself, set the flow, your Datadog API key, your Datadog site, and your Kubernetes platform, then run the script:

{{< tabs >}}
{{% tab "DDOT SDKs" %}}

```shell
# Download the OpenTelemetry Kube Stack installer
curl -fsSL -o install https://raw.githubusercontent.com/DataDog/opentelemetry-examples/v0.1.0/guides/kubernetes/configuration/opentelemetry-kube-stack/install
chmod +x install

# Install the OpenTelemetry Operator, the DDOT Collectors, the DDOT SDKs, and the Datadog Agent for the Datadog-specific capabilities
export DD_INSTALL_FLOW=ddot
export DD_API_KEY=<DATADOG_API_KEY>
# Your Datadog site, for example datadoghq.com, us3.datadoghq.com, datadoghq.eu, ap1.datadoghq.com, or ddog-gov.com
export DD_SITE=<DATADOG_SITE>
# eks, gcp, aks, or other; with other, also set K8S_CLUSTER_NAME
export K8S_CLUSTER_TYPE=eks
./install
```

{{% /tab %}}
{{% tab "Upstream OpenTelemetry SDKs" %}}

```shell
# Download the OpenTelemetry Kube Stack installer
curl -fsSL -o install https://raw.githubusercontent.com/DataDog/opentelemetry-examples/v0.1.0/guides/kubernetes/configuration/opentelemetry-kube-stack/install
chmod +x install

# Install the OpenTelemetry Operator, the upstream OpenTelemetry Collectors, and the upstream OpenTelemetry SDKs
export DD_INSTALL_FLOW=upstream
export DD_API_KEY=<DATADOG_API_KEY>
# Your Datadog site, for example datadoghq.com, us3.datadoghq.com, datadoghq.eu, ap1.datadoghq.com, or ddog-gov.com
export DD_SITE=<DATADOG_SITE>
# eks, gcp, aks, or other; with other, also set K8S_CLUSTER_NAME
export K8S_CLUSTER_TYPE=eks
./install
```

{{% /tab %}}
{{< /tabs >}}

Then [annotate your workloads](#annotate-your-workloads). For the options, the verification steps, and the uninstallation, see the [installer's README][6].

## Adapt an existing setup

Keep the OpenTelemetry SDKs and OpenTelemetry Collectors already in use unless you want to change them. Review [Migrate an existing setup][19] before changing instrumentation or exporters.

### Adapt to DDOT with a coding agent

To adopt DDOT SDKs, you can use a coding agent to adapt an existing configuration. The [adapt-existing-configuration guide][7] gives coding agents the rules for the OpenTelemetry Collectors, the `Instrumentation` resource, and the DDOT SDK configuration. Run your coding agent from the repository that owns the applications and their deployment configuration, and give it this prompt:

```text
Adapt this repository's applications and telemetry configuration to DDOT, following
https://raw.githubusercontent.com/DataDog/opentelemetry-examples/main/guides/kubernetes/configuration/opentelemetry-kube-stack/ddot/ADAPT-EXISTING-CONFIG.md
Inspect existing instrumentation first. Prefer OpenTelemetry APIs and standard configuration.
Preserve intentional disables and exporters, and report conflicts before changing them.
Verify each enabled signal through the OpenTelemetry Collector and in Datadog.
Report blocked or untested checks explicitly.
```

## Create the Instrumentation resource

To set up the OpenTelemetry Operator yourself, create the `Instrumentation` resource in the namespace of your workloads. Choose the tab of your OpenTelemetry SDK. Replace `<OTEL_COLLECTOR_HOST>` and the deployment environment with your values. With DDOT SDKs, also replace `<DATADOG_AGENT_HOST>` for the add-ons that need the Datadog Agent.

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

Keep the four variables that activate DDOT SDKs. `DD_LOGS_OTEL_ENABLED` depends on the language, for the reasons on each [language page][1]: `true` in the shared `env` list for Java, and for Go workloads annotated with `inject-sdk`, and `false` in the `dotnet`, `nodejs`, and `python` sections, whose `env` takes precedence. The logs of .NET, Node.js, and Python are collected from the standard output, with the trace and span IDs that `DD_LOGS_INJECTION=true` adds.

For .NET applications on musl-based images such as Alpine, `CORECLR_PROFILER_PATH` points to the `linux-musl` directory instead.

The Datadog Agent is only used for the Datadog-specific capabilities: it proxies Remote Configuration and transports the data of these capabilities, such as Continuous Profiler profiles. It collects no core OpenTelemetry telemetry: traces, metrics, and logs keep flowing over OTLP to the OpenTelemetry Collector. Without it, those capabilities are off, and your traces, metrics, and logs are unchanged.

[1]: /opentelemetry/instrument/manually_managed_sdks/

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

## Annotate your workloads

Add the injection annotation for the application's language and the service's resource attributes to the pod template of each workload, and exclude the workload from the Datadog Admission Controller's injection. The annotations are the same with both kinds of OpenTelemetry SDKs:

```yaml
spec:
  template:
    metadata:
      annotations:
        # Inject the OpenTelemetry SDK: inject-java, inject-dotnet, inject-nodejs, or inject-python
        instrumentation.opentelemetry.io/inject-java: "true"
        # Service name and log source, as OpenTelemetry resource attributes.
        # The service version comes from the container image tag.
        resource.opentelemetry.io/service.name: my-service
        resource.opentelemetry.io/datadog.log.source: java
      labels:
        # Prevent double instrumentation: the Datadog Admission Controller (Datadog Operator, Single Step
        # Instrumentation) doesn't inject a Datadog SDK into this pod. It must be a label, with the value in quotes.
        admission.datadoghq.com/enabled: "false"
```

Datadog recommends deriving the service's resource attributes from the OpenTelemetry [Kubernetes resource attributes conventions][17]. The OpenTelemetry Operator follows them when it injects the OpenTelemetry SDK:

- **`service.name`**: set it with the `resource.opentelemetry.io/service.name` annotation. Without it, it's derived from the `app.kubernetes.io/instance` or `app.kubernetes.io/name` label, or else from the workload name, such as the Deployment name.
- **`service.version`**: don't set it: it's derived from the container image tag, so each new image is a new version, with no annotation to update.
- **`service.namespace`** and **`service.instance.id`**: let them come from the Kubernetes namespace, and from the namespace, pod, and container names.

The OpenTelemetry Operator injects the OpenTelemetry SDK when the pods restart, for example after `kubectl rollout restart deployment/my-app -n my-namespace`. The `datadog.log.source` resource attribute activates the Datadog [log integration pipeline][8] that parses the logs: `java`, `csharp`, `nodejs`, or `python`.

For workloads that already include their OpenTelemetry SDK, such as Go applications or applications with a manually managed OpenTelemetry SDK, use `instrumentation.opentelemetry.io/inject-sdk: "true"` instead of `inject-<language>`. The OpenTelemetry Operator then injects only the configuration of the `Instrumentation` resource, as environment variables, and doesn't add an OpenTelemetry SDK:

```yaml
spec:
  template:
    metadata:
      annotations:
        # Inject only the OpenTelemetry SDK configuration: the application already includes its OpenTelemetry SDK
        instrumentation.opentelemetry.io/inject-sdk: "true"
        resource.opentelemetry.io/service.name: my-service
        resource.opentelemetry.io/datadog.log.source: go
      labels:
        # Prevent double instrumentation by the Datadog Admission Controller
        admission.datadoghq.com/enabled: "false"
```

With `inject-sdk`, only the shared `env` list applies, not the language sections. In the DDOT example, Go workloads get `DD_LOGS_OTEL_ENABLED=true`. For a .NET, Node.js, or Python application with a manually managed DDOT SDK, set `DD_LOGS_OTEL_ENABLED=false` in the container's `env`, which takes precedence.

## Enable Datadog-specific capabilities

DDOT SDKs add Datadog-specific capabilities on top of the OpenTelemetry SDK capabilities, for example Continuous Profiler, SQL query-level Database Monitoring, Data Streams Monitoring, Live Debugger, and Dynamic Instrumentation. Turn them on for every workload in the `env` list of the `Instrumentation` resource, or for one workload in the `env` of its containers, which takes precedence:

```yaml
    # Continuous Profiler
    - name: DD_PROFILING_ENABLED
      value: "true"
    # SQL query-level Database Monitoring: service passes the service name to the database,
    # full also passes the trace context, disabled turns propagation off
    - name: DD_DBM_PROPAGATION_MODE
      value: service
    # Data Streams Monitoring
    - name: DD_DATA_STREAMS_ENABLED
      value: "true"
```

See [Feature Compatibility][9] for the capabilities, the minimum versions, and their requirements.

## Verify

1. Check that the pods have the OpenTelemetry SDK's init container and environment variables, for example with `kubectl describe pod <POD_NAME> -n my-namespace`.
2. Check the effective configuration of the OpenTelemetry SDK. With DDOT SDKs, use the [startup logs][10].
3. Generate traffic, then find the service's traces in the [Trace Explorer][11], its metrics in the [Metrics Explorer][12], and its logs in the [Log Explorer][13].

For missing telemetry and other problems, see [Troubleshoot application instrumentation][14].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[2]: /opentelemetry/instrument/manually_managed_sdks/go/
[3]: https://opentelemetry.io/docs/platforms/kubernetes/operator/
[4]: /opentelemetry/setup/ddot_collector/
[5]: /opentelemetry/setup/collector_exporter/
[6]: https://github.com/DataDog/opentelemetry-examples/tree/main/guides/kubernetes/configuration/opentelemetry-kube-stack#readme
[7]: https://github.com/DataDog/opentelemetry-examples/blob/main/guides/kubernetes/configuration/opentelemetry-kube-stack/ddot/ADAPT-EXISTING-CONFIG.md
[8]: /opentelemetry/config/log_collection/#activate-log-integration-pipelines
[9]: /opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[10]: /tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[11]: /tracing/trace_explorer/
[12]: /metrics/explorer/
[13]: /logs/explorer/
[14]: /opentelemetry/instrument/troubleshooting/
[15]: /opentelemetry/instrument/manually_managed_sdks/
[16]: https://github.com/open-telemetry/opentelemetry-helm-charts/tree/main/charts/opentelemetry-kube-stack
[17]: https://opentelemetry.io/docs/specs/semconv/non-normative/k8s-attributes/
[18]: /opentelemetry/architecture/
[19]: /opentelemetry/instrument/migrate/
