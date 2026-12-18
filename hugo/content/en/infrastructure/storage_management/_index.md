---
title: Advanced Monitoring for Cloud Storage
description: Set up Advanced Monitoring to collect prefix-level usage metrics for Amazon S3 and Azure Blob Storage.
further_reading:
    - link: "/cloud_cost_management/storage_costs/"
      tag: "Documentation"
      text: "Storage Costs in Cloud Cost Management"
    - link: "/cloud_cost_management/recommendations/"
      tag: "Documentation"
      text: "Cloud Cost Recommendations"
    - link: "https://www.datadoghq.com/blog/datadog-storage-monitoring/"
      tag: "Blog"
      text: "Optimize and troubleshoot cloud storage at scale with Datadog"
    - link: "https://www.datadoghq.com/blog/storage-monitoring-recommendations/"
      tag: "Blog"
      text: "Reduce cloud storage costs and improve operational efficiency with Datadog"
aliases:
    - /integrations/guide/storage-monitoring-setup
    - /infrastructure/storage_management/google_cloud_storage/
---

## Overview

Advanced Monitoring for Amazon S3 and Azure Blob Storage provides prefix-level analytics to help you understand how your storage is used. With Advanced Monitoring you can:
- **Pinpoint where spend is coming from in your bucket**: Break storage cost down to the prefix so you know which workloads, teams, or environments drive growth.
- **Identify cold data**: Spot buckets with rarely accessed prefixes, and move cold data to lower-cost tiers.
- **Tune retention and lifecycle rules with data**: Read/write and age metrics show when objects were last used, so you can shift unused prefixes to lower-cost storage classes.
- **Monitor data freshness**: Age metrics show how recently each prefix was updated, so you can confirm that backups and other time-sensitive data are landing in prefixes when they should.

Advanced Monitoring collects prefix-level metrics from your storage inventory reports and, for Amazon S3, from access logs. With [Cloud Cost Management][1], it also adds estimated storage costs by prefix on the [{{< ui >}}Cloud Cost{{< /ui >}} > {{< ui >}}Summarize{{< /ui >}} > {{< ui >}}Storage{{< /ui >}}][2] page, and prefix-level recommendations in [Cloud Cost Recommendations][3]. For what each product provides, see [Storage Costs][4].

## Setup

Turn on Advanced Monitoring from the {{< ui >}}Configure{{< /ui >}} tab of the integration tile for your storage provider. Use the guides below for step-by-step instructions.

{{< card-grid card_width="225px" >}}
  {{< image-card href="/infrastructure/storage_management/amazon_s3" src="integrations_logos/amazon_s3.png" alt="Amazon S3" >}}
  {{< image-card href="/infrastructure/storage_management/azure_blob_storage" src="integrations_logos/azure_blob_storage.png" alt="Azure Blob Storage" >}}
{{< /card-grid >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /cloud_cost_management/
[2]: https://app.datadoghq.com/cost/summarize/storage
[3]: /cloud_cost_management/recommendations/
[4]: /cloud_cost_management/storage_costs/
