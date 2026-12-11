---
title: Instrument Your Applications
description: Instrument applications with OpenTelemetry. Inject an SDK with the OpenTelemetry Operator on Kubernetes, or install and manage it yourself, with DDOT SDKs or upstream OpenTelemetry SDKs.
further_reading:
    - link: 'https://opentelemetry.io/docs/concepts/instrumentation/'
      text: 'OpenTelemetry instrumentation'
      tag: 'External Site'
    - link: '/opentelemetry/compatibility/'
      text: 'OpenTelemetry feature compatibility'
      tag: 'Documentation'
    - link: '/tracing/trace_collection/'
      text: 'Application instrumentation with Datadog SDKs'
      tag: 'Documentation'
---

## Overview

<div class="alert alert-info"><strong>Already have OpenTelemetry or Datadog instrumentation?</strong> See <a href="/opentelemetry/instrument/migrate/">Migrate an existing setup</a> to migrate it to OpenTelemetry, or to adjust an existing OpenTelemetry setup for Datadog.</div>

Instrumenting an application with OpenTelemetry for Datadog involves:

1. **OpenTelemetry SDK setup**: adding an OpenTelemetry SDK to the application process. As soon as the OpenTelemetry SDK loads, its zero-code instrumentation creates spans, metrics, and logs for the supported frameworks and libraries.
2. **OpenTelemetry Collector setup** (recommended): running an OpenTelemetry Collector that receives the telemetry of your applications over OTLP, enriches and processes it, and sends it to Datadog. Datadog recommends it on Kubernetes, hosts, and VMs. Where you can't run a Collector, such as in serverless functions and managed platforms, your applications can send OTLP directly to Datadog.
3. **Custom instrumentation** (optional): adding your own spans, metrics, logs, and attributes for your business logic.

Datadog recommends the DDOT components, for their Datadog-specific capabilities: [DDOT SDKs][6], Datadog's version of the OpenTelemetry SDKs, in Preview, and the [DDOT Collector][1], in Public Preview. Upstream OpenTelemetry SDKs and the [upstream OpenTelemetry Collector][2] also work. See [OpenTelemetry Architecture][14] for how the components fit together. You can also send OpenTelemetry data through the Datadog Agent. See [Send OpenTelemetry Data to Datadog][3].

## Set up with your coding agent (recommended)

Datadog recommends setting up OpenTelemetry with your coding agent, such as Claude Code, Codex, or Cursor, and the `dd-apm` skill. It covers new setups and existing ones, with no instrumentation, OpenTelemetry SDKs, Datadog SDKs, or a mix:

- **On Kubernetes**, the skill installs the OpenTelemetry SDKs, through the OpenTelemetry Operator, and the OpenTelemetry Collectors, or adapts your existing setup and keeps the OpenTelemetry instrumentation already in place. Then it verifies each signal in Datadog and troubleshoots failures.
- **On hosts and VMs**, the skill adapts your applications and their build and deployment configuration. It doesn't install an OpenTelemetry Collector: set one up first. See [Send OpenTelemetry Data to Datadog][3].

<div class="alert alert-info">The <code>dd-apm</code> skill sets up DDOT components only, such as DDOT SDKs and the DDOT Collector. It doesn't set up upstream OpenTelemetry SDKs or the upstream OpenTelemetry Collector yet. For an upstream setup, choose a setup method and an OpenTelemetry SDK below.</div>

Install the skill in your coding agent:

