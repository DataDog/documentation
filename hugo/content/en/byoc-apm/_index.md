---
title: BYOC for APM
description: Store and query APM spans in your own AWS or Google Cloud account while you use the Datadog APM UI.
further_reading:
- link: "/byoc/"
  tag: "Documentation"
  text: "BYOC overview"
- link: "/byoc-logs/"
  tag: "Documentation"
  text: "BYOC for Logs"
- link: "/tracing/"
  tag: "Documentation"
  text: "APM"
- link: "/opentelemetry/"
  tag: "Documentation"
  text: "OpenTelemetry in Datadog"
- link: "https://www.datadoghq.com/blog/datadog-byoc-for-apm/"
  tag: "Blog"
  text: "Process and store traces in your cloud account with Datadog BYOC for APM"
---

{{< callout url="#" btn_hidden="true" header="BYOC for APM is in Preview" >}}
To request access, contact your Datadog account team. Self-service installation isn't available for the Preview.
{{< /callout >}}

## Overview

Bring Your Own Cloud (BYOC) for APM runs APM span ingestion, processing, and storage in your own cloud account. You investigate those spans in the Datadog APM UI.

With BYOC for APM, you control the infrastructure and the location of your trace data. You use Datadog to search spans, explore services, and monitor application performance.

BYOC for APM is part of the [BYOC][19] product family, which also includes [BYOC for Logs][1].

## Use cases

BYOC for APM supports these use cases:

- **Tracing at scale**: If cost limits your tracing coverage or retention, run span processing and storage on your own cloud infrastructure. BYOC uses object storage as the durable data layer. You can apply your existing cloud provider commitments to this infrastructure.
- **Data residency and control**: Store trace data in your own cloud account or in a geography that you approve. Use this option when regulations, company policy, or the sensitivity of an application require it.

<div class="alert alert-info">BYOC for APM keeps span storage in your cloud account, but some data goes to Datadog. Query results are sent to Datadog for display, and trace metrics, metrics, and profiles are stored in Datadog. Include these data flows in a data residency review, in addition to span storage.</div>

## How it works

BYOC for APM has two parts:

- **Data plane**: Runs in your cloud account. It ingests, processes, and stores spans.
- **Control plane and APM UI**: Run in Datadog. The APM UI sends queries to the span storage in your cloud account.

### Components

| Component | Location | Function |
| --- | --- | --- |
| [Datadog Operator][2] | Your Kubernetes cluster | Deploys and upgrades the data plane. |
| OpenTelemetry Collector | Your environment | Sends traces and trace metrics over the OpenTelemetry Protocol (OTLP). |
| [Observability Pipelines][3] Worker | Your cloud account | Receives spans and sends them to the Datadog BYOC Traces destination. Inside this destination, Datadog runs a fixed ingestion pipeline that prepares spans for storage and queries. You can't edit this pipeline. |
| Traces database cluster | Your cloud account | Stores spans in object storage. The cluster is dedicated to traces and is separate from BYOC for Logs clusters. |
| Metrics, trace metrics, and profiles | Datadog | Receives trace metrics without processing, and stores metrics and profiles. |
| APM UI and control plane | Datadog | Sends queries to the traces database cluster in your cloud account and displays the results in the APM UI. |

### Data flows

BYOC moves data along these paths:

- **Spans**: Your application, instrumented with an OpenTelemetry SDK, sends spans to the OpenTelemetry Collector over OTLP. The Collector sends the spans to the Observability Pipelines Worker, which writes them to the traces database cluster in your cloud account.
- **Trace metrics**: The OpenTelemetry Collector sends [trace metrics][4], including RED metrics (request rate, errors, and latency), to the Observability Pipelines Worker. The Worker sends them to Datadog without processing, so the metrics match the spans stored in your cloud account. Trace metrics supply the data for [service pages][5], [resource pages][6], [Catalog][7] entries, and [monitors on trace metrics][8].
- **Queries**: The APM UI in Datadog queries the traces database cluster in your cloud account. Query results display in Datadog.

### Sampling and span attributes

BYOC for APM doesn't sample spans. To control span volume, configure sampling in your OpenTelemetry SDK or in the OpenTelemetry Collector.

