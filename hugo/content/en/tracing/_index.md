---
title: APM
description: Instrument your code to improve performance
further_reading:
  - link: "/byoc-apm/"
    tag: "Documentation"
    text: "BYOC for APM (Preview)"
  - link: "https://learn.datadoghq.com/courses/getting-started-apm"
    tag: "Learning Center"
    text: "Getting Started with APM Metrics and Traces"
  - link: "https://dtdg.co/fe"
    tag: "Foundation Enablement"
    text: "Join an interactive session to boost your APM understanding"
  - link: "https://www.datadoghq.com/blog/span-based-metrics/"
    tag: "Blog"
    text: "Generate span-based metrics to track historical trends in application performance"
  - link: "https://www.datadoghq.com/blog/apm-security-view/"
    tag: "Blog"
    text: "Gain visibility into risks, vulnerabilities, and attacks with APM Security View"
  - link: "https://www.datadoghq.com/blog/pubsub-cloud-run-tracing"
    tag: "Blog"
    text: "Trace Google Pub/Sub workloads in Cloud Run with Datadog"
  - link: "https://www.datadoghq.com/blog/analyzing-roundtrip-query-latency"
    tag: "Blog"
    text: "Analyzing round trip query latency"
  - link: "https://www.datadoghq.com/blog/boomi-observability-opentelemetry-datadog/"
    tag: "Blog"
    text: "Instrument and monitor Boomi integration flows with OpenTelemetry and Datadog"
  - link: "https://www.datadoghq.com/blog/dbm-supabase/"
    tag: "Blog"
    text: "Monitor and optimize Supabase query performance with Datadog Database Monitoring"
  - link: "https://www.datadoghq.com/blog/sca-impacted-infrastructure/"
    tag: "Blog"
    text: "Prioritize library vulnerabilities with runtime context in Datadog SCA"
  - link: "https://www.datadoghq.com/blog/aws-lambda-microvm-monitoring/"
    tag: "Blog"
    text: "Monitor and troubleshoot AWS Lambda MicroVMs with Datadog"
  - link: "https://www.datadoghq.com/blog/datadog-byoc-for-apm/"
    tag: "Blog"
    text: "Process and store traces in your cloud account with Datadog BYOC for APM"
  - link: "https://www.datadoghq.com/blog/debug-production-code-freeze/"
    tag: "Blog"
    text: "Debug production during a code freeze with Live Debugger"
  - link: "https://www.datadoghq.com/blog/serverless-single-step-instrumentation/"
    tag: "Blog"
    text: "Enable serverless tracing with Single Step Instrumentation"
  - link: "https://app.datadoghq.com/release-notes?category=APM"
    tag: "Release Notes"
    text: "Check out the latest Datadog APM releases! (App login required)"
  - link: "https://www.datadoghq.com/architecture/observability-in-event-driven-architecture/"
    tag: "Architecture Center"
    text: "Observability in Event-Driven Architectures"
aliases:
  - /tracing/faq/terminology
  - /tracing/guide/terminology
  - /tracing/guide/distributed_tracing/
  - /tracing/advanced/
  - /tracing/api
  - /tracing/faq/distributed-tracing/
algolia:
  tags: ['apm', 'application performance monitoring', 'distributed tracing', 'trace', 'tracing']
cascade:
    algolia:
        rank: 70
---

{{< vimeo url="https://player.vimeo.com/progressive_redirect/playback/381554158/rendition/1080p/file.mp4?loc=external&signature=e19b4e64632c3b1a42b11cb27fca2682dfadecd4690774c005ba2f5079b6a416" poster="/images/poster/tracing.png" >}}

</br>


{{< learning-center-callout header="Join an enablement webinar session" hide_image="true" btn_title="Sign Up" btn_url="https://www.datadoghq.com/technical-enablement/sessions/?tags.topics-0=APM">}}
  Join an introductory or intermediate enablement session to learn more about how Datadog Application Performance Monitoring (APM) provides AI-powered, code-level distributed tracing from browser and mobile applications to backend services and databases.
{{< /learning-center-callout >}}

## Overview

Datadog Application Performance Monitoring (APM) provides deep visibility into your applications, enabling you to identify performance bottlenecks, troubleshoot issues, and optimize your services. With distributed tracing, out-of-the-box dashboards, and seamless correlation with other telemetry data, Datadog APM helps ensure the best possible performance and user experience for your applications.

For an introduction to terminology used in Datadog APM, see [APM Terms and Concepts][1].

## Getting started

The simplest way to start with Datadog APM is with Single Step Instrumentation. This approach installs the Datadog Agent and instruments your application in one step, with no additional configuration steps required. To learn more, read [Single Step Instrumentation][27].

