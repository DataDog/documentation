---
title: Finalized Usage Metrics
further_reading:
    - link: "/account_management/billing/usage_metrics/"
      tag: "Documentation"
      text: "Usage Metrics"
    - link: "/account_management/billing/usage_metrics/estimated_usage_metrics/"
      tag: "Documentation"
      text: "Estimated Usage Metrics"
    - link: "/account_management/billing/usage_attribution/"
      tag: "Documentation"
      text: "Usage Attribution"
---

## Overview

Finalized usage metrics show hourly aggregated usage totals for Datadog products, with breakdowns by tag.

In most places where you query metrics, such as the Metrics Explorer, dashboards, notebooks, and monitors, you can change the source of your query from **Metrics** to **Usage**. The Usage source lists the products your organization uses and shows the usage for each one. You can filter and group usage by [Usage Attribution][4] tags and other product-relevant tags, the same way you do with other metrics.

### Finalized usage metrics in multi-org accounts

If your Datadog account has multiple organizations, finalized usage metrics show usage at every level of the account. Each organization sees its own usage and the usage of its child organizations, with a `child_org_name` tag that identifies each child organization. Organizations do not see the usage of sibling or parent organizations.

### Finalized usage metrics and your bill

Finalized usage metrics show the total processed usage for a product, which can differ from the billed usage on the [Plan & Usage][5] page. Your contract can bill usage based on different aggregations and time windows. Finalized usage metrics are accurate processed usage totals, and they are inputs to your bill.

## Requirement

To view and use finalized usage metrics, you need the Usage Read (`usage_read`) [permission][1].

## View finalized usage metrics

To view finalized usage metrics in a notebook, a dashboard, the [Metrics Explorer][3], or anywhere else you query metrics:

1. In the query editor, click **Metrics** and select **Usage**.

   {{< img src="account_management/billing/usage_metrics/select-usage-source.png" alt="Query source dropdown on a graph editor with Usage selected instead of Metrics." style="width:100%;" >}}

2. Select the product you want to view usage for.
3. (Optional) Filter or group by product-specific tags and Usage Attribution tags.

   {{< img src="account_management/billing/usage_metrics/filter-group-usage.png" alt="Usage query for Infra Hosts filtered by child_org_name:self and grouped by env, with an hourly sum rollup." style="width:100%;" >}}

## Create a usage monitor

Create a monitor on finalized usage metrics to get alerted when your usage differs from what you expect.

1. Go to [**Monitors > New Monitor**][2] and select **Usage**.

   {{< img src="account_management/billing/usage_metrics/new-monitor-usage-option.png" alt="Usage option on the New Monitor page." style="width:20%;" >}}

2. Select a usage monitor type: **Usage Threshold** or **Usage Change**.
3. Specify which usage to track. Select a product, then filter or group by tags.
4. Set the alert conditions.

   {{< img src="account_management/billing/usage_metrics/usage-monitor-types.png" alt="Usage monitor setup with the Usage Threshold and Usage Change monitor types, the usage query, and alert conditions." style="width:80%;" >}}

## Supported products

Finalized usage metrics for each product have either **Same Day** (4-12 hours) or **Next Day** (16-24 hours) latency.

### AI

| Product | Latency |
| --- | --- |
| Agent Observability | Same Day |
| AI Credits | Same Day |
| Bits AI SRE Investigations | Same Day |
| GPU Monitoring | Same Day |

### Application Performance Monitoring

| Product | Latency |
| --- | --- |
| APM | Next Day |
| APM DevSecOps | Next Day |
| APM Edge Device Monitoring | Same Day |
| APM Ephemeral | Next Day |
| APM Ingest | Same Day |
| DBM Hosts | Same Day |
| Fargate APM | Same Day |
| Fargate APM (+ Profiler add-on) | Same Day |
| Indexed Spans | Same Day |
| Ingested Spans | Same Day |
| Profiled Containers | Next Day |
| Profiled Fargate Tasks | Next Day |
| Profiled Hosts | Next Day |
| Serverless APM (Functions) | Next Day |
| Serverless APM (Managed Apps) | Next Day |
| USM Hosts | Next Day |
| USM on Infra Hosts | Next Day |

### Data Observability

| Product | Latency |
| --- | --- |
| Data Observability: Jobs Monitoring (Clusters) | Same Day |
| Data Observability: Jobs Monitoring (Databricks Serverless) DBU | Next Day |
| Data Observability: Jobs Monitoring (Orchestrators) | Same Day |
| Data Observability: Quality Monitoring | Same Day |
| Data Stream Monitoring | Same Day |
| DSM Kafka Console Brokers | Same Day |
| Serverless Apps DSM Fargate | Next Day |

### Digital Experience Management

| Product | Latency |
| --- | --- |
| DEM Experiments | Same Day |
| Export Pipelines | Same Day |
| Mobile App Testing and Monitoring | Same Day |
| Parallel Testing Slots | Same Day |
| Product Analytics | Same Day |
| RUM | Next Day |
| RUM Investigate | Same Day |
| RUM Managed Archive (180 Day Retention) | Same Day |
| RUM Managed Archive (30 Day Retention) | Same Day |
| RUM Managed Archive (90 Day Retention) | Same Day |
| RUM Measure | Same Day |
| RUM Profiling | Same Day |
| RUM with Session Replay | Next Day |
| RUM without Session Replay | Next Day |
| Session Replay | Same Day |
| Synthetics API Test Runs | Same Day |
| Synthetics Browser Test Runs | Same Day |

