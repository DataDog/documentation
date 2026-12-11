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

On Kubernetes, the [OpenTelemetry Operator][1] instruments your applications with no changes to their code or images. You annotate your workloads, and the OpenTelemetry Operator injects the OpenTelemetry SDK when their pods start, with the configuration you manage in one place: the `Instrumentation` resource.

The `Instrumentation` resource also sets which OpenTelemetry SDK the OpenTelemetry Operator injects: a DDOT SDK or an upstream OpenTelemetry SDK. Both follow the OpenTelemetry Semantic Conventions, send their telemetry over OTLP, and use the standard OpenTelemetry configuration:

- **DDOT SDKs** (Preview, recommended): set the DDOT SDK images and the environment variables that activate DDOT SDKs. They add Datadog-specific capabilities such as Live Debugger, Dynamic Instrumentation, SQL query-level Database Monitoring, Data Streams Monitoring, and Continuous Profiler.
- **Upstream OpenTelemetry SDKs**: keep the default images, from the OpenTelemetry project.

For each workload, the OpenTelemetry Operator injects either:

- **The OpenTelemetry SDK and its configuration**, for Java, .NET, Node.js, and Python applications, with the `instrumentation.opentelemetry.io/inject-<language>` annotation.
- **Only the OpenTelemetry SDK configuration**, for workloads that already include their OpenTelemetry SDK: applications with a [manually managed OpenTelemetry SDK][15], including all Go applications, which are built with their OpenTelemetry SDK (see the [Go page][2]). Use the `instrumentation.opentelemetry.io/inject-sdk` annotation. These workloads get the same configuration from the `Instrumentation` resource as the injected ones, so you manage the configuration of every workload in one place.

{{< tabs >}}
{{% tab "DDOT (recommended)" %}}

{{< img src="/opentelemetry/architecture/otel-architecture-ddot-and-datadog-agent.svg" alt="The OpenTelemetry Operator injects the DDOT SDK, Datadog's version of the OpenTelemetry SDKs, or only its configuration, into your applications. The DDOT SDK sends traces, metrics, and logs over OTLP to the DDOT Collector, which sends them to Datadog, and optionally to other OTLP backends. A Datadog Agent for the add-ons, which collects no core OpenTelemetry telemetry, proxies Remote Configuration for the DDOT SDKs and sends the add-on data to Datadog." style="width:100%;" >}}

The OpenTelemetry Operator only sets up the workloads. Independently of it, the DDOT SDKs send their traces, metrics, and logs over OTLP to the OpenTelemetry Collector, and connect to a Datadog Agent deployed alongside the OpenTelemetry setup, only for the DDOT SDK add-ons. That Datadog Agent proxies Remote Configuration and transports the add-ons' data, such as Live Debugger snapshots and Continuous Profiler profiles, and collects no core OpenTelemetry telemetry.

{{% /tab %}}
{{% tab "Upstream OpenTelemetry" %}}

{{< img src="/opentelemetry/architecture/otel-architecture-upstream.svg" alt="The OpenTelemetry Operator injects the upstream OpenTelemetry SDK, or only its configuration, into your applications. The upstream OpenTelemetry SDK sends traces, metrics, and logs over OTLP to the upstream OpenTelemetry Collector, which sends them to Datadog, and optionally to other OTLP backends." style="width:100%;" >}}

The OpenTelemetry Operator only sets up the workloads. Independently of it, the upstream OpenTelemetry SDKs send their traces, metrics, and logs over OTLP to the OpenTelemetry Collector.

{{% /tab %}}
{{< /tabs >}}

See [OpenTelemetry Architecture][18].

