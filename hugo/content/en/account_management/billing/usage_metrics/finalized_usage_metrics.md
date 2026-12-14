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

Finalized usage metrics for each product have either Same Day or Next Day latency.

### Same Day latency

Finalized usage metrics for the following products are available within 4-12 hours:

- Agent Observability
- AI Credits
- AI Guard Tokens
- APM Edge Device Monitoring
- APM Ingest
- App and API Protection (Hosts)
- App Builder Published Apps
- Audit Trail
- Audit Trail Event Forwarding
- Bits AI SRE Investigations
- CI Pipeline Visibility
- CI Pipeline Visibility Indexed Spans
- Cloud Network Hosts
- Cloud SIEM - Analyzed Logs (Add-On)
- Cloud SIEM Retention
- Code Coverage
- Custom Events
- Data Observability: Jobs Monitoring (Clusters)
- Data Observability: Jobs Monitoring (Orchestrators)
- Data Observability: Quality Monitoring
- Data Streams Monitoring
- DBM Hosts
- DEM Experiments
- DSM Kafka Console Brokers
- Enterprise Incident Response Seats
- Error Tracking
- Event Management
- Export Pipelines
- Fargate APM
- Fargate APM (+ Profiler add-on)
- Feature Flags
- Flex Logs Compute (Extra Large)
- Flex Logs Compute (Extra Small)
- Flex Logs Compute (Large)
- Flex Logs Compute (Medium)
- Flex Logs Compute (Small)
- Flex Logs Compute Extra Small Plus Instances
- Flex Logs Stored
- Flex Logs Stored (Starter)
- GPU Monitoring
- IaC Security
- Incident Management
- Indexed Spans
- Infra Storage Management
- Ingested Logs
- Ingested Spans
- Kubernetes Autoscaling vCPUs
- Logs Archive Search GB Scanned
- Logs Forwarding
- Mobile App Testing and Monitoring
- NDM Wireless Access Points
- NetFlow Records
- Network Devices
- Network Path
- On-Call
- Online Archives
- Parallel Testing Slots
- Product Analytics
- RUM Investigate
- RUM Managed Archive (180 Day Retention)
- RUM Managed Archive (30 Day Retention)
- RUM Managed Archive (90 Day Retention)
- RUM Measure
- RUM Profiling
- Runtime Code Analysis (IAST)
- Secret Scanning
- Security Analyzed and Indexed Logs
- Sensitive Data Scanner
- Session Replay
- Software Composition Analysis (SCA)
- Static Code Analysis (SAST)
- Static Software Composition Analysis (SCA)
- Synthetics API Test Runs
- Synthetics Browser Test Runs
- Test Optimization Committers
- Test Optimization Spans
- Workflow Executions
- Workload Protection Hosts

### Next Day latency

Finalized usage metrics for the following products are available within 16-24 hours:

- Advanced Code Security Bundle
- APM
- APM DevSecOps
- APM Ephemeral
- App and API Protection (Fargate Tasks)
- App and API Protection (Serverless)
- Cloud Cost Management
- Cloud Cost Management Spend Monitored
- Cloud Security Management Containers
- Cloud Security Management Hosts
- Cloud Security Posture Management Containers
- Cloud Security Posture Management Hosts
- Cloud SIEM
- Containers
- Core Code Security Bundle
- Custom Metrics
- Data Observability: Jobs Monitoring (Databricks Serverless) DBU
- Fargate Tasks
- Indexed Logs
- Indexed Points
- Infra Basic Ephemeral
- Infra Basic Hosts
- Infra DevSecOps Enterprise Containers
- Infra DevSecOps Hosts
- Infra DevSecOps Pro Containers
- Infra Edge Device Monitoring
- Infra Ephemeral
- Infra Hosts
- Infra vCPU
- Ingested Custom Metrics
- Ingested Points
- IoT Devices
- Metric Names
- Observability Pipelines
- Pro Code Security Bundle
- Profiled Containers
- Profiled Fargate Tasks
- Profiled Hosts
- RUM
- RUM with Session Replay
- RUM without Session Replay
- Serverless APM (Functions)
- Serverless APM (Managed Apps)
- Serverless Apps DSM Fargate
- Serverless Functions
- Serverless Invocations
- Serverless Monitoring (Functions)
- Serverless Monitoring (Managed Apps)
- Software Composition Analysis (SCA) Fargate
- Standard Metrics
- USM Hosts
- USM on Infra Hosts
- Workload Protection Containers
- Workload Protection Fargate

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /account_management/rbac/permissions/
[2]: https://app.datadoghq.com/monitors/create
[3]: /metrics/explorer/
[4]: /account_management/billing/usage_attribution/
[5]: /account_management/plan_and_usage/
