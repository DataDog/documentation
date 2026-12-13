---
title: Automatic Injection with the OpenTelemetry Operator
description: Use the OpenTelemetry Operator and an Instrumentation resource to inject DDOT SDKs or upstream OpenTelemetry SDKs into annotated Kubernetes workloads, without changing your applications or images.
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

On Kubernetes, the [OpenTelemetry Operator][1] instruments your applications without changes to their code or images. You annotate your workloads, and the OpenTelemetry Operator injects the OpenTelemetry SDK when their pods start. You manage the configuration in one place: an `Instrumentation` custom resource, a Kubernetes resource type that the OpenTelemetry Operator defines.

The `Instrumentation` resource also sets which OpenTelemetry SDK the OpenTelemetry Operator injects: a DDOT SDK or an upstream OpenTelemetry SDK. Both follow the OpenTelemetry Semantic Conventions, send their telemetry over OTLP, and use the standard OpenTelemetry configuration:

- **DDOT SDKs** (Preview, recommended): Set the DDOT SDK images and the environment variables that activate DDOT SDKs. DDOT SDKs add Datadog-specific capabilities such as Live Debugger, Dynamic Instrumentation, SQL query-level Database Monitoring, Data Streams Monitoring, and Continuous Profiler.
- **Upstream OpenTelemetry SDKs**: Keep the default images from the OpenTelemetry project.

For each workload, the OpenTelemetry Operator injects one of the following:

- **The OpenTelemetry SDK and its configuration**: Use the `instrumentation.opentelemetry.io/inject-<language>` annotation for Java, .NET, Node.js, and Python applications.
- **Only the OpenTelemetry SDK configuration**: Use the `instrumentation.opentelemetry.io/inject-sdk` annotation for workloads that already include their OpenTelemetry SDK. This covers applications with a [manually managed OpenTelemetry SDK][15], and applications built with their OpenTelemetry SDK at compile time, such as Go applications (see the [Go page][2]). These workloads get only the common configuration of the `Instrumentation` resource, such as `spec.env` and `spec.exporter`.

{{< tabs >}}
{{% tab "DDOT" %}}

{{< img src="/opentelemetry/architecture/otel-architecture-ddot-and-datadog-agent.png" alt="The OpenTelemetry Operator injects the DDOT SDK, Datadog's version of the OpenTelemetry SDKs, or only its configuration, into your applications. The DDOT SDK sends traces, metrics, and logs over OTLP to the DDOT Collector, which sends them to Datadog, and optionally to other OTLP backends. A Datadog Agent for the add-ons, which collects no core OpenTelemetry telemetry, proxies Remote Configuration for the DDOT SDKs and sends the add-on data to Datadog." style="width:100%;" >}}

The OpenTelemetry Operator only sets up the workloads. The DDOT SDKs send their traces, metrics, and logs over OTLP to the OpenTelemetry Collector. To use the add-ons, Datadog recommends that they also connect to a [Datadog Agent for the add-ons](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons), which proxies Remote Configuration and transports the add-ons' data.

{{% /tab %}}
{{% tab "Upstream OpenTelemetry" %}}

{{< img src="/opentelemetry/architecture/otel-architecture-upstream.png" alt="The OpenTelemetry Operator injects the upstream OpenTelemetry SDK, or only its configuration, into your applications. The upstream OpenTelemetry SDK sends traces, metrics, and logs over OTLP to the upstream OpenTelemetry Collector, which sends them to Datadog, and optionally to other OTLP backends." style="width:100%;" >}}

The OpenTelemetry Operator only sets up the workloads. The upstream OpenTelemetry SDKs send their traces, metrics, and logs over OTLP to the OpenTelemetry Collector.

{{% /tab %}}
{{< /tabs >}}

## Prerequisites

- A Kubernetes cluster, and `kubectl` access to it with permissions to install cluster-wide components.
- [Helm][20].
- A [Datadog API key][21].
- Your [Datadog site][23]: {{< region-param key="dd_site" code="true" >}}.

## Install the components