BYOC maps these core OpenTelemetry span attributes to Datadog span fields:

- Service
- Operation name
- Resource name
- Span type
- Status and error

### Organization setup

In a Datadog organization that uses BYOC for APM:

- All traces are stored in your cloud account, in one traces database cluster.
- Logs can be stored in Datadog or in [BYOC for Logs][1].

## Requirements

To use BYOC for APM, you need:

- A cloud account and a Kubernetes cluster from one of these providers:
  - An AWS account and an Amazon EKS cluster
  - A Google Cloud account and a Google Kubernetes Engine (GKE) cluster
- A platform team that can operate the data plane, including the installation and operation of the [Datadog Operator][2]
- A budget for the compute and object storage that the data plane uses
- A Datadog organization for the APM UI and metrics. You can't use Datadog-hosted APM and BYOC for APM in the same organization.
- Applications instrumented with [OpenTelemetry][9] that send traces over OTLP through the OpenTelemetry Collector

The Preview supports Amazon EKS and GKE. Other cloud providers and on-premises deployment aren't supported.

The BYOC for APM installation is similar to the BYOC for Logs installation. For prerequisites, such as minimum versions and the cloud resources to create, see the BYOC for Logs installation instructions for [Amazon EKS][10] or [GKE][20].

## Preview capabilities

The following table lists the capabilities that BYOC for APM supports and doesn't support in the Preview:

| Area | Supported | Not supported |
| --- | --- | --- |
| Ingestion | OTLP trace ingestion and span storage in your cloud account | Datadog Agent ingestion, pipeline customization |
| Search and analytics | Historical span queries | Trace Queries, Live Search, DDSQL, grouping by more than one attribute, sorting by a string attribute, calculated fields, cluster selection in [Trace Explorer][11] |
| Visualizations | | [Scatter Plot][12] and [Point Plot][13] widgets |
| Metrics | RED metrics: request rate, errors, and latency | Sorting by error rate, percentiles, the distribution widget, [custom metrics generated from spans][14] |
| Services | [Service pages][5], [resource pages][6], [Catalog][7] entries | The service dependency graph, service remapping configuration, [Error Tracking][15] |
| Monitors and SLOs | [APM Metrics monitors][8] (threshold and anomaly), [metric-based SLOs][16] | Trace Analytics monitors |
| Logs | [Logs and traces correlation][17], using the trace ID on each log | |
| AI agents | [Datadog MCP Server][18] tools that search spans, get a trace, and summarize a trace | |
| Span data | | Span links, span events, enrichments |
| Data management | | Retention filters, Sensitive Data Scanner |

Datadog hides unsupported features in the UI, such as trace patterns, latency breakdown, Generate Metrics, and the APM settings pages.

## Responsibilities

You and Datadog share responsibility for a BYOC for APM deployment. The data plane runs in your cloud account, so your team operates it and responds first when an issue occurs there. Datadog supplies the software that runs in the data plane, and runs the control plane and the APM UI.

| Owner | Responsibilities |
| --- | --- |
| You | Operate the data plane: the Kubernetes cluster, cloud infrastructure, and versioning. Use the Datadog Operator to automate deployment and upgrades. Pay for the compute and object storage that the data plane uses. |
| Datadog | Supplies the Datadog Operator and the ingestion pipeline. Runs the control plane and the APM UI. |

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /byoc-logs/
[2]: /containers/datadog_operator/
[3]: /observability_pipelines/
[4]: /tracing/metrics/
[5]: /tracing/services/service_page/
[6]: /tracing/services/resource_page/
[7]: /internal_developer_portal/catalog/
[8]: /monitors/types/apm/
[9]: /opentelemetry/
[10]: /byoc-logs/install/aws_eks/#prerequisites
[11]: /tracing/trace_explorer/
[12]: /dashboards/widgets/scatter_plot/
[13]: /dashboards/widgets/point_plot/
[14]: /tracing/trace_pipeline/generate_metrics/
[15]: /tracing/error_tracking/
[16]: /service_level_objectives/metric/
[17]: /tracing/other_telemetry/connect_logs_and_traces/
[18]: /mcp_server/
[19]: /byoc/
[20]: /byoc-logs/install/gcp_gke/#prerequisites
