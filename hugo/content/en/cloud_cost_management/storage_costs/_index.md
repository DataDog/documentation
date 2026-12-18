---
title: Storage Costs
description: Analyze cloud storage spend in Cloud Cost Management, and add Advanced Monitoring for prefix-level cost breakdowns and storage recommendations.
further_reading:
- link: "/cloud_cost_management/"
  tag: "Documentation"
  text: "Cloud Cost Management"
- link: "/infrastructure/storage_management/"
  tag: "Documentation"
  text: "Set up Advanced Monitoring for cloud storage"
- link: "/cloud_cost_management/recommendations/"
  tag: "Documentation"
  text: "Cloud Cost Recommendations"
- link: "/cloud_cost_management/reporting/explorer"
  tag: "Documentation"
  text: "Cost Explorer"
- link: "https://www.datadoghq.com/blog/storage-monitoring-recommendations/"
  tag: "Blog"
  text: "Reduce cloud storage costs and improve operational efficiency with Datadog"
---

## Overview

Storage Costs in Cloud Cost Management shows what you spend on cloud storage and where that spend comes from, across Amazon S3, Azure Storage, Google Cloud Storage, and BigQuery. View storage spend by bucket or storage account, break it down into storage, request, and data transfer costs, and act on storage recommendations.

## Prerequisites

To use Storage Costs, set up [Cloud Cost Management][1] for at least one of the following providers:

| Storage provider | Setup method |
|---|---|
| Amazon S3 | [AWS][2] |
| Azure Storage | [Azure][3] |
| Google Cloud Storage and BigQuery | [Google Cloud][4] |

{{< callout url="#" btn_hidden="true" header="Add Advanced Monitoring for prefix-level insights" >}}
  For Amazon S3 and Azure Blob Storage, turn on Advanced Monitoring to see estimated storage costs by prefix and receive prefix-level storage recommendations. For details, see the [Advanced Monitoring](#advanced-monitoring) section.
{{< /callout >}}

## Storage cost summary

After you set up Cloud Cost Management, go to [{{< ui >}}Cloud Cost{{< /ui >}} > {{< ui >}}Summarize{{< /ui >}} > {{< ui >}}Storage{{< /ui >}}][5] to view the storage cost summary. Select a provider in the {{< ui >}}Storage Dashboards{{< /ui >}} list to open its dashboard.

{{< img src="cloud_cost/storage_costs/s3-cost-overview.png" alt="Storage cost summary page showing the S3 Cost Overview dashboard with total cost, storage costs, requests costs, data transfer costs, and daily S3 cost by AWS operation." style="width:100%;" >}}

For Amazon S3, the dashboard includes:

- **Storage Costs**: Storage spend by bucket and storage class.
- **S3 Cost by Prefix (estimated)**: Estimated storage cost for each prefix. Requires Advanced Monitoring.
- **Requests Costs**: Spend on S3 API requests.
- **Data Transfer Cost**: Spend on data transferred out of S3.
- **Optimization Opportunities**: Storage [recommendations][6] for your buckets.
- **S3 Cost Breakdown by Team**: Storage spend grouped by team.

## Advanced Monitoring

Advanced Monitoring collects prefix-level usage metrics from your storage inventory reports and, for Amazon S3, from access logs. Turn it on for each S3 bucket or Azure storage account that you want to analyze in more detail.

On the {{< ui >}}Storage{{< /ui >}} summary page, prefix-level data appears only for S3 buckets and Azure storage accounts with Advanced Monitoring turned on. Prefix costs are estimates based on list prices.

{{< callout url="#" btn_hidden="true" header="Prefix-level storage recommendations" >}}
  With Advanced Monitoring, Cloud Cost Recommendations include prefix-level recommendations for Amazon S3 and Azure Blob Storage, such as moving rarely accessed data to lower-cost storage tiers, cleaning up old object versions, and reducing small files. For the full list, filter the recommendations table on the [Cloud Cost Recommendations][6] page to the {{< ui >}}S3 Bucket{{< /ui >}} or {{< ui >}}Storage Account{{< /ui >}} resource type.
{{< /callout >}}

### Data requirements

Advanced Monitoring reads data that you configure in your cloud provider account:

**Amazon S3**
- **S3 Inventory** (required): A daily S3 Inventory report in CSV format for each bucket. Inventory reports provide the size, object count, age, and small-file metrics. To see metrics and recommendations for noncurrent object versions, include all object versions in the inventory configuration.
- **S3 access logs** (optional): S3 server access logs forwarded to Datadog. Access logs provide request counts and latency for each prefix, and are required for recommendations based on access patterns. Forwarding access logs incurs Log Management ingestion costs. To keep these logs out of your indexed log volume, use [exclusion filters][8].

**Azure Blob Storage**
- **Blob inventory** (required): A daily blob inventory policy on each storage account, with read access for the App Registration that connects Azure to Datadog.

### Turn on Advanced Monitoring

Turn on Advanced Monitoring from the integration tile for your storage provider:

- **Amazon S3**: In the Amazon S3 integration tile, go to the {{< ui >}}Configure{{< /ui >}} tab. Under {{< ui >}}Advanced Monitoring{{< /ui >}}, click {{< ui >}}Enable buckets{{< /ui >}}. For setup steps, see [Advanced Monitoring for Amazon S3][9].
- **Azure Blob Storage**: In the Azure Blob Storage integration tile, go to the {{< ui >}}Configure{{< /ui >}} tab. Under {{< ui >}}Advanced Monitoring{{< /ui >}}, click {{< ui >}}Enable storage accounts{{< /ui >}}. For setup steps, see [Advanced Monitoring for Azure Blob Storage][10].

Metrics can take 24 to 48 hours to appear after you turn on Advanced Monitoring.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /cloud_cost_management/setup/
[2]: /cloud_cost_management/setup/aws/
[3]: /cloud_cost_management/setup/azure/
[4]: /cloud_cost_management/setup/google_cloud/
[5]: https://app.datadoghq.com/cost/summarize/storage
[6]: /cloud_cost_management/recommendations/
[8]: /logs/log_configuration/indexes/#exclusion-filters
[9]: /infrastructure/storage_management/amazon_s3/
[10]: /infrastructure/storage_management/azure_blob_storage/
