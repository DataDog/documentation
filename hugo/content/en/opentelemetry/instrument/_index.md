---
title: Instrument Your Applications
description: Instrument applications with OpenTelemetry using DDOT SDKs or upstream OpenTelemetry SDKs. Inject the SDK with the OpenTelemetry Operator on Kubernetes, or install and manage it yourself.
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

To instrument an application with OpenTelemetry for Datadog:

1. **Add an OpenTelemetry SDK to the application process**: When the SDK loads, its zero-code instrumentation creates spans, metrics, and logs for the supported frameworks and libraries. Run one SDK per application process to avoid duplicate instrumentation.
2. **Run an OpenTelemetry Collector** (recommended): The OpenTelemetry Collector receives your applications' telemetry over OTLP, enriches and processes it, and sends it to Datadog. Datadog recommends it on Kubernetes, VMs, hosts, and bare metal. To get started or run a trial, and where you can't install an OpenTelemetry Collector, such as on some serverless and managed platforms, your applications can send OTLP directly to Datadog. See [Send OpenTelemetry Data Directly to Datadog][16].
3. **Add custom instrumentation** (optional): Add your own spans, metrics, logs, and attributes for your business logic.

Datadog recommends DDOT components for their Datadog-specific capabilities: [DDOT SDKs][6] and the [DDOT Collector][1], both in Preview. Upstream OpenTelemetry SDKs and the [upstream OpenTelemetry Collector][2] also work. You can also send OpenTelemetry data through the Datadog Agent. See [Send OpenTelemetry Data to Datadog][3].

If you already have OpenTelemetry or Datadog instrumentation, see [Migrate existing instrumentation][12] to move it to OpenTelemetry, or to adjust an existing OpenTelemetry setup for Datadog.

## Set up with your coding agent (recommended)

Use a coding agent, such as Claude Code, Codex, or Cursor, with the `dd-apm` skill to set up OpenTelemetry. It works for new and existing setups: no instrumentation, OpenTelemetry SDKs, Datadog SDKs, or a mix.

- **On Kubernetes**: The skill installs the OpenTelemetry SDKs, through the OpenTelemetry Operator, and the OpenTelemetry Collectors, or adapts your existing setup and keeps the OpenTelemetry instrumentation already in place. Then it verifies each signal in Datadog and troubleshoots failures.
- **On hosts and VMs**: The skill adapts your applications and their build and deployment configuration. It doesn't install an OpenTelemetry Collector, so set one up first. See [Send OpenTelemetry Data to Datadog][3].

<div class="alert alert-info">The <code>dd-apm</code> skill sets up only DDOT components, such as DDOT SDKs and the DDOT Collector. For an upstream setup, choose a setup method and an OpenTelemetry SDK below.</div>

{{< skill-callout
    title="Set up OpenTelemetry with a coding agent"
    text="Install the `dd-apm` skill in your AI coding agent for guided OpenTelemetry setup, for new setups and migrations."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

On Kubernetes, point `kubectl` at the target cluster. Start with a non-production cluster. Then start your coding agent from the root of the repository that owns the applications and their deployment configuration, and give it this prompt:

{{< skill-callout
    title="Prompt your coding agent"
    text="Copy this prompt into your AI coding agent after you install the `dd-apm` skill."
    action_name="copy_dd_apm_otel_setup_prompt"
    lang="text" >}}
Set up Datadog APM with OpenTelemetry on my Kubernetes cluster for the applications in this repository
{{< /skill-callout >}}

The same prompt works for a new setup and for a migration. The skill inspects the repository and the cluster first, and asks you to approve each change. Review the coding agent's changes before you deploy them.

To set up OpenTelemetry yourself, choose a setup method and an OpenTelemetry SDK.

## Choose a setup method

| | Automatic injection with the OpenTelemetry Operator | Manually managed OpenTelemetry SDKs |
|---|---|---|
| **How it works** | On Kubernetes, the [OpenTelemetry Operator][4] injects the OpenTelemetry SDK into annotated pods at startup. | You add the OpenTelemetry SDK to the application build, image, or startup command. |
| **Code or image changes** | No | Yes, in the build or deployment |
| **Platforms** | Kubernetes | Kubernetes, other containers, hosts, and serverless |
| **Configuration** | Centralized in the `Instrumentation` resource, with per-workload annotations | Per application, with environment variables |
| **Best for** | Instrumenting many Kubernetes services the same way. Datadog recommends it on Kubernetes. | Workloads where the OpenTelemetry Operator isn't an option, for example outside Kubernetes |

On Kubernetes, Datadog recommends that you also use the OpenTelemetry Operator to inject the configuration of manually managed SDKs, including all Go applications. See [Annotate your workloads][15].

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/automatic_injection/" >}}Inject OpenTelemetry SDKs with the OpenTelemetry Operator{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/instrument/manually_managed_sdks/" >}}Use manually managed OpenTelemetry SDKs{{< /nextlink >}}
{{< /whatsnext >}}

