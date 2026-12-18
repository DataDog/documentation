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

For Amazon S3 and Azure Blob Storage, add **Advanced Monitoring** to break storage costs down by prefix and receive prefix-level storage recommendations.

## Prerequisites

To use Storage Costs, set up [Cloud Cost Management][1] for at least one of the following providers:

| Storage provider | Setup method |
|---|---|
| Amazon S3 | [AWS][2] |
| Azure Storage | [Azure][3] |
| Google Cloud Storage and BigQuery | [Google Cloud][4] |

## Storage cost summary

After you set up Cloud Cost Management, go to [{{< ui >}}Cloud Cost{{< /ui >}} > {{< ui >}}Summarize{{< /ui >}} > {{< ui >}}Storage{{< /ui >}}][5] to view the storage cost summary. Select a provider in the {{< ui >}}Storage Dashboards{{< /ui >}} list to open its dashboard.

For Amazon S3, the dashboard includes:

- **Storage Costs**: Storage spend by bucket and storage class.
- **S3 Cost by Prefix (estimated)**: Estimated storage cost for each prefix. Requires Advanced Monitoring.
- **Requests Costs**: Spend on S3 API requests.
- **Data Transfer Cost**: Spend on data transferred out of S3.
- **Optimization Opportunities**: Storage [recommendations][6] for your buckets.
- **S3 Cost Breakdown by Team**: Storage spend grouped by team.

## Advanced Monitoring

Advanced Monitoring collects prefix-level usage metrics from your storage inventory reports and, for Amazon S3, from access logs. Turn it on for each S3 bucket or Azure storage account that you want to analyze in more detail.

| Capability | Cloud Cost Management | Advanced Monitoring | Cloud Cost Management with Advanced Monitoring |
|---|---|---|---|
| Storage costs by bucket or storage account | {{< X >}} | | {{< X >}} |
| Bucket-level and account-level storage recommendations | {{< X >}} | | {{< X >}} |
| Prefix-level usage metrics and out-of-the-box dashboards | | {{< X >}} | {{< X >}} |
| Estimated storage costs by prefix | | | {{< X >}} |
| Prefix-level storage recommendations | | | {{< X >}} |

Without Cloud Cost Management, Advanced Monitoring provides prefix-level metrics, which you can explore in the [Amazon S3 dashboard template][7] or in your own dashboards and monitors. Storage recommendations require Cloud Cost Management.

On the {{< ui >}}Storage{{< /ui >}} summary page, prefix-level data appears only for buckets with Advanced Monitoring turned on. Prefix costs are estimates based on list prices.

### Prefix-level storage recommendations

With Cloud Cost Management and Advanced Monitoring, the following recommendations appear in [Cloud Cost Recommendations][6]:

| Provider | Recommendation | Additional requirements |
|---|---|---|
| AWS | Transition S3 objects to Infrequent Access by Prefix | S3 access logs |
| AWS | Transition old Standard-class data | |
| AWS | Clean up old versions to reduce storage costs | S3 Inventory includes all object versions |
| AWS | Reduce small file count to reduce storage costs | |
| Azure | Transition old Hot-tier data to Cool | |
| Azure | Delete Previous Blob Versions | Blob inventory includes blob versions |
| Azure | Set the storage account's default access tier to Smart | Last access time tracking enabled on the storage account |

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
[7]: https://app.datadoghq.com/dash/integration/32296
[8]: /logs/log_configuration/indexes/#exclusion-filters
[9]: /infrastructure/storage_management/amazon_s3/
[10]: /infrastructure/storage_management/azure_blob_storage/