Install the OpenTelemetry Operator and the OpenTelemetry Collectors, in one of three ways. With DDOT SDKs, Datadog also recommends a Datadog Agent for their add-ons. If some of these components are already installed in your cluster, Datadog recommends that the coding agent adapts them. To adapt them yourself, see [With your own OpenTelemetry Operator](#with-your-own-opentelemetry-operator).

### With a coding agent (recommended)

<span id="install-or-adapt-with-your-coding-agent-recommended"></span>
<span id="install-or-adapt-with-a-coding-agent"></span>
<span id="adapt-an-existing-setup"></span>
<span id="adapt-to-ddot-with-a-coding-agent"></span>

Use a coding agent, such as Claude Code, Codex, or Cursor, with the `dd-apm` skill, for a new setup or a migration.

<div class="alert alert-info">The <code>dd-apm</code> skill sets up only DDOT components, such as DDOT SDKs and the DDOT Collector. For an upstream setup, use the <a href="#install-with-the-opentelemetry-kube-stack-installer">OpenTelemetry Kube Stack installer</a> with the upstream components.</div>

{{< skill-callout
    title="Set up OpenTelemetry with a coding agent"
    text="Install the `dd-apm` skill in your AI coding agent for guided OpenTelemetry setup, for new setups and migrations."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

Point `kubectl` at the target cluster. Start with a non-production cluster. Then start your coding agent from the root of the repository that owns the applications and their deployment configuration, and give it this prompt:

{{< skill-callout
    title="Prompt your coding agent"
    text="Copy this prompt into your AI coding agent after you install the `dd-apm` skill."
    action_name="copy_dd_apm_otel_setup_prompt"
    lang="text" >}}
Set up Datadog APM with OpenTelemetry on my Kubernetes cluster for the applications in this repository
{{< /skill-callout >}}

The same prompt works for a new setup and for a migration. The skill inspects the repository and the cluster first, and asks you to approve each change.

Your applications can have no instrumentation, OpenTelemetry SDKs, Datadog SDKs, or a mix. The skill keeps the OpenTelemetry instrumentation already in place. See also [Migrate existing instrumentation][19].

- **On a cluster with no OpenTelemetry setup**: The skill runs the [OpenTelemetry Kube Stack installer](#install-with-the-opentelemetry-kube-stack-installer), which installs the OpenTelemetry SDKs, through the OpenTelemetry Operator, and the OpenTelemetry Collectors.
- **On a cluster with an existing setup**: The skill adapts the OpenTelemetry Collectors, the `Instrumentation` resource, and the OpenTelemetry SDK configuration.

Then the skill verifies the setup and troubleshoots failures.

### With the OpenTelemetry Kube Stack installer

<span id="install-with-the-opentelemetry-kube-stack-installer"></span>
<span id="install-with-the-opentelemetry-kube-stack-installer-recommended"></span>

To install the components yourself, use Datadog's OpenTelemetry Kube Stack installer, which is built on the [OpenTelemetry Kube Stack Helm chart][16]. The installer supports DDOT and upstream components. One installation sets up two things:

- **Automatic instrumentation of your workloads**: The installer deploys the OpenTelemetry Operator with an `Instrumentation` resource, and a `daemon` OpenTelemetry Collector. This DaemonSet receives the telemetry of the pods and enriches it with their Kubernetes and host metadata.
- **Kubernetes monitoring**: The OpenTelemetry Collectors also monitor your cluster. The `daemon` OpenTelemetry Collector collects the host and kubelet metrics and the container logs of each node. A `cluster` OpenTelemetry Collector collects the cluster-level metrics and the Kubernetes events.

The installer also installs cert-manager if your cluster doesn't have it. For DDOT, it also installs a Datadog Agent for the DDOT SDK add-ons by default. Datadog recommends this Datadog Agent for the add-ons, but it's optional. Without it (`DD_AGENT_ENABLED=false`), the DDOT SDKs still send their traces, metrics, and logs to the OpenTelemetry Collector. The upstream installation doesn't install a Datadog Agent.

To use the installer:

1. Install the components in one of these ways:
   - Follow steps 1 and 2 of the [Kubernetes quickstart][25].
   - [Install OpenTelemetry on Kubernetes][24] from the Datadog UI, which generates the commands for your cluster.
2. [Annotate your workloads](#annotate-your-workloads).

For the installer's options, verification steps, and uninstallation, see the [installer's README][6].

### With your own OpenTelemetry Operator

<span id="set-up-the-opentelemetry-operator-yourself"></span>

<span id="create-the-instrumentation-resource"></span>

To use an OpenTelemetry Operator and OpenTelemetry Collectors already installed in your cluster, or to install them without the OpenTelemetry Kube Stack installer:

1. Follow the steps in [Use your own OpenTelemetry Operator][22]. That page covers the OpenTelemetry Collector DaemonSet, the Datadog Agent for the DDOT SDK add-ons, and the `Instrumentation` resource.
2. [Annotate your workloads](#annotate-your-workloads).

## Annotate your workloads

Add the following to the pod template of each workload. They are the same for both kinds of OpenTelemetry SDKs:

- The injection annotation for the application's language.
- Annotations for the service's resource attributes.
- A label that excludes the workload from the Datadog Admission Controller's injection.

```yaml
spec:
  template:
    metadata:
      annotations:
        # Inject the OpenTelemetry SDK: inject-java, inject-dotnet, inject-nodejs, or inject-python.
        # The value is the <namespace>/<name> of the Instrumentation resource: here, the installer's one
        instrumentation.opentelemetry.io/inject-java: opentelemetry-operator-system/opentelemetry-kube-stack
        # Service name and log source, as OpenTelemetry resource attributes.
        # The service version comes from the container image tag.
        resource.opentelemetry.io/service.name: my-service
        resource.opentelemetry.io/datadog.log.source: java
      labels:
        # Prevent double instrumentation: the Datadog Admission Controller (Datadog Operator, Single Step
        # Instrumentation) doesn't inject a Datadog SDK into this pod. It must be a label, with the value in quotes.
        admission.datadoghq.com/enabled: "false"
```

The value of the injection annotation is the `Instrumentation` resource that the OpenTelemetry Operator applies, as `<namespace>/<name>`. The OpenTelemetry Kube Stack installer creates `opentelemetry-kube-stack` in the `opentelemetry-operator-system` namespace. If you create your own `Instrumentation` resource, use its namespace and name. You can also use `"true"` when it's the only `Instrumentation` resource in the namespace of the workload.

Set the `datadog.log.source` resource attribute to `java`, `csharp`, `nodejs`, or `python`. It activates the Datadog [log integration pipeline][8] that parses the logs.

Datadog recommends deriving the service's resource attributes from the OpenTelemetry [Kubernetes resource attributes conventions][17]. The OpenTelemetry Operator follows these conventions when it injects the SDK:

- **`service.name`**: Set it with the `resource.opentelemetry.io/service.name` annotation. Without the annotation, the value comes from the `app.kubernetes.io/instance` or `app.kubernetes.io/name` label, or else from the workload name, such as the Deployment name.
- **`service.version`**: Use the container image tag, with a new tag for each version of the application. The OpenTelemetry Operator and the OpenTelemetry Collector's `k8s_attributes` processor derive `service.version` from the tag. Each new image is a new version, with no annotation to update.
- **`service.namespace`** and **`service.instance.id`**: Let them come from the Kubernetes namespace, and from the namespace, pod, and container names.

The OpenTelemetry Operator injects the SDK when the pods restart, for example after `kubectl rollout restart deployment/my-app -n my-namespace`.

For workloads that already include their OpenTelemetry SDK, use the `instrumentation.opentelemetry.io/inject-sdk` annotation instead of `inject-<language>`, with the same value. These include Go applications and applications with a manually managed OpenTelemetry SDK. The OpenTelemetry Operator then injects only the configuration of the `Instrumentation` resource, as environment variables:

```yaml
spec:
  template:
    metadata:
      annotations:
        # Inject only the OpenTelemetry SDK configuration: the application already includes its OpenTelemetry SDK
        instrumentation.opentelemetry.io/inject-sdk: opentelemetry-operator-system/opentelemetry-kube-stack
        resource.opentelemetry.io/service.name: my-service
        resource.opentelemetry.io/datadog.log.source: go
      labels:
        # Prevent double instrumentation by the Datadog Admission Controller
        admission.datadoghq.com/enabled: "false"
```

With `inject-sdk`, only the shared `env` list applies, not the language sections. In the [DDOT `Instrumentation` example](/opentelemetry/instrument/automatic_injection/manual_setup/#create-the-instrumentation-resource), Go workloads get `DD_LOGS_OTEL_ENABLED=true`. For a .NET, Node.js, or Python application with a manually managed DDOT SDK, set `DD_LOGS_OTEL_ENABLED=false` in the container's `env`, which takes precedence.

## Enable Datadog-specific capabilities

Turn on the Datadog-specific capabilities of DDOT SDKs with environment variables. These include Continuous Profiler, SQL query-level Database Monitoring, Data Streams Monitoring, Live Debugger, and Dynamic Instrumentation. Set the variables in one of these places:

- **For every workload**: the `env` list of the `Instrumentation` resource.
- **For one workload**: the `env` of its containers, which takes precedence.

For example:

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

See [Feature Compatibility][9] for the capabilities, their minimum versions, and their requirements.

## Verify

1. Check that the pods have the OpenTelemetry SDK's init container and environment variables, for example with `kubectl describe pod <POD_NAME> -n my-namespace`.
2. Check the effective configuration of the SDK. With DDOT SDKs, use the [startup logs][10].
3. Generate traffic. Then find the service's traces in the [Trace Explorer][11], its metrics in the [Metrics Explorer][12], and its logs in the [Log Explorer][13].

For missing telemetry and other problems, see [Troubleshoot application instrumentation][14].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[2]: /opentelemetry/instrument/manually_managed_sdks/go/
[6]: https://github.com/DataDog/opentelemetry-examples/tree/main/guides/kubernetes/configuration/opentelemetry-kube-stack#readme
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
[19]: /opentelemetry/instrument/migrate/
[20]: https://helm.sh/docs/intro/install/
[21]: https://app.datadoghq.com/organization-settings/api-keys
[22]: /opentelemetry/instrument/automatic_injection/manual_setup/
[23]: /getting_started/site/
[25]: /opentelemetry/getting_started/kubernetes/
[24]: https://app.datadoghq.com/fleet/install-agent/latest?platform=kubernetes&telemetry_source=collector