{{< skill-callout
    title="Set up OpenTelemetry with your coding agent (recommended)"
    text="Install the `dd-apm` skill in your AI coding agent for guided OpenTelemetry setup, for new setups and migrations."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

On Kubernetes, point `kubectl` at the target cluster, a non-production one first, start your coding agent from the root of the repository that owns the applications and their deployment configuration, and give it this prompt. The same prompt installs a new setup or migrates an existing one: the skill inspects the repository and the cluster first, and asks you to approve each change.

{{< skill-callout
    title="Prompt your coding agent"
    text="Copy this prompt into your AI coding agent after you install the `dd-apm` skill."
    action_name="copy_dd_apm_otel_setup_prompt"
    lang="text" >}}
Set up Datadog APM with OpenTelemetry on my Kubernetes cluster for the applications in this repository
{{< /skill-callout >}}

Review the coding agent's changes before you deploy them. To migrate an existing setup, see also [Migrate an existing setup][12]. To set up OpenTelemetry yourself, choose a setup method and an OpenTelemetry SDK below.

## Choose a setup method

### Automatic injection with the OpenTelemetry Operator (recommended on Kubernetes)

On Kubernetes, the [OpenTelemetry Operator][4] injects the OpenTelemetry SDK into annotated workloads at startup, with the image and configuration of an `Instrumentation` resource. You don't change the application or its image. Datadog's [OpenTelemetry Kube Stack installer][5] installs the OpenTelemetry Operator, the OpenTelemetry Collectors, and the `Instrumentation` resource with one script, for DDOT or upstream components.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/automatic_injection/" >}}Inject OpenTelemetry SDKs with the OpenTelemetry Operator{{< /nextlink >}}
{{< /whatsnext >}}

### Manually managed OpenTelemetry SDKs

Install the OpenTelemetry SDK in the application build or deployment, and configure it with environment variables. Use this method when automatic injection with the OpenTelemetry Operator isn't an option, for example outside Kubernetes.

<div class="alert alert-info">On Kubernetes, Datadog recommends that the OpenTelemetry Operator injects the configuration of manually managed OpenTelemetry SDKs, including all Go applications: annotate the workloads with <code>instrumentation.opentelemetry.io/inject-sdk</code>. The OpenTelemetry Operator then injects only the configuration of the <code>Instrumentation</code> resource, without adding an OpenTelemetry SDK, so you manage the configuration of every workload in one place. See <a href="/opentelemetry/instrument/automatic_injection/#annotate-your-workloads">Annotate your workloads</a>.</div>

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/manually_managed_sdks/" >}}Use manually managed OpenTelemetry SDKs{{< /nextlink >}}
{{< /whatsnext >}}

### Comparison

| | Automatic injection with the OpenTelemetry Operator | Manually managed OpenTelemetry SDKs |
|---|---|---|
| **How it works** | The OpenTelemetry Operator injects the OpenTelemetry SDK into annotated pods at startup. | You add the OpenTelemetry SDK to the application build, image, or startup command. |
| **Code or image changes** | No | Yes, in the build or deployment |
| **Platforms** | Kubernetes | Kubernetes, other containers, hosts, and serverless |
| **Configuration** | Centralized in the `Instrumentation` resource, with per-workload annotations | Per application, with environment variables, or, on Kubernetes, injected from the `Instrumentation` resource by the OpenTelemetry Operator (recommended) |
| **When to use** | Start here on Kubernetes, to instrument many services the same way. | Use it when the OpenTelemetry Operator isn't an option, for example outside Kubernetes. |

## Choose an OpenTelemetry SDK

Both setup methods support DDOT SDKs and upstream OpenTelemetry SDKs, with the same steps and the same core configuration: service identity and OTLP export to the OpenTelemetry Collector. A DDOT SDK adds the variables that activate DDOT SDKs and, recommended, a Datadog Agent deployed alongside the OpenTelemetry setup, only for the DDOT SDK add-ons. The setup pages show each option in a separate tab. Datadog recommends DDOT SDKs; choose an OpenTelemetry SDK based on its language support and the capabilities you need.

| | DDOT SDKs (Preview, recommended) | Upstream OpenTelemetry SDKs |
|---|---|---|
| **What it is** | Datadog's version of the OpenTelemetry SDKs | The OpenTelemetry SDKs maintained by the OpenTelemetry project |
| **Telemetry** | Traces, metrics, and logs over OTLP, following the OpenTelemetry Semantic Conventions | Traces, metrics, and logs over OTLP, following the OpenTelemetry Semantic Conventions |
| **Datadog-specific capabilities** | Adds Live Debugger, Dynamic Instrumentation, Continuous Profiler, SQL query-level Database Monitoring, Data Streams Monitoring, Data Jobs Monitoring, App and API Protection, Code Security, Feature Flags, and remotely configured head sampling. Some of them need the Datadog Agent deployed alongside the OpenTelemetry setup, only for the DDOT SDK add-ons. See [Feature Compatibility][8]. | Traces, metrics, and logs in Datadog, without the Datadog-specific capabilities |
| **Support** | Supported by Datadog | Maintained by the OpenTelemetry community. Best-effort support by Datadog |
| **Languages** | Java, .NET, Node.js, Python, and Go | All OpenTelemetry languages |
| **When to use** | Start here for the Datadog-specific capabilities. | Keep an existing upstream setup, follow a policy that allows only upstream OpenTelemetry components, or cover languages DDOT SDKs don't support yet. |

Both use the OpenTelemetry APIs and the same core configuration. You can change the OpenTelemetry SDK package or image while keeping your OpenTelemetry API instrumentation and core configuration. To adapt existing instrumentation, including Datadog SDKs, see [Migrate an existing setup][12]. To run services with OpenTelemetry and Datadog-native instrumentation side by side, see [Mixed OpenTelemetry and Datadog-native instrumentation][13].

See [DDOT SDKs][6], [Upstream OpenTelemetry SDKs][7], and [Feature Compatibility][8].

## Add custom instrumentation

<span id="customize-spans"></span>

Zero-code instrumentation covers the supported frameworks and libraries. To add visibility into your own code, add your own spans, metrics, logs, and attributes:

| | Code-based instrumentation with the OpenTelemetry API | Dynamic Instrumentation (DDOT SDKs only) |
|---|---|---|
| **How it works** | Create spans, metrics, logs, and attributes with the OpenTelemetry API in your code. | Add spans, span attributes, metrics, and logs from the Datadog UI, applied at runtime. |
| **Code changes** | Yes | No |
| **Redeploy to change them** | Yes | No |
| **OpenTelemetry SDKs** | DDOT SDKs and upstream OpenTelemetry SDKs | DDOT SDKs with a Datadog Agent |

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/code_based_instrumentation/" >}}Add spans, metrics, and logs with the OpenTelemetry API{{< /nextlink >}}
    {{< nextlink href="/tracing/trace_collection/dynamic_instrumentation/" >}}Add spans, metrics, and logs with Dynamic Instrumentation (DDOT SDKs){{< /nextlink >}}
{{< /whatsnext >}}

## Troubleshooting

For missing telemetry, duplicated spans, injection problems, and other instrumentation problems, see [Troubleshoot application instrumentation][10]. For the problems of the OpenTelemetry Collector, hostnames, and tags, see [OpenTelemetry troubleshooting][11].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/setup/ddot_collector/
[2]: /opentelemetry/setup/collector_exporter/
[3]: /opentelemetry/setup/
[4]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[5]: https://github.com/DataDog/opentelemetry-examples/tree/main/guides/kubernetes/configuration/opentelemetry-kube-stack#readme
[6]: /opentelemetry/instrument/ddot_sdks/
[7]: /opentelemetry/instrument/upstream_otel_sdks/
[8]: /opentelemetry/compatibility/#feature-compatibility
[10]: /opentelemetry/instrument/troubleshooting/
[11]: /opentelemetry/troubleshooting/
[12]: /opentelemetry/instrument/migrate/
[13]: /opentelemetry/instrument/mixed_instrumentation/
[14]: /opentelemetry/architecture/
