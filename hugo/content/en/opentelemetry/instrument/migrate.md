---
title: Migrate an Existing Setup
description: Move existing instrumentation to OpenTelemetry with DDOT SDKs or upstream OpenTelemetry SDKs, from Datadog SDKs, from upstream OpenTelemetry SDKs, or from an existing OpenTelemetry Operator or OpenTelemetry Collector setup, one workload at a time.
further_reading:
    - link: 'https://github.com/DataDog/opentelemetry-examples/blob/main/guides/kubernetes/configuration/opentelemetry-kube-stack/ddot/ADAPT-EXISTING-CONFIG.md'
      text: 'Adapt an existing configuration for DDOT'
      tag: 'Source Code'
    - link: '/opentelemetry/instrument/troubleshooting/'
      text: 'Troubleshoot application instrumentation'
      tag: 'Documentation'
---

## Overview

This page covers the move of existing instrumentation to OpenTelemetry, from these starting points:

- [Datadog SDKs](#from-datadog-sdks), manually managed or injected with Single Step Instrumentation;
- [upstream OpenTelemetry SDKs](#from-upstream-opentelemetry-sdks);
- an [existing OpenTelemetry Operator or OpenTelemetry Collector setup](#existing-opentelemetry-operator-and-opentelemetry-collector-setups);
- [DDOT SDKs, back to the upstream OpenTelemetry SDKs](#from-ddot-sdks-to-upstream-opentelemetry-sdks).

For a new setup, see [Instrument Your Applications][1].

<div class="alert alert-info"><strong>Datadog strongly recommends migrating to DDOT with your coding agent</strong> and the <a href="#migrate-to-ddot-with-your-coding-agent-recommended"><code>dd-apm</code> skill</a>, which applies the DDOT adapt-existing-configuration guide. A migration touches the SDKs, the OpenTelemetry Collectors, the OpenTelemetry Operator, the Datadog Agent, and the monitors and dashboards, and the right changes depend on your environment. The steps on this page summarize the main changes; the guide covers the options for each setup.</div>

## Migration principles

- **Migrate incrementally.** Move one workload at a time, or a few at once, in a non-production environment first. Migrated and not-yet-migrated services stay connected in the same traces through W3C Trace Context (see [Mixed OpenTelemetry and Datadog-native instrumentation][13]). Roll back a workload by removing its OpenTelemetry configuration.
- **Run one SDK per workload.** A workload runs either a DDOT SDK, with OpenTelemetry semantics over OTLP, or a Datadog SDK, with Datadog semantics over Datadog protocols. Never instrument a workload twice, for example with the Datadog Admission Controller and the OpenTelemetry Operator.
- **Keep the service identity.** Keep the service name, environment, and version that the workload has in Datadog today, so that its APM service, monitors, and history continue.
- **Check what changes before you switch.** List the monitors, SLOs, and dashboards of the workload, and update the ones that the migration affects (see [What changes](#what-changes)).

## Migrate to DDOT with your coding agent (recommended)

Datadog strongly recommends this approach for every migration to DDOT components. The work is complex, and the right changes depend on your environment, for example:

- how the SDKs get into the applications: Single Step Instrumentation, the OpenTelemetry Operator, the container image, or the startup command;
- whether OpenTelemetry Collectors, the OpenTelemetry Operator, or a Datadog Agent are already installed, how, and who owns them;
- the existing configuration to keep: pipelines and exporters, sampling, service names, log collection, and the Datadog-specific capabilities in use;
- the monitors, SLOs, and dashboards that depend on what changes.

A coding agent inspects your repositories and, if it has access, your clusters, and applies the rules that match what it finds.

Datadog's [adapt-existing-configuration guide][2] is specific to DDOT: it gives coding agents, such as Claude Code, Codex, or Cursor, the rules to adapt an existing setup: the OpenTelemetry Collectors, the `Instrumentation` resource of the OpenTelemetry Operator, the DDOT SDK configuration, and the Datadog Agent. It covers every starting point on this page that ends with DDOT components. To stay on upstream OpenTelemetry components, or to move from DDOT back to them, follow the steps in the sections below.

Datadog recommends the `dd-apm` skill, the same skill that guides the Datadog APM setup with Single Step Instrumentation. It applies the rules of the guide. On Kubernetes, it also verifies the setup and troubleshoots failures. Install it in your coding agent:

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

The coding agent reports the conflicts and the checks it couldn't run. Review its changes before you deploy them.

## From Datadog SDKs

A DDOT SDK is the same SDK binary as the Datadog SDK, with a different configuration. Moving a workload is a configuration change:

1. **Keep the installed Datadog SDK**, and add the [DDOT SDK configuration][3] of its language page: the core configuration, the variables that activate DDOT SDKs, and the recommended Datadog Agent for the Datadog-specific capabilities.
2. **Keep the service identity:** keep the `service`, `env`, and `version` that the workload has in Datadog today, from `DD_SERVICE`, `DD_ENV`, and `DD_VERSION`, or the `tags.datadoghq.com/*` labels. Otherwise, the migrated workload can appear as a new service in Datadog APM.
   - **On Kubernetes,** Datadog recommends the OpenTelemetry [Kubernetes resource attributes conventions][14]: set the service's resource attributes with the `resource.opentelemetry.io/*` pod annotations, such as `resource.opentelemetry.io/service.name` and `resource.opentelemetry.io/deployment.environment.name`. The OpenTelemetry Operator, when it injects the OpenTelemetry SDK, and the `k8s_attributes` processor of the OpenTelemetry Collector read them. For `service.version`, use the container image tag, with a new tag for each version: the OpenTelemetry Operator and the `k8s_attributes` processor derive `service.version` from it, with no annotation to update on each release. If the version was set manually to a value that differs from the image tag, for example with `DD_VERSION` or the `tags.datadoghq.com/version` label, Datadog recommends keeping it, and setting it in three places with the same value: the `tags.datadoghq.com/version` pod label, the `resource.opentelemetry.io/service.version` pod annotation, and the `service.version` entry of `OTEL_RESOURCE_ATTRIBUTES`. See [Annotate your workloads][15].
   - **Elsewhere,** set `OTEL_SERVICE_NAME`, and `deployment.environment.name` and `service.version` in `OTEL_RESOURCE_ATTRIBUTES`.
3. **If Single Step Instrumentation injects the Datadog SDK** in a Java, .NET, Node.js, or Python workload, move the workload to the [OpenTelemetry Operator][4], which injects the DDOT SDK. Add the injection annotation and the `admission.datadoghq.com/enabled: "false"` label to its pod template, so that the Datadog Admission Controller stops injecting the Datadog SDK. Keep the `tags.datadoghq.com/*` labels, with the same values as the `resource.opentelemetry.io/*` annotations: the Datadog Agent tags the telemetry it collects about the containers from them. Ruby and PHP workloads have no DDOT SDK: keep them on Single Step Instrumentation.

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

   The OpenTelemetry Operator also sets the service identity from the `resource.opentelemetry.io/*` annotations when it injects the OpenTelemetry SDK. Setting `OTEL_SERVICE_NAME` and `OTEL_RESOURCE_ATTRIBUTES` in the container makes the identity explicit, and keeps it when the workload is configured without the OpenTelemetry Operator.
4. **Point the workload at an OpenTelemetry Collector.** Datadog recommends the [DDOT Collector][5], which is in Public Preview, as a DaemonSet.
5. **Remove duplicate collection after verification.** Disable Datadog Agent collection features, such as log collection, only after confirming that the OpenTelemetry Collectors collect the same telemetry. Keep the Datadog Agent's APM listener on port `8126` enabled for features such as Live Debugger and Continuous Profiler. You can disable Single Step Instrumentation once no services depend on it to install their SDK. See the [Datadog Agent rules of the adapt-existing-configuration guide][6].

Custom instrumentation with the OpenTelemetry API keeps working. Spans created with the Datadog API, such as `@Trace` in Java, still go through the DDOT SDK.

## From upstream OpenTelemetry SDKs

The DDOT SDKs use the same OpenTelemetry API and standard configuration as the upstream OpenTelemetry SDKs:

1. **Replace the upstream OpenTelemetry SDK** with the DDOT SDK: the auto-instrumentation image of the `Instrumentation` resource, the SDK package, or, for Go, the build tool. See [Automatic injection with the OpenTelemetry Operator][4] and the [language pages][3].
2. **Keep your OpenTelemetry API instrumentation and the standard OpenTelemetry environment variables,** and add the variables that activate DDOT SDKs.
3. **Review the code that sets up the upstream OpenTelemetry SDK,** such as tracer, meter, and logger providers, processors, and exporters, created in the application. The DDOT SDK sets them up itself.
4. **Check the upstream OpenTelemetry instrumentation libraries** that the application registers: when the DDOT SDK also instruments the same library, keep only one of them (see [OpenTelemetry instrumentation libraries][7]).

## Existing OpenTelemetry Operator and OpenTelemetry Collector setups

- **OpenTelemetry Operator:** change the images of the `Instrumentation` resource to the DDOT SDK images, and add the variables that activate DDOT SDKs. See [Automatic injection with the OpenTelemetry Operator][4].
- **OpenTelemetry Collector:** keep the existing pipelines and exporters, and add the export to Datadog. Pair each connector with its exporter: the Datadog connector with the Datadog exporter, or the span metrics connector with the OTLP HTTP exporter. See the [OpenTelemetry Collector rules of the adapt-existing-configuration guide][8].

## From DDOT SDKs to upstream OpenTelemetry SDKs

Change the DDOT SDK image or package back to the upstream OpenTelemetry SDK, or, for Go, the build tool, and remove the DDOT SDK variables. The OpenTelemetry API instrumentation and the standard configuration stay the same. The Datadog-specific capabilities, such as Live Debugger and Dynamic Instrumentation, are no longer available, and code that uses Datadog-specific APIs may need changes.

## What changes

| | From Datadog SDKs to DDOT SDKs | From upstream OpenTelemetry SDKs to DDOT SDKs |
|---|---|---|
| **Datadog APM operation names and trace metrics** (`trace.<operation>.hits`) | Java keeps them, for example `servlet.request`. In Python, Node.js, .NET, and Go, some spans take OpenTelemetry operation names, for example `http.server.request` instead of `flask.request` or `aspnet_core.request` | Some names change: DDOT SDKs can use integration-specific names, such as `servlet.request` in Java, where the upstream OpenTelemetry SDKs get names such as `http.server.request` |
| **Datadog APM resource names and HTTP tags** | Follow the OpenTelemetry Semantic Conventions: HTTP client spans, and HTTP server spans without a framework route, get the method as resource name, for example `GET` | Unchanged |
| **Runtime metrics** | Replaced by the OpenTelemetry runtime metrics, such as `jvm.memory.used` | Unchanged |
| **Logs** | Keep `DD_LOGS_INJECTION=true` for trace-log correlation. `DD_LOGS_OTEL_ENABLED` depends on the language: see each [language page][3] | Logs that only reached Datadog over OTLP through an upstream logging library instrumentation, such as Log4j 2 in Java, are no longer exported: collect them from the standard output |

Before you switch a workload, update the monitors, SLOs, and dashboards that query its trace metrics, filter on `operation_name` or `resource_name`, or use its runtime metrics. For HTTP client spans, `DD_TRACE_HTTP_CLIENT_PATH_RESOURCE_NAME_MAPPING` maps request paths to resource names, for example `/users/*:/users/?` gives `GET /users/?`. The [adapt-existing-configuration guide][9] lists the changes per language.

## Verify

For each migrated workload:

1. Check the DDOT SDK's [startup logs][10] for the effective OpenTelemetry configuration.
2. Compare the service's traces, trace metrics, and logs before and after the switch, in the [Trace Explorer][11] and on the service page.
3. Check that its traces stay connected with the services that aren't migrated yet.

For problems, see [Troubleshoot application instrumentation][12].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/instrument/
[2]: https://github.com/DataDog/opentelemetry-examples/blob/main/guides/kubernetes/configuration/opentelemetry-kube-stack/ddot/ADAPT-EXISTING-CONFIG.md
[3]: /opentelemetry/instrument/manually_managed_sdks/
[4]: /opentelemetry/instrument/automatic_injection/
[5]: /opentelemetry/setup/ddot_collector/
[6]: https://github.com/DataDog/opentelemetry-examples/blob/main/guides/kubernetes/configuration/opentelemetry-kube-stack/ddot/ADAPT-EXISTING-CONFIG.md#datadog-agent-and-datadog-operator-rules
[7]: /opentelemetry/instrument/instrumentation_libraries/
[8]: https://github.com/DataDog/opentelemetry-examples/blob/main/guides/kubernetes/configuration/opentelemetry-kube-stack/ddot/ADAPT-EXISTING-CONFIG.md#opentelemetry-collector-rules
[9]: https://github.com/DataDog/opentelemetry-examples/blob/main/guides/kubernetes/configuration/opentelemetry-kube-stack/ddot/ADAPT-EXISTING-CONFIG.md#s-13-migrate-workloads-from-the-datadog-sdks
[10]: /tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[11]: /tracing/trace_explorer/
[12]: /opentelemetry/instrument/troubleshooting/
[13]: /opentelemetry/instrument/mixed_instrumentation/
[14]: https://opentelemetry.io/docs/specs/semconv/non-normative/k8s-attributes/
[15]: /opentelemetry/instrument/automatic_injection/#annotate-your-workloads