For setups that require more customization, Datadog supports custom instrumentation with Datadog SDKs and [Dynamic Instrumentation][30] in the Datadog UI. To learn more, read [Application Instrumentation][2].

<div class="alert alert-info">If you're new to Datadog APM, read <a href="https://docs.datadoghq.com/getting_started/tracing/">Getting Started with APM</a> to learn how to send your first trace to Datadog.</div>

## Use cases

Discover some ways Datadog APM can help support your use cases:

| You want to...| How Datadog APM can help |
| ----------- | ----------- |
| Understand how requests flow through your system. | Use the [Trace Explorer][21] to query and visualize end-to-end traces across distributed services. |
| Monitor service health and performance of individual services. | Use the [service][26] and [resource pages][28] to assess service health by analyzing performance metrics, tracking deployments, and identifying problematic resources. |
| Correlate traces with DBM, RUM, logs, synthetics, and profiles. | [Correlate APM Data with Other Telemetry][20] to give context to your data for more comprehensive analysis. |
| Control how data flows into Datadog. | Use [Ingestion Controls][6] to adjust ingestion configuration and sampling rates by service and resource. Use [Retention filters][7] to choose which spans to retain for 15 days. |
| Keep trace data in your own cloud account. | Use [BYOC for APM][31] (Preview) to run span ingestion, processing, and storage in your own cloud account. You investigate the spans in the Datadog APM UI. |

### Trace Explorer

The [Trace Explorer][21] allows you search and analyze your traces in real-time. Identify performance bottlenecks, troubleshoot errors, and pivot to related logs and metrics to understand the full context around any issue.

{{< img src="/tracing/trace_explorer/trace_explorer.png" alt="Trace explorer view." style="width:100%;" >}}

### Service page

The [service page][26] helps you monitor service performance and [compare between versions during deployments][15].

{{< img src="tracing/deployment_tracking/VersionComparison.png" alt="Versions on the Service Page" style="width:100%;">}}

### Correlating traces with other telemetry

Datadog APM integrates seamlessly with logs, real user monitoring (RUM), synthetic monitoring, and more:

- [View your application logs side-by-side with traces][9] to find logs for specific requests, services, or versions.
- [Associate RUM sessions with backend traces][10] to understand how backend performance affects user experience.
- [Associate synthetic tests with traces][11] to troubleshoot failures across frontend and backend requests.

{{< img src="tracing/index/ConnectLogsWithTraces.png" alt="Connect Logs And Traces" style="width:100%;">}}

### Ingestion controls and retention filters

Traces start in your instrumented applications and flow into Datadog.

Datadog APM provides tools to manage the volume and retention of your trace data. Use [Ingestion Controls][6] to adjust sampling rates and [retention filters][7] to control which spans are stored.

{{< img src="/tracing/apm_lifecycle/apm_lifecycle_0.png" alt="Flow of data through Datadog APM." style="width:100%;" >}}

## Troubleshooting

For troubleshooting assistance, read the [APM Troubleshooting][29] guide.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /tracing/glossary/
[2]: /tracing/trace_collection/
[3]: /tracing/trace_collection/proxy_setup/
[4]: /serverless/distributed_tracing
[5]: /tracing/trace_collection/otel_instrumentation/
[6]: /tracing/trace_pipeline/ingestion_controls/
[7]: /tracing/trace_pipeline/trace_retention/#retention-filters
[8]: /tracing/trace_pipeline/generate_metrics/
[9]: /tracing/other_telemetry/connect_logs_and_traces/
[10]: /real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[11]: /synthetics/apm/
[12]: /tracing/trace_explorer/#live-search-for-15-minutes
[13]: /tracing/services/services_map/
[14]: /tracing/services/service_page/
[15]: /tracing/services/deployment_tracking/
[16]: /profiler/
[17]: /tracing/trace_collection/automatic_instrumentation/
[18]: /tracing/trace_collection/custom_instrumentation/
[19]: /tracing/metrics/
[20]: /tracing/other_telemetry/
[21]: /tracing/trace_explorer/
[22]: /tracing/trace_collection/automatic_instrumentation/single-step-apm/
[23]: /agent/
[24]: /tracing/metrics/metrics_namespace/
[25]: /tracing/metrics/runtime_metrics/
[26]: /tracing/services/service_page/
[27]: /tracing/trace_collection/single-step-apm/
[28]: /tracing/services/resource_page/
[29]: /tracing/troubleshooting/
[30]: /tracing/dynamic_instrumentation/
[31]: /byoc-apm/
