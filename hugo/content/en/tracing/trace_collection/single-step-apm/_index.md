---
title: Single Step APM Instrumentation
aliases:
- /tracing/trace_collection/admission_controller/
- /tracing/trace_collection/library_injection_local/
- /tracing/trace_collection/automatic_instrumentation/single-step-apm/
further_reading:
  - link: /tracing/metrics/runtime_metrics/
    tag: Documentation
    text: Enable Runtime Metrics
  - link: /tracing/guide/injectors
    tag: Documentation
    text: Understanding injector behavior with Single Step Instrumentation
  - link: /tracing/trace_collection/automatic_instrumentation/single-step-apm/troubleshooting/
    tag: Documentation
    text: "Troubleshooting Single Step APM"
  - link: /tracing/guide/local_sdk_injection
    tag: Documentation
    text: Instrument your applications using local SDK injection
  - link: https://learn.datadoghq.com/courses/troubleshooting-apm-instrumentation-on-a-host
    tag: Learning Center
    text: Troubleshooting APM Instrumentation on a Host
  - link: "https://www.datadoghq.com/blog/datadog-csi-driver/"
    tag: "Blog"
    text: "Bring high-performance observability to secure Kubernetes environments with Datadog's CSI driver"
  - link: "https://www.datadoghq.com/blog/rum-apm-single-step"
    tag: "Blog"
    text: "Enable end-to-end visibility into your Java apps with a single command"
  - link: "https://www.datadoghq.com/blog/single-step-instrumentation-rules/"
    tag: "Blog"
    text: "Manage service tracing across hosts with Single Step Instrumentation rules"
  - link: "https://www.datadoghq.com/blog/choosing-apm-instrumentation/"
    tag: "Blog"
    text: "From zero to traces: Choosing the right APM instrumentation method for your stack"
  - link: "https://www.datadoghq.com/blog/datadog-opentelemetry/"
    tag: "Blog"
    text: "Move to OpenTelemetry at your own pace with Datadog OpenTelemetry (DDOT)"
  - link: "https://www.datadoghq.com/blog/how-american-family-insurance-untangled-service-detection-for-hundreds-of-java-apps-with-datadog-apm/"
    tag: "Blog"
    text: "How American Family Insurance untangled service detection for hundreds of Java apps with Datadog APM"
---
## Overview

Single Step Instrumentation (SSI) automatically installs the Datadog SDKs with no additional configuration required, reducing onboarding time from days to minutes.

To learn more about how it works, see the [injector guide for Single Step Instrumentation][8].

{{< skill-callout
    title="Set up APM with an agent"
    text="Install the `dd-apm` skill in your AI coding agent for guided APM setup."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

## Prerequisites

1. Remove any custom instrumentation code from your application and restart it. SSI is automatically disabled if custom instrumentation is detected.
1. Confirm environment compatibility by reviewing the [SSI compatibility guide][18] for supported languages, operating systems, and architectures.

## Instrument SDKs across applications

When you [install or update the Datadog Agent][1] with {{< ui >}}APM Instrumentation{{< /ui >}} enabled, the Agent instruments your applications by loading the Datadog SDK into supported processes. This enables distributed tracing by capturing and sending trace data from your services without requiring code changes.

After instrumentation, you can optionally:
- [configure Unified Service Tags (USTs)][14]
- enable additional SDK-dependent products and features, such as Continuous Profiler or Application Security Monitoring

Click on one of the following tiles to learn how to set up SSI for your deployment type:

{{< card-grid card_width="170px" image_width="200" >}}
  {{< image-card href="linux/" src="integrations_logos/linux.png" alt="linux" >}}
  {{< image-card href="docker/" src="integrations_logos/docker.png" alt="docker" >}}
  {{< image-card href="kubernetes/" src="integrations_logos/kubernetes.png" alt="kubernetes" >}}
  {{< image-card href="windows/" src="integrations_logos/windows.png" alt="windows" >}}
{{< /card-grid >}}

## Troubleshooting

If you encounter problems enabling APM with SSI, see the [SSI troubleshooting guide][15].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/account/settings/agent/latest
[2]: /tracing/metrics/runtime_metrics/
[3]: /internal_developer_portal/catalog/
[4]: /tracing/glossary/#instrumentation
[5]: /containers/cluster_agent/admission_controller/
[6]: /tracing/trace_collection/automatic_instrumentation/single-step-apm/compatibility
[7]: /tracing/trace_collection/custom_instrumentation/
[8]: /tracing/guide/injectors
[9]: /tracing/trace_collection/automatic_instrumentation/single-step-apm/kubernetes/?tab=installingwithdatadogoperator#configure-instrumentation-for-namespaces-and-pods
[10]: /tracing/trace_collection/library_config/
[11]: /tracing/metrics/runtime_metrics/
[12]: /internal_developer_portal/catalog/
[13]: /tracing/glossary/#instrumentation
[14]: /getting_started/tagging/unified_service_tagging
[15]: /tracing/trace_collection/automatic_instrumentation/single-step-apm/troubleshooting
[16]: /tracing/trace_collection/custom_instrumentation/
[17]: /tracing/trace_collection/library_config/application_monitoring_yaml/
[18]: /tracing/trace_collection/automatic_instrumentation/single-step-apm/compatibility/
