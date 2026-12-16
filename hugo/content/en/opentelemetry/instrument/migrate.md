---
title: Migrate Existing Instrumentation
description: Move existing instrumentation to DDOT SDKs or upstream OpenTelemetry SDKs, one workload at a time. Start from Datadog SDKs, upstream OpenTelemetry SDKs, or an existing OpenTelemetry Operator or OpenTelemetry Collector setup.
further_reading:
    - link: '/opentelemetry/instrument/troubleshooting/'
      text: 'Troubleshoot application instrumentation'
      tag: 'Documentation'
---

## Overview

Use this page to move existing instrumentation to OpenTelemetry. It covers these starting points:

- [Datadog SDKs](#from-datadog-sdks), manually managed or injected with Single Step Instrumentation
- [Upstream OpenTelemetry SDKs](#from-upstream-opentelemetry-sdks)
- An [existing OpenTelemetry Operator or OpenTelemetry Collector setup](#from-an-existing-opentelemetry-operator-or-opentelemetry-collector-setup)
- [DDOT SDKs, back to the upstream OpenTelemetry SDKs](#from-ddot-sdks-to-upstream-opentelemetry-sdks)

For a new setup, see [Instrument Your Applications][1].

<div class="alert alert-info"><strong>Datadog strongly recommends migrating with your coding agent</strong> and the <a href="#migrate-with-your-coding-agent-recommended"><code>dd-apm</code> skill</a>. A migration touches the SDKs, the OpenTelemetry Collectors, the OpenTelemetry Operator, the Datadog Agent, and the monitors and dashboards, and the right changes depend on your environment. The steps on this page summarize the main changes. The skill covers the options for each setup.</div>

## Migration principles

- **Inventory your setup first**: The right changes depend on your environment:
  - How the SDKs get into the applications: Single Step Instrumentation, the OpenTelemetry Operator, the container image, or the startup command
  - Whether OpenTelemetry Collectors, the OpenTelemetry Operator, or a Datadog Agent are already installed, how, and who owns them
  - The configuration to keep, such as pipelines and exporters, sampling, service names, log collection, and the Datadog-specific capabilities in use

  The `dd-apm` skill takes this inventory for you.
- **Migrate incrementally**: Move one workload at a time, or a few at once, in a non-production environment first. Migrated and unmigrated services stay connected in the same traces through W3C Trace Context (see [Mixed OpenTelemetry and Datadog-native instrumentation][13]). To roll back a workload, remove its OpenTelemetry configuration.
- **Run one SDK per workload**: A workload runs either a DDOT SDK or a Datadog SDK. A DDOT SDK uses OpenTelemetry semantics over OTLP. A Datadog SDK uses Datadog semantics over Datadog protocols. Never instrument a workload twice, for example with the Datadog Admission Controller and the OpenTelemetry Operator.
- **Keep the service identity**: Keep the service name, environment, and version that the workload already has in Datadog. Its APM service, monitors, and history then continue.
- **Check what changes before you switch**: List the monitors, SLOs, and dashboards of the workload. Update the ones that the migration affects (see [What changes](#what-changes)).

## Migrate with your coding agent (recommended)

<span id="migrate-to-ddot-with-your-coding-agent-recommended"></span>
<span id="migrate-to-ddot-with-a-coding-agent-recommended"></span>

The `dd-apm` skill works with coding agents such as Claude Code, Codex, or Cursor. It inspects your repositories, and your clusters if it has access. Then it adapts the OpenTelemetry SDK configuration, the OpenTelemetry Collectors, the OpenTelemetry Operator's `Instrumentation` resource, and the Datadog Agent to what it finds. On Kubernetes, it also verifies the setup and troubleshoots failures.

<div class="alert alert-info">The <code>dd-apm</code> skill sets up only DDOT components, such as DDOT SDKs and the DDOT Collector. To stay on upstream OpenTelemetry components, or to move from DDOT back to them, follow the steps in the sections below.</div>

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

The same prompt works for a new setup and for a migration. The skill inspects the repository and the cluster first, and asks you to approve each change. The coding agent reports the conflicts and the checks it couldn't run. Review its changes before you deploy them.

## From Datadog SDKs

A DDOT SDK is the same SDK binary as the Datadog SDK, with a different configuration. To move a workload, change its configuration:

1. **Keep the installed Datadog SDK**: Add the [DDOT SDK configuration][3] from its language page. This includes the core configuration, the variables that activate DDOT SDKs, and the recommended Datadog Agent for the Datadog-specific capabilities.
2. **Keep the service identity**: Keep the `service`, `env`, and `version` that the workload already has in Datadog. These come from `DD_SERVICE`, `DD_ENV`, and `DD_VERSION`, or from the `tags.datadoghq.com/*` labels. Otherwise, the migrated workload can appear as a new service in Datadog APM.
   - **On Kubernetes**: Datadog recommends the OpenTelemetry [Kubernetes resource attributes conventions][14]. Set the service's resource attributes with the `resource.opentelemetry.io/*` pod annotations, such as `resource.opentelemetry.io/service.name` and `resource.opentelemetry.io/deployment.environment.name`. The OpenTelemetry Operator reads them when it injects the OpenTelemetry SDK. The `k8s_attributes` processor of the OpenTelemetry Collector also reads them.

     For `service.version`, use the container image tag, with a new tag for each version. The OpenTelemetry Operator and the `k8s_attributes` processor derive `service.version` from the tag, so you have no annotation to update on each release.

     You might have set the version manually to a value that differs from the image tag, for example with `DD_VERSION` or the `tags.datadoghq.com/version` label. In that case, Datadog recommends keeping that version. Set it to the same value in three places:
     - The `tags.datadoghq.com/version` pod label
     - The `resource.opentelemetry.io/service.version` pod annotation
     - The `service.version` entry of `OTEL_RESOURCE_ATTRIBUTES`

     See [Annotate your workloads][15].
   - **Elsewhere**: Set `OTEL_SERVICE_NAME`. Set `deployment.environment.name` and `service.version` in `OTEL_RESOURCE_ATTRIBUTES`.
3. **If Single Step Instrumentation injects the Datadog SDK**: Move the workload to the [OpenTelemetry Operator][4], which injects the DDOT SDK. This applies to Java, .NET, Node.js, and Python workloads. Ruby and PHP workloads have no DDOT SDK, so keep them on Single Step Instrumentation. In the pod template:
   - Add the injection annotation and the `admission.datadoghq.com/enabled: "false"` label. The label stops the Datadog Admission Controller from injecting the Datadog SDK.
   - Keep the `tags.datadoghq.com/*` labels, with the same values as the `resource.opentelemetry.io/*` annotations. The Datadog Agent uses these labels to tag the telemetry it collects about the containers.

   ```yaml
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: my-service
     labels:
       # Datadog Unified Service Tagging: keep the current values
       tags.datadoghq.com/service: my-service
       tags.datadoghq.com/env: prod
       # Only if the version was set manually to a value that differs from the image tag
       tags.datadoghq.com/version: "1.2.3"
   spec:
     template:
       metadata:
         annotations:
           # <language>: java, dotnet, nodejs, or python
           instrumentation.opentelemetry.io/inject-<language>: <namespace>/<instrumentation-name>
           # OpenTelemetry service identity: the same values as the Datadog labels
           resource.opentelemetry.io/service.name: my-service
           resource.opentelemetry.io/deployment.environment.name: prod
           # Only if the version was set manually; otherwise service.version comes from the image tag
           resource.opentelemetry.io/service.version: "1.2.3"
         labels:
           tags.datadoghq.com/service: my-service
           tags.datadoghq.com/env: prod
           tags.datadoghq.com/version: "1.2.3" # only if the version was set manually
           # Stop the injection of the Datadog SDK by the Datadog Admission Controller
           admission.datadoghq.com/enabled: "false" # label values are strings: keep the quotes
       spec:
         containers:
           - name: my-service
             image: registry.example.com/my-service:1.2.3
             env:
               # The OpenTelemetry service identity, read from the pod annotations, so that each value is set once
               - name: OTEL_SERVICE_NAME
                 valueFrom:
                   fieldRef:
                     fieldPath: metadata.annotations['resource.opentelemetry.io/service.name']
               - name: OTEL_RESOURCE_ATTRIBUTES_DEPLOYMENT_ENVIRONMENT_NAME
                 valueFrom:
                   fieldRef:
                     fieldPath: metadata.annotations['resource.opentelemetry.io/deployment.environment.name']
               # Only if the version was set manually; otherwise remove it and its OTEL_RESOURCE_ATTRIBUTES entry
               - name: OTEL_RESOURCE_ATTRIBUTES_SERVICE_VERSION
                 valueFrom:
                   fieldRef:
                     fieldPath: metadata.annotations['resource.opentelemetry.io/service.version']
               - name: OTEL_RESOURCE_ATTRIBUTES
                 value: deployment.environment.name=$(OTEL_RESOURCE_ATTRIBUTES_DEPLOYMENT_ENVIRONMENT_NAME),service.version=$(OTEL_RESOURCE_ATTRIBUTES_SERVICE_VERSION)
   ```

   The OpenTelemetry Operator also sets the service identity from the `resource.opentelemetry.io/*` annotations when it injects the OpenTelemetry SDK. Setting `OTEL_SERVICE_NAME` and `OTEL_RESOURCE_ATTRIBUTES` in the container makes the identity explicit. It also keeps the identity when you configure the workload without the OpenTelemetry Operator.
4. **Point the workload at an OpenTelemetry Collector**: Datadog recommends the [DDOT Collector][5], which is in Public Preview, as a DaemonSet.
5. **Remove duplicate collection after verification**: Disable Datadog Agent collection features, such as log collection, only after you confirm that the OpenTelemetry Collectors collect the same telemetry. Keep the Datadog Agent's APM listener on port `8126` enabled for features such as Live Debugger and Continuous Profiler. You can disable Single Step Instrumentation when no services depend on it to install their SDK.

Custom instrumentation with the OpenTelemetry API keeps working. Spans that you create with the Datadog API, such as `@Trace` in Java, still go through the DDOT SDK.

## From upstream OpenTelemetry SDKs

<div class="alert alert-info">Upstream OpenTelemetry SDKs work with Datadog. You don't need to migrate to DDOT SDKs to send their traces, metrics, and logs to Datadog. Datadog recommends DDOT SDKs for their Datadog-specific capabilities, such as Live Debugger, Dynamic Instrumentation, and Continuous Profiler. See <a href="/opentelemetry/instrument/ddot_sdks/">DDOT SDKs</a> and <a href="/opentelemetry/compatibility/">Feature Compatibility</a>.</div>

The DDOT SDKs use the same OpenTelemetry API and standard configuration as the upstream OpenTelemetry SDKs. To move a workload:

1. **Replace the upstream OpenTelemetry SDK with the DDOT SDK**: Change the auto-instrumentation image of the `Instrumentation` resource, the SDK package, or, for Go, the build tool. See [Automatic injection with the OpenTelemetry Operator][4] and the [language pages][3].
2. **Keep your OpenTelemetry API instrumentation and the standard OpenTelemetry environment variables**: Add the variables that activate DDOT SDKs.
3. **Review the code that sets up the upstream OpenTelemetry SDK**: This includes tracer, meter, and logger providers, processors, and exporters that the application creates. The DDOT SDK sets them up itself.
4. **Check the upstream OpenTelemetry instrumentation libraries that the application registers**: When the DDOT SDK also instruments the same library, keep only one of them. See [OpenTelemetry instrumentation libraries][7].

## From an existing OpenTelemetry Operator or OpenTelemetry Collector setup

<span id="existing-opentelemetry-operator-and-opentelemetry-collector-setups"></span>

- **OpenTelemetry Operator**: Change the images of the `Instrumentation` resource to the DDOT SDK images. Add the variables that activate DDOT SDKs. See [Automatic injection with the OpenTelemetry Operator][4].
- **OpenTelemetry Collector**: Keep the existing pipelines and exporters, and add the export to Datadog. Pair each connector with its exporter: the Datadog connector with the Datadog exporter, or the span metrics connector with the OTLP HTTP exporter. Don't mix the pairs. With the Datadog exporter, the span metrics connector's metrics are billed as custom metrics. With the OTLP HTTP exporter, the Datadog connector produces no trace metrics.

## From DDOT SDKs to upstream OpenTelemetry SDKs

1. Change the DDOT SDK image or package back to the upstream OpenTelemetry SDK. For Go, change the build tool.
2. Remove the DDOT SDK variables.

The OpenTelemetry API instrumentation and the standard configuration stay the same. The Datadog-specific capabilities, such as Live Debugger and Dynamic Instrumentation, are no longer available. Code that uses Datadog-specific APIs may need changes.

## What changes

| | From Datadog SDKs to DDOT SDKs | From upstream OpenTelemetry SDKs to DDOT SDKs |
|---|---|---|
| **Datadog APM operation names and trace metrics** (`trace.<operation>.hits`) | Java keeps them, for example `servlet.request`. In Python, Node.js, .NET, and Go, some spans take different operation names. For example, `http.server.request` replaces `flask.request` or `aspnet_core.request`. | Some names change. DDOT SDKs can use integration-specific names, such as `servlet.request` in Java. With the upstream OpenTelemetry SDKs, these spans get names such as `http.server.request`. |
| **Datadog APM resource names and HTTP tags** | Follow the OpenTelemetry Semantic Conventions. HTTP client spans, and HTTP server spans without a framework route, get the method as resource name, for example `GET`. | Unchanged |
| **Runtime metrics** | Replaced by the OpenTelemetry runtime metrics, such as `jvm.memory.used` | Unchanged |
| **Logs** | Keep `DD_LOGS_INJECTION=true` for trace-log correlation. The value of `DD_LOGS_OTEL_ENABLED` depends on the language. See each [language page][3]. | Logs that reached Datadog only over OTLP through an upstream logging library instrumentation, such as Log4j 2 in Java, are no longer exported. Collect these logs from the standard output. |

Before you switch a workload, update the monitors, SLOs, and dashboards that do any of the following:

- Query its trace metrics
- Filter on `operation_name` or `resource_name`
- Use its runtime metrics

For HTTP client spans, `DD_TRACE_HTTP_CLIENT_PATH_RESOURCE_NAME_MAPPING` maps request paths to resource names. For example, `/users/*:/users/?` gives `GET /users/?`.

## Verify

For each migrated workload:

1. Check the DDOT SDK's [startup logs][10] for the effective OpenTelemetry configuration.
2. Compare the service's traces, trace metrics, and logs before and after the switch, in the [Trace Explorer][11] and on the service page.
3. Check that its traces stay connected with the services that you haven't migrated.

For problems, see [Troubleshoot application instrumentation][12].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/instrument/
[3]: /opentelemetry/instrument/manually_managed_sdks/
[4]: /opentelemetry/instrument/automatic_injection/
[5]: /opentelemetry/setup/ddot_collector/
[7]: /opentelemetry/instrument/instrumentation_libraries/
[10]: /tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[11]: /tracing/trace_explorer/
[12]: /opentelemetry/instrument/troubleshooting/
[13]: /opentelemetry/instrument/mixed_instrumentation/
[14]: https://opentelemetry.io/docs/specs/semconv/non-normative/k8s-attributes/
[15]: /opentelemetry/instrument/automatic_injection/#annotate-your-workloads