Datadog recommends setting up automatic injection with your coding agent and the `dd-apm` skill. See [Install or adapt with your coding agent](#install-or-adapt-with-your-coding-agent-recommended).

## Prerequisites

- A Kubernetes cluster, and `kubectl` access to it with permissions to install cluster-wide components.
- [Helm][20].
- A [Datadog API key][21].
- Your [Datadog site][23]: {{< region-param key="dd_site" code="true" >}}.

The coding agent or the OpenTelemetry Kube Stack installer installs the other components: the OpenTelemetry Operator, the OpenTelemetry Collectors, and, with DDOT SDKs, a Datadog Agent for the DDOT SDK add-ons. If some of them are already installed in your cluster, Datadog recommends that the coding agent adapts them: see [Install or adapt with your coding agent](#install-or-adapt-with-your-coding-agent-recommended). To adapt them yourself, see [Set up the OpenTelemetry Operator yourself](#set-up-the-opentelemetry-operator-yourself).

## Install or adapt with your coding agent (recommended)

<span id="install-or-adapt-with-a-coding-agent"></span>
<span id="adapt-an-existing-setup"></span>
<span id="adapt-to-ddot-with-a-coding-agent"></span>

A coding agent can set up OpenTelemetry on your cluster, or adapt an existing setup: applications with no instrumentation, with OpenTelemetry SDKs, with Datadog SDKs, or a mix. It keeps the OpenTelemetry instrumentation already in place. See also [Migrate an existing setup][19].

Datadog recommends this path, with the `dd-apm` skill, for new setups and migrations. On a cluster with no OpenTelemetry setup, it runs the [OpenTelemetry Kube Stack installer](#install-with-the-opentelemetry-kube-stack-installer), which installs the OpenTelemetry SDKs, through the OpenTelemetry Operator, and the OpenTelemetry Collectors. Otherwise, it adapts the existing setup: the OpenTelemetry Collectors, the `Instrumentation` resource, and the OpenTelemetry SDK configuration. Then it verifies the setup and troubleshoots failures. It works with coding agents such as Claude Code, Codex, or Cursor.

<div class="alert alert-info">The <code>dd-apm</code> skill sets up DDOT components only, such as DDOT SDKs and the DDOT Collector. It doesn't set up upstream OpenTelemetry SDKs or the upstream OpenTelemetry Collector yet. For an upstream setup, use the <a href="#install-with-the-opentelemetry-kube-stack-installer">OpenTelemetry Kube Stack installer</a> with the upstream components.</div>

{{< skill-callout
    title="Set up OpenTelemetry with your coding agent (recommended)"
    text="Install the `dd-apm` skill in your AI coding agent for guided OpenTelemetry setup, for new setups and migrations."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

Then point `kubectl` at the target cluster, a non-production one first, start your coding agent from the root of the repository that owns the applications and their deployment configuration, and give it this prompt. The same prompt installs a new setup or migrates an existing one: the skill inspects the repository and the cluster first, and asks you to approve each change.

{{< skill-callout
    title="Prompt your coding agent"
    text="Copy this prompt into your AI coding agent after you install the `dd-apm` skill."
    action_name="copy_dd_apm_otel_setup_prompt"
    lang="text" >}}
Set up Datadog APM with OpenTelemetry on my Kubernetes cluster for the applications in this repository
{{< /skill-callout >}}

## Install with the OpenTelemetry Kube Stack installer

<span id="install-with-the-opentelemetry-kube-stack-installer-recommended"></span>
<span id="install-the-components"></span>

To install the components yourself, use Datadog's OpenTelemetry Kube Stack installer, built on the [OpenTelemetry Kube Stack Helm chart][16]. It supports DDOT and upstream components, and sets up two things in one installation:

- **Automatic instrumentation of your workloads**: the OpenTelemetry Operator with an `Instrumentation` resource, and a `daemon` OpenTelemetry Collector, a DaemonSet that receives the telemetry of the pods and enriches it with their Kubernetes and host metadata.
- **OpenTelemetry-based Kubernetes monitoring**: the `daemon` OpenTelemetry Collector also collects the host and kubelet metrics and the container logs of each node, and a `cluster` OpenTelemetry Collector collects the cluster-level metrics and the Kubernetes events.

It also installs cert-manager, if it isn't installed yet.

To set it up from the Datadog UI, [install OpenTelemetry on Kubernetes][24]: Datadog generates the commands for your cluster.

To run the installer yourself, set your Datadog API key, your Datadog site, and your Kubernetes platform, then run the script:

{{< tabs >}}
{{% tab "DDOT SDKs" %}}

The `ddot` flow installs the OpenTelemetry Operator, DDOT SDKs, DDOT Collectors, and, with the Datadog Operator, a Datadog Agent deployed alongside the OpenTelemetry setup, only for the DDOT SDK add-ons.

The Datadog Agent is optional, and recommended to use the DDOT SDK add-ons. To install without it, also set `DD_AGENT_ENABLED=false`: the DDOT SDKs still send their traces, metrics, and logs to the OpenTelemetry Collector.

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

The `upstream` flow installs the OpenTelemetry Operator, upstream OpenTelemetry SDKs, and upstream OpenTelemetry Collectors.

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

## Set up the OpenTelemetry Operator yourself

<span id="create-the-instrumentation-resource"></span>

To use an OpenTelemetry Operator and OpenTelemetry Collectors already installed in your cluster, or to install them without the OpenTelemetry Kube Stack installer, see [Set up the OpenTelemetry Operator yourself][22]. It covers the OpenTelemetry Collector DaemonSet, the Datadog Agent for the DDOT SDK add-ons, and the `Instrumentation` resource. Then [annotate your workloads](#annotate-your-workloads).

## Annotate your workloads

Add the injection annotation for the application's language and the service's resource attributes to the pod template of each workload, and exclude the workload from the Datadog Admission Controller's injection. The annotations are the same with both kinds of OpenTelemetry SDKs:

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

The annotation's value is the `Instrumentation` resource that the OpenTelemetry Operator applies, as `<namespace>/<name>`. The OpenTelemetry Kube Stack installer creates `opentelemetry-kube-stack` in the `opentelemetry-operator-system` namespace. With an `Instrumentation` resource that you create, use its namespace and name, or `"true"` when it's the only `Instrumentation` resource in the namespace of the workload.

Datadog recommends deriving the service's resource attributes from the OpenTelemetry [Kubernetes resource attributes conventions][17]. The OpenTelemetry Operator follows them when it injects the OpenTelemetry SDK:

- **`service.name`**: set it with the `resource.opentelemetry.io/service.name` annotation. Without it, it's derived from the `app.kubernetes.io/instance` or `app.kubernetes.io/name` label, or else from the workload name, such as the Deployment name.
- **`service.version`**: use the container image tag, with a new tag for each version of the application. Following the conventions, the OpenTelemetry Operator, and the `k8s_attributes` processor of the OpenTelemetry Collector, derive `service.version` from it, so each new image is a new version, with no annotation to update.
- **`service.namespace`** and **`service.instance.id`**: let them come from the Kubernetes namespace, and from the namespace, pod, and container names.

The OpenTelemetry Operator injects the OpenTelemetry SDK when the pods restart, for example after `kubectl rollout restart deployment/my-app -n my-namespace`. The `datadog.log.source` resource attribute activates the Datadog [log integration pipeline][8] that parses the logs: `java`, `csharp`, `nodejs`, or `python`.

For workloads that already include their OpenTelemetry SDK, such as Go applications or applications with a manually managed OpenTelemetry SDK, use the `instrumentation.opentelemetry.io/inject-sdk` annotation instead of `inject-<language>`, with the same value. The OpenTelemetry Operator then injects only the configuration of the `Instrumentation` resource, as environment variables, and doesn't add an OpenTelemetry SDK:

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
[18]: /opentelemetry/architecture/
[19]: /opentelemetry/instrument/migrate/
[20]: https://helm.sh/docs/intro/install/
[21]: https://app.datadoghq.com/organization-settings/api-keys
[22]: /opentelemetry/instrument/automatic_injection/manual_setup/
[23]: /getting_started/site/
[24]: https://app.datadoghq.com/fleet/install-agent/latest?platform=kubernetes&telemetry_source=collector
