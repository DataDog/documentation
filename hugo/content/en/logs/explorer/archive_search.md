---
title: Archive Search
description: Instantly search and analyze logs from long-term archives without re-indexing.
aliases:
  - /logs/log_configuration/archive_search/
further_reading:
- link: "/logs/explorer/"
  tag: "Documentation"
  text: "Explore logs in Datadog"
- link: "/logs/log_configuration/archives/"
  tag: "Documentation"
  text: "Configure Log Archives"
- link: "/logs/indexes/"
  tag: "Documentation"
  text: "Manage log retention and indexing"
---


## Overview

Archive Search lets you query logs directly from long-term object storage archives, without rehydrating them in advance. Use Archive Search for **immediate access to archived logs**, for investigations, audits, or troubleshooting beyond your indexing retention period.

Archive Search differs from Rehydration by streaming results in real time as data is scanned, rather than running as a background batch job. It's more cost-effective, charging only for the scan itself with the first 100,000 logs retained temporarily at no cost, and faster.

When you launch a search:

* Logs stream into a dedicated results page.
* Up to **100,000 logs** are retained for **24 hours**.
* You can optionally **Rehydrate results** before or after the search to keep them longer and make them available throughout Datadog.

This feature supports logs archived through:

- [Datadog Log Management archives][1]
- [Observability Pipelines archives][2]

### Typical use cases

Archive Search is ideal when you need to query logs that are stored in an external archive.
Common use cases include:

- **Incident investigations:** Retrieve logs tied to a `transaction_id`, `user_id`, or `session_id` that fall outside your indexing retention.<br>
  *Example: Query logs from three weeks ago using a specific `user_id`, even if your indexed retention is only 15 days.*

- **Security analysis:** Examine archived logs to investigate login attempts or other activity by IP or user.<br>
  *Example: Retrieve all login attempts from a specific IP address across the last 12 months.*

- **Compliance and audit support:** Access archived customer or billing logs for audits without permanently re-indexing large volumes of data.<br>
  *Example: Query invoice-related logs (`customer_id:12345`, `service:billing`) from the past 18 months for a tax audit.*

## Prerequisites

Before using Archive Search:

1. Configure an external archive (Amazon S3, Azure Storage, or Google Cloud Storage). See [Log Archives][3]. For Observability Pipelines, see [Observability Pipelines archives][11] instead.
1. Ensure Datadog has permission to read from the archive, see [Cloud-specific permissions](#cloud-specific-permissions).
   * **Amazon S3:** IAM role delegation
   * **Azure Storage:** Azure AD with *Storage Blob Data Contributor* role
   * **Google Cloud Storage:** Service account with *Storage Object Viewer* role

### Permissions

Two permissions control access to Archive Search. Both are global, and users also need the **`logs_read_archives`** permission for each archive they search.

| Permission | Search mode | Search & Rehydration mode |
|---|---|---|
| **`logs_archive_search`** | ✅ | ❌ |
| **`logs_write_historical_view`** | ✅ | ✅ |

- **`logs_archive_search`**: Grants the ability to run Archive Search in **Search mode** only. Results stream in real time and are retained for 24 hours. The **Rehydrate** option is not available with this permission.
- **`logs_write_historical_view`**: Grants the ability to run Archive Search in both **Search** and **Search & Rehydration** modes.

Archive Search results are visible to all users in your organization who have access to the Archive Search feature. However, **restriction queries**, such as log security filters and data restrictions configured in Datadog, are still enforced on the result page and apply to all users. This means each user may only see logs they are authorized to view based on organization-wide permissions and filters.

For more information on access controls and log security, see [How to Set Up RBAC for Logs][6].

## Launching a search

1. Go to [{{< ui >}}Logs{{< /ui >}} > {{< ui >}}Archive Search{{< /ui >}} > {{< ui >}}New Search{{< /ui >}}][4].
2. Select an archive and time range.
3. Enter a query, such as `user_id:abc123`.
4. (Optional) Rename the search.
5. Under {{< ui >}}Mode{{< /ui >}}, choose the kind of search you want to perform.
   - Choose {{< ui >}}Search{{< /ui >}} to retrieve results in real time, with up to 100,000 logs retained for 24 hours.
   - Choose {{< ui >}}Search & Rehydration{{< /ui >}} to rehydrate results for full platform access and custom retention.
6. Click {{< ui >}}Search{{< /ui >}}.

Logs stream into the results page in real time. A progress bar shows scan status, and you can cancel the search at any time.

### Search Observability Pipelines archives with dynamic paths

This section applies when dynamic-path Archive Search is enabled for your organization. Enable Archive Search on the Observability Pipelines destination and deploy the pipeline from the UI to synchronize its path template. See [Observability Pipelines archives][11].

A synchronized archive represents the destination's path template. You do not need to create an archive for every resolved path. For example, a destination with the prefix `logs/{{team}}/{{service}}/` uses one archive configuration for folders such as `logs/payments/checkout/` and `logs/fraud/checkout/`.

When you select an archive with a dynamic path, Archive Search displays the required query attributes. Provide one exact value for every required attribute:

```text
@team:payments service:checkout status:error
```

This query selects `logs/payments/checkout/` for the chosen time range, then applies the full query to logs in that folder. The `status:error` filter narrows the results without changing the folder.

Use `@` for custom attributes, such as `@team:payments`. Use standard Logs syntax for reserved attributes, such as `service:checkout`. A tag filter such as `team:payments` does not supply a value for the custom attribute `@team`.

#### Query requirements and limitations

- Provide exactly one value for every path attribute. Search, query preview, and scan-size estimation remain unavailable until the required values are present and valid.
- Wildcards, negation, and multiple values are not supported for path attributes. Run a separate search for each path combination. Additional filters retain their normal search syntax, provided every query branch requires the same path values.
- Use top-level fields in the destination's path template. Nested fields, such as `{{attributes.team}}`, and custom date tokens, such as `%Y`, are not supported for synchronization. The Worker adds the date and hour directories to the configured prefix.
- Use the attribute names shown by Archive Search if the Worker renames a field when archiving it. For example, a path variable named `hostname` uses the query field `host`.
- New searches use the synchronized path template for the entire selected time range. Changing the template does not update older files or retain previous templates. To search an older layout, create a separate Log Archive that points to the exact folder used by those logs. Select the earlier time range.
- To use a nested field for new logs, copy its value to an unused top-level field before the archive destination. Use that field in the template. Logs archived before this change do not contain the copied field; search them through a separate archive pointing to their existing folder.

## Query preview

When you perform a search, Datadog downloads a small sample (up to 1,000 logs) from the selected archive and time range.
Use this preview to verify query syntax, inspect log structure, and adjust filters.

**Note**: The preview sample may not include logs that match your query. It is for validation and exploration only.

## View and retain results

By default, you are charged only for the scan. The first 100,000 logs are stored temporarily (24 hours) at no cost and accessible directly from the Archive Search results page, where you can click on any log to see its full details and context. After 24 hours, results expire automatically.

To retain more data or access logs in other Datadog products, choose one of the following:

- **Rehydrate before launch**:
  Retain more than 100,000 logs, set a custom retention period (for example, 7, 15, or 30 days), and access results across the platform immediately.
- **Rehydrate after completion**:
  During the 24-hour window, you can rehydrate results to extend retention and make them available in Log Explorer, Dashboards, and Notebooks.

When you rehydrate results, you can store them in Standard Indexing or, if your organization uses [Flex Logs][10], in Flex storage.

## Analyze results

After launching a search, logs stream into the {{< ui >}}Archive Search Results{{< /ui >}} page. From this page, you can use filters to narrow down the results and open specific log details to investigate issues.

### Limitations

While Archive Search provides access to archived logs, it has limited analytical capabilities compared to indexed logs:

- **No aggregations or analytics**: You cannot run aggregations, create visualizations, or perform advanced analytics directly on Archive Search results.
- **Results page only**: Archive Search results are only available in the dedicated results page and cannot be queried from other parts of the Datadog platform (such as Dashboards, Notebooks, or Log Explorer).

To enable full analytics and platform-wide visibility, you need to rehydrate the search results (either before launching the search or after completion within the 24-hour window). When rehydrated, your logs become available across all Datadog products with full aggregation, visualization, and analytics capabilities.

## Manage searches

<!-- {{< img src="path/to/your/image-name-here.png" alt="Your image description" style="width:100%;" >}} -->

From the [{{< ui >}}Archive Search list view{{< /ui >}}][5], you can:

- **Cancel** a running search: preserves logs already retrieved.
- **Duplicate** a search: opens the Archive Search creation form with the same parameters for efficient reruns.

## Search performance and optimization

Archive Search scans archived log files within your selected time range. **Scan volume** refers to the total size of the files read during a query. Large scan volumes can increase both search time and cloud egress costs.

To optimize performance and reduce costs:
* **Narrow the time range:** Limit your search to the smallest window possible.
* **Set Scan Limits:** Admins with `Logs Write Archives` permissions can set a maximum scan size per archive in the {{< ui >}}Settings{{< /ui >}}.
* **Use Partition Attributes:** The most effective way to accelerate searches on low-cardinality data like `service`, `env`, or `status`. Datadog skips entire partitions that don't match your query. Up to 2 per archive.
* **Use Lookup Attributes:** The most effective way to accelerate searches on high-cardinality data like `trace_id` or `user_id`. Up to 2 per archive.
* **Use zstd compression:** Archives use zstd compression by default, which reduces scan volume and cloud egress costs compared to gzip. If your archive uses gzip, see [Log Archives][9] to switch to zstd.

**Note**: Only logs archived after you configure Partition or Lookup attributes benefit from accelerated searches. Logs archived before this configuration are not affected.


### Accelerate searches with Partition Attributes

You can configure **Partition Attributes** on your archives to group logs by low-cardinality field values at write time. Use attributes like `service`, `source`, `env`, or `status`.

Logs that share the same partition values are co-located in storage. When you search, Datadog evaluates your query against partition metadata and skips partitions that don't match, reducing the total data scanned.

To set this up, see the [Log Archives][8] documentation.

### Accelerate searches with Lookup Attributes

You can configure **Lookup Attributes** on your archives to skip irrelevant data blocks in your storage bucket. For example, if you configure `trace_id` or `user_id` you significantly reduce the volume of data scanned and lower your cloud provider's egress fees.

To set this up, see the [Log Archives][7] documentation.

### Partition vs. Lookup attributes

| | Partition | Lookup |
|---|---|---|
| Cardinality | Low (tens to hundreds) | High (millions of values) |
| Typical attributes | `service`, `source`, `env`, `status` | `trace_id`, `container_id`, `user_id`, `transaction_id` |
| How it helps | Prunes entire partitions from scan | Pinpoints individual log entries |
| Best used for | Broad filtering by environment/service | Ad-hoc investigations on specific identifiers |

For maximum search performance, combine both: partition attributes narrow the search scope to the relevant data segments, while lookup attributes let you find specific logs within those segments instantly.

### Default limit for Rehydration of Results

Admins with the `Logs Write Archives` permission can configure default controls to ensure efficient use of {{< ui >}}Archive Search{{< /ui >}} across teams. Click {{< ui >}}Settings{{< /ui >}} to configure:

- {{< ui >}}Default Rehydration volume limit{{< /ui >}}: Define the default number of logs (in millions) that can be rehydrated per Archive Search in {{< ui >}}Search & Rehydration{{< /ui >}} mode. If the limit is reached, the Archive Search automatically stops, but already rehydrated logs remain accessible. Admins can also allow this limit to be overridden during Archive Search creation.

- {{< ui >}}Rehydration retention periods{{< /ui >}}: Choose which retention periods are available when rehydrating results. Only the selected durations (for example, 3, 7, 15, 30, 45, 60, 90, or 180 days) appear in the dropdown menu when selecting how long logs should remain searchable in Datadog.

When an Archive Search in {{< ui >}}Search & Rehydration{{< /ui >}} mode reaches the volume limit, its status changes to {{< ui >}}Limit reached{{< /ui >}}, indicating that not all logs matching your query and time range were rehydrated. To rehydrate the remaining logs, run a new Archive Search with a higher volume limit, or with a narrower query or time range.

## Cloud-specific permissions

Datadog requires the permission to read your archives to search content from them. This permission can be changed at any time.

{{< tabs >}}
{{% tab "Amazon S3" %}}

To rehydrate log events from your archives, Datadog uses the IAM Role in your AWS account that you configured for [your AWS integration][1]. If you have not yet created that Role, [follow these steps to do so][2]. To allow that Role to rehydrate log events from your archives, add the following permission statement to its IAM policies. Be sure to edit the bucket names and, if desired, specify the paths that contain your log archives.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DatadogUploadAndRehydrateLogArchives",
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject"],
      "Resource": [
        "arn:aws:s3:::<MY_BUCKET_NAME_1_/_MY_OPTIONAL_BUCKET_PATH_1>/*",
        "arn:aws:s3:::<MY_BUCKET_NAME_2_/_MY_OPTIONAL_BUCKET_PATH_2>/*"
      ]
    },
    {
      "Sid": "DatadogRehydrateLogArchivesListBucket",
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": [
        "arn:aws:s3:::<MY_BUCKET_NAME_1>",
        "arn:aws:s3:::<MY_BUCKET_NAME_2>"
      ]
    }
  ]
}
```

### Adding role delegation to S3 archives

Datadog only supports searching from archives that have been configured to use role delegation to grant access. After you have modified your Datadog IAM role to include the IAM policy above, ensure that each archive in your [archive configuration page][3] has the correct AWS Account + Role combination.

[1]: https://app.datadoghq.com/account/settings#integrations/amazon-web-services
[2]: /integrations/amazon-web-services/#aws-iam-permissions
[3]: https://app.datadoghq.com/logs/pipelines/archives
{{% /tab %}}

{{% tab "Azure Storage" %}}

Datadog uses an Azure AD group with the Storage Blob Data Contributor role scoped to your archives' storage account to search log events. You can grant this role to your Datadog service account from your storage account's Access Control (IAM) page by [assigning the Storage Blob Data Contributor role to your Datadog integration app][1].

[1]: /logs/archives/?tab=azurestorage#create-and-configure-a-storage-bucket
{{% /tab %}}

{{% tab "Google Cloud Storage" %}}

In order to search log events from your archives, Datadog uses a service account with the Storage Object Viewer role. You can grant this role to your Datadog service account from the [Google Cloud IAM Admin page][1] by editing the service account's permissions, adding another role, and then selecting {{< ui >}}Storage{{< /ui >}} > {{< ui >}}Storage Object Viewer{{< /ui >}}.

[1]: https://console.cloud.google.com/iam-admin/iam
{{% /tab %}}
{{< /tabs >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /logs/log_configuration/archives/?tab=awss3
[2]: /observability_pipelines/destinations/datadog_archives/?tab=docker
[3]: /logs/log_configuration/archives/?tab=awss3
[4]: https://app.datadoghq.com/logs/archive-search/new
[5]: https://app.datadoghq.com/logs/archive-search/
[6]: /logs/guide/logs-rbac/?tab=ui#restrict-access-to-logs
[7]: /logs/log_configuration/archives/?tab=awss3#archive-lookup-attribute
[8]: /logs/log_configuration/archives/?tab=awss3#archive-partition-attribute
[9]: /logs/log_configuration/archives/?tab=awss3#compression
[10]: /logs/log_configuration/flex_logs/
[11]: /logs/log_configuration/archives/#observability-pipelines-archives
