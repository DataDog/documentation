---
title: Storage Costs
description: Analyze cloud storage costs in Cloud Cost Management, and turn on Advanced Monitoring for prefix-level cost breakdowns and storage recommendations.
further_reading:
- link: "/cloud_cost_management/recommendations/"
  tag: "Documentation"
  text: "Cloud Cost Recommendations"
- link: "/integrations/amazon-s3/#advanced-s3-monitoring"
  tag: "Documentation"
  text: "Set up Advanced Monitoring for Amazon S3"
- link: "/cloud_cost_management/reporting/explorer"
  tag: "Documentation"
  text: "Cost Explorer"
- link: "https://www.datadoghq.com/blog/storage-monitoring-recommendations/"
  tag: "Blog"
  text: "Reduce cloud storage costs and improve operational efficiency with Datadog"
---

## Overview

The [{{< ui >}}Storage{{< /ui >}} page][1] in Cloud Cost Management shows what you spend on cloud storage, and where that spend comes from. Go to {{< ui >}}Cloud Cost{{< /ui >}} > {{< ui >}}Summarize{{< /ui >}} > {{< ui >}}Storage{{< /ui >}} to open dashboards for Amazon S3, Azure Storage, Google Cloud Storage, and BigQuery.

For Amazon S3 and Azure Blob Storage, you can turn on **Advanced Monitoring** to break storage costs down by prefix and receive prefix-level storage recommendations.

## What you get with Cloud Cost Management

After you [set up Cloud Cost Management][2] for your cloud provider, the {{< ui >}}Storage{{< /ui >}} page shows storage costs for each bucket or storage account, based on your billing data. For Amazon S3, dashboards cover storage costs, request costs, data transfer costs, optimization opportunities, and cost breakdowns by team.

[Cloud Cost Recommendations][3] also include bucket-level and account-level storage recommendations, such as deleting unused S3 buckets or storage accounts, and moving S3 buckets to Intelligent-Tiering.

## What Advanced Monitoring adds

Advanced Monitoring collects prefix-level usage metrics from your storage inventory reports and, for Amazon S3, from access logs. Turn it on for each S3 bucket or Azure storage account that you want to analyze in more detail.

| Capability | Cloud Cost Management | Advanced Monitoring | Cloud Cost Management with Advanced Monitoring |
|---|---|---|---|
| Storage costs by bucket or storage account | {{< X >}} | | {{< X >}} |
| Bucket-level and account-level storage recommendations | {{< X >}} | | {{< X >}} |
| Prefix-level usage metrics and out-of-the-box dashboards | | {{< X >}} | {{< X >}} |
| Estimated storage costs by prefix on the {{< ui >}}Storage{{< /ui >}} page | | | {{< X >}} |
| Prefix-level storage recommendations | | | {{< X >}} |

Without Cloud Cost Management, Advanced Monitoring provides prefix-level metrics, which you can explore in the [Amazon S3 dashboard template][4] or in your own dashboards and monitors. Recommendations require Cloud Cost Management.

On the {{< ui >}}Storage{{< /ui >}} page, prefix-level data appears only for buckets with Advanced Monitoring turned on. Prefix costs are estimates based on list prices.

### Prefix-level storage recommendations

When you use Cloud Cost Management with Advanced Monitoring, the following recommendations appear in [Cloud Cost Recommendations][3]:

| Provider | Recommendation | Additional requirements |
|---|---|---|
| AWS | Transition S3 objects to Infrequent Access by Prefix | S3 access logs |
| AWS | Transition old Standard-class data | |
| AWS | Clean up old versions to reduce storage costs | S3 Inventory includes all object versions |
| AWS | Reduce small file count to reduce storage costs | |
| Azure | Transition old Hot-tier data to Cool | |
| Azure | Delete Previous Blob Versions | Blob inventory includes blob versions |
| Azure | Set the storage account's default access tier to Smart | Last access time tracking enabled on the storage account |

## Data requirements

Advanced Monitoring reads data that you configure in your cloud provider account:

**Amazon S3**
- **S3 Inventory** (required): A daily S3 Inventory report in CSV format for each bucket. Inventory reports provide the size, object count, age, and small-file metrics. To see metrics and recommendations for noncurrent object versions, include all object versions in the inventory configuration.
- **S3 access logs** (optional): S3 server access logs forwarded to Datadog. Access logs provide request counts and latency for each prefix, and are required for recommendations based on access patterns. Forwarding access logs incurs Log Management ingestion costs. To keep these logs out of your indexed log volume, use [exclusion filters][5].

**Azure Blob Storage**
- **Blob inventory** (required): A daily blob inventory policy on each storage account, with read access for the App Registration that connects Azure to Datadog.

## Turn on Advanced Monitoring

**Amazon S3**: In the [Amazon S3 integration tile][6], go to the {{< ui >}}Configure{{< /ui >}} tab. Under {{< ui >}}Advanced Monitoring{{< /ui >}}, click {{< ui >}}Enable buckets{{< /ui >}}. You can set up Advanced Monitoring with CloudFormation, Terraform, or manually. For details, see [Advanced S3 Monitoring][7].

**Azure Blob Storage**: In the Azure Blob Storage integration tile, go to the {{< ui >}}Configure{{< /ui >}} tab. Under {{< ui >}}Advanced Monitoring{{< /ui >}}, click {{< ui >}}Enable storage accounts{{< /ui >}}. For details, see [Advanced Monitoring for Azure Blob Storage][8].

To manage monitored buckets and storage accounts and to check their inventory status, click {{< ui >}}Settings{{< /ui >}} under {{< ui >}}Advanced Monitoring{{< /ui >}} in the integration tile.

Metrics can take 24 to 48 hours to appear after you turn on Advanced Monitoring.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/summarize/storage
[2]: /cloud_cost_management/setup/
[3]: /cloud_cost_management/recommendations/
[4]: https://app.datadoghq.com/dash/integration/32296
[5]: /logs/log_configuration/indexes/#exclusion-filters
[6]: https://app.datadoghq.com/integrations?search=s3&integrationId=amazon-s3
[7]: /integrations/amazon-s3/#advanced-s3-monitoring
[8]: /infrastructure/storage_management/azure_blob_storage/