### Infrastructure Monitoring

| Product | Latency |
| --- | --- |
| Cloud Cost Management | Next Day |
| Cloud Cost Management Spend Monitored | Next Day |
| Cloud Network Hosts | Same Day |
| Containers | Next Day |
| Custom Metrics | Next Day |
| Fargate Tasks | Next Day |
| Indexed Points | Next Day |
| Infra Basic Ephemeral | Next Day |
| Infra Basic Hosts | Next Day |
| Infra DevSecOps Enterprise Containers | Next Day |
| Infra DevSecOps Hosts | Next Day |
| Infra DevSecOps Pro Containers | Next Day |
| Infra Edge Device Monitoring | Next Day |
| Infra Ephemeral | Next Day |
| Infra Hosts | Next Day |
| Infra Storage Management | Same Day |
| Infra vCPU | Next Day |
| Ingested Custom Metrics | Next Day |
| Ingested Points | Next Day |
| IoT Devices | Next Day |
| Kubernetes Autoscaling vCPUs | Same Day |
| Metric Names | Next Day |
| NDM Wireless Access Points | Same Day |
| NetFlow Records | Same Day |
| Network Devices | Same Day |
| Network Path | Same Day |
| Serverless Functions | Next Day |
| Serverless Invocations | Next Day |
| Serverless Monitoring (Functions) | Next Day |
| Serverless Monitoring (Managed Apps) | Next Day |
| Standard Metrics | Next Day |

### Log Management

| Product | Latency |
| --- | --- |
| Flex Logs Compute (Extra Large) | Same Day |
| Flex Logs Compute (Extra Small) | Same Day |
| Flex Logs Compute (Large) | Same Day |
| Flex Logs Compute (Medium) | Same Day |
| Flex Logs Compute (Small) | Same Day |
| Flex Logs Compute Extra Small Plus Instances | Same Day |
| Flex Logs Stored | Same Day |
| Flex Logs Stored (Starter) | Same Day |
| Indexed Logs | Next Day |
| Ingested Logs | Same Day |
| Logs Archive Search GB Scanned | Same Day |
| Logs Forwarding | Same Day |
| Observability Pipelines | Next Day |
| Online Archives | Same Day |

### Platform Capabilities

| Product | Latency |
| --- | --- |
| Audit Trail | Same Day |
| Audit Trail Event Forwarding | Same Day |

### Security

| Product | Latency |
| --- | --- |
| Advanced Code Security Bundle | Next Day |
| AI Guard Tokens | Same Day |
| App and API Protection (Fargate Tasks) | Next Day |
| App and API Protection (Hosts) | Same Day |
| App and API Protection (Serverless) | Next Day |
| Cloud Security Management Containers | Next Day |
| Cloud Security Management Hosts | Next Day |
| Cloud Security Posture Management Containers | Next Day |
| Cloud Security Posture Management Hosts | Next Day |
| Cloud SIEM | Next Day |
| Cloud SIEM - Analyzed Logs (Add-On) | Same Day |
| Cloud SIEM 12 Month Retention | Same Day |
| Cloud SIEM 6 Month Retention | Same Day |
| Core Code Security Bundle | Next Day |
| IaC Security | Same Day |
| Pro Code Security Bundle | Next Day |
| Runtime Code Analysis (IAST) | Same Day |
| Secret Scanning | Same Day |
| Security Analyzed and Indexed Logs | Same Day |
| Sensitive Data Scanner | Same Day |
| Software Composition Analysis (SCA) | Same Day |
| Software Composition Analysis (SCA) Fargate | Next Day |
| Static Code Analysis (SAST) | Same Day |
| Static Software Composition Analysis (SCA) | Same Day |
| Workload Protection Containers | Next Day |
| Workload Protection Fargate | Next Day |
| Workload Protection Hosts | Same Day |

### Service Management

| Product | Latency |
| --- | --- |
| App Builder Published Apps | Same Day |
| Custom Events | Same Day |
| Enterprise Incident Response Seats | Same Day |
| Event Management | Same Day |
| Incident Management | Same Day |
| On-Call | Same Day |
| Workflow Executions | Same Day |

### Software Delivery and Developers

| Product | Latency |
| --- | --- |
| CI Pipeline Visibility | Same Day |
| CI Pipeline Visibility Indexed Spans | Same Day |
| Code Coverage | Same Day |
| Error Tracking | Same Day |
| Feature Flags | Same Day |
| Test Optimization Committers | Same Day |
| Test Optimization Spans | Same Day |

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /account_management/rbac/permissions/
[2]: https://app.datadoghq.com/monitors/create
[3]: /metrics/explorer/
[4]: /account_management/billing/usage_attribution/
[5]: /account_management/plan_and_usage/