## Choose an OpenTelemetry SDK

Both setup methods support DDOT SDKs and upstream OpenTelemetry SDKs, with the same steps. Each setup page shows them in separate tabs. Datadog recommends DDOT SDKs.

| | DDOT SDKs (Preview, recommended) | Upstream OpenTelemetry SDKs |
|---|---|---|
| **What it is** | Datadog's version of the OpenTelemetry SDKs | The OpenTelemetry SDKs maintained by the OpenTelemetry project |
| **Telemetry** | Traces, metrics, and logs over OTLP, following the OpenTelemetry Semantic Conventions | Traces, metrics, and logs over OTLP, following the OpenTelemetry Semantic Conventions |
| **Datadog-specific capabilities** | Live Debugger, Dynamic Instrumentation, Continuous Profiler, SQL query-level Database Monitoring, Data Streams Monitoring, Data Jobs Monitoring, App and API Protection, Code Security, Feature Flags, and remotely configured head sampling. Some need the [Datadog Agent for the add-ons][14]. See [Feature Compatibility][8]. | None |
| **Support** | Maintained and supported by Datadog. Best-effort support during the Preview | Maintained by the OpenTelemetry community. Best-effort support by Datadog |
| **Languages** | Java, .NET, Node.js, Python, and Go | All OpenTelemetry languages |
| **Best for** | Using the Datadog-specific capabilities | Keeping an existing upstream setup, following a policy that allows only upstream OpenTelemetry components, or covering languages that DDOT SDKs don't support |

Both use the OpenTelemetry APIs and the same core configuration. You can change the SDK package or image and keep your code-based instrumentation. See [DDOT SDKs][6] and [Upstream OpenTelemetry SDKs][7]. To run OpenTelemetry and Datadog-native instrumentation side by side, see [Mixed OpenTelemetry and Datadog-native instrumentation][13].

## Add custom instrumentation

<span id="customize-spans"></span>

Zero-code instrumentation covers the supported frameworks and libraries. For visibility into your own code, add your own spans, metrics, logs, and attributes:

| | Code-based instrumentation with the OpenTelemetry API | Dynamic Instrumentation (DDOT SDKs only) |
|---|---|---|
| **How it works** | Create spans, metrics, logs, and attributes with the OpenTelemetry API in your code. | Add spans, span attributes, metrics, and logs from the Datadog UI. They apply at runtime. |
| **Code changes and redeploys** | Yes | No |
| **OpenTelemetry SDKs** | DDOT SDKs and upstream OpenTelemetry SDKs | DDOT SDKs with a Datadog Agent |

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/code_based_instrumentation/" >}}Add spans, metrics, and logs with the OpenTelemetry API{{< /nextlink >}}
    {{< nextlink href="/tracing/trace_collection/dynamic_instrumentation/" >}}Add spans, metrics, and logs with Dynamic Instrumentation (DDOT SDKs){{< /nextlink >}}
{{< /whatsnext >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/setup/ddot_collector/
[2]: /opentelemetry/setup/collector_exporter/
[3]: /opentelemetry/setup/
[4]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[6]: /opentelemetry/instrument/ddot_sdks/
[7]: /opentelemetry/instrument/upstream_otel_sdks/
[8]: /opentelemetry/compatibility/#feature-compatibility
[12]: /opentelemetry/instrument/migrate/
[13]: /opentelemetry/instrument/mixed_instrumentation/
[14]: /opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons
[15]: /opentelemetry/instrument/automatic_injection/#annotate-your-workloads
[16]: /opentelemetry/instrument/manually_managed_sdks/send_directly/
