---
title: Log Archives
description: Forward all your ingested logs to long term storage.
aliases:
  - /logs/s3/
  - /logs/gcs/
  - /logs/archives/s3/
  - /logs/archives/gcs/
  - /logs/archives/gcp/
  - /logs/archives/
further_reading:
- link: "/logs/archives/rehydrating"
  tag: "Documentation"
  text: "Learn how to access your archived log content in Datadog"
- link: "/logs/explorer/"
  tag: "Documentation"
  text: "Learn about the Log Explorer"
- link: "/logs/logging_without_limits/"
  tag: "Documentation"
  text: "Learn about Logging without Limits*"
---

## Overview

Configure your Datadog account to forward all the logs ingested—whether [indexed][1] or not—to a cloud storage system of your own. Keep your logs in a storage-optimized archive for longer periods of time and meet compliance requirements while also keeping auditability for ad-hoc investigations, with [Rehydration][2] or [Archive Search][16].

{{< img src="/logs/archives/log_forwarding_archives_122024.png" alt="Archives tab on the Log Forwarding page" style="width:100%;">}}

Navigate to the [{{< ui >}}Log Archiving & Forwarding{{< /ui >}} page][3] to set up an archive for forwarding ingested logs to your own cloud-hosted storage bucket.

1. If you haven't already, set up a Datadog [integration](#set-up-an-integration) for your cloud provider.
2. Create a [storage bucket](#create-a-storage-bucket).
3. Set [permissions](#set-permissions) to `read` and/or `write` on that archive.
4. [Route your logs](#route-your-logs-to-a-bucket) to and from that archive.
5. Configure [advanced settings](#advanced-settings) such as encryption, storage class, and tags.
6. [Validate](#validation) your setup and check for possible misconfigurations that Datadog would be able to detect for you.

See how to [archive your logs with Observability Pipelines][4] if you want to route your logs to a storage-optimized archive directly from your environment.

The following metrics report on logs that have been archived successfully, including logs that were sent successfully after retries.

- datadog.archives.logs.bytes
- datadog.archives.logs.count


## Configure an archive

### Set up an integration

{{< tabs >}}
{{% tab "AWS S3" %}}

If not already configured, set up the [AWS integration][1] for the AWS account that holds your S3 bucket.
   * In the general case, this involves creating a role that Datadog can use to integrate with AWS S3.
   * Specifically for AWS China accounts, use access keys as an alternative to role delegation.

[1]: /integrations/amazon_web_services/?tab=automaticcloudformation#setup
{{% /tab %}}
{{% tab "Azure Storage" %}}

Set up the [Azure integration][1] within the subscription that holds your new storage account, if you haven't already. This involves [creating an app registration that Datadog can use][2] to integrate with.

**Note:** Archiving to Azure ChinaCloud and Azure GermanyCloud is not supported. Archiving to Azure GovCloud is supported in Preview. To request access, contact Datadog support.

[1]: https://app.datadoghq.com/account/settings#integrations/azure
[2]: /integrations/azure/?tab=azurecliv20#integrating-through-the-azure-portal
{{% /tab %}}

{{% tab "Google Cloud Storage" %}}

Set up the [Google Cloud integration][1] for the project that holds your GCS storage bucket, if you haven't already. This involves [creating a Google Cloud service account that Datadog can use][2] to integrate with.

[1]: https://app.datadoghq.com/account/settings#integrations/google-cloud-platform
[2]: /integrations/google_cloud_platform/?tab=datadogussite#setup
{{% /tab %}}
{{< /tabs >}}

### Create a storage bucket

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Sending logs to an archive is outside of the Datadog GovCloud environment, which is outside the control of Datadog. Datadog shall not be responsible for any logs that have left the Datadog GovCloud environment, including without limitation, any obligations or requirements that the user may have related to FedRAMP, DoD Impact Levels, ITAR, export compliance, data residency or similar regulations applicable to such logs.</div>
{{< /site-region >}}

{{< tabs >}}
{{% tab "AWS S3" %}}

Go into your [AWS console][1] and [create an S3 bucket][2] to send your archives to.

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger"> Datadog archives do not support bucket names with dots (.) when integrated with an S3 FIPS endpoint which relies on virtual-host style addressing. Learn more from AWS documentation. <a href="https://aws.amazon.com/compliance/fips/">AWS FIPS</a> and <a href="https://docs.aws.amazon.com/AmazonS3/latest/userguide/VirtualHosting.html">AWS Virtual Hosting</a>.</div>
{{< /site-region >}}

**Notes:**

- Do not make your bucket publicly readable.
- For [US1, US3, and US5 sites][3], see [AWS Pricing][4] for inter-region data transfer fees and how cloud storage costs may be impacted. Consider creating your storage bucket in `us-east-1` to manage your inter-region data transfer fees.

[1]: https://s3.console.aws.amazon.com/s3
[2]: https://docs.aws.amazon.com/AmazonS3/latest/user-guide/create-bucket.html
[3]: /getting_started/site/
[4]: https://aws.amazon.com/s3/pricing/
{{% /tab %}}

{{% tab "Azure Storage" %}}

* Go to your [Azure Portal][1] and [create a storage account][2] to send your archives to. Give your storage account a name, select either standard performance or {{< ui >}}Block blobs{{< /ui >}} premium account type, and select the {{< ui >}}hot{{< /ui >}} or {{< ui >}}cool{{< /ui >}} access tier.
* Create a {{< ui >}}container{{< /ui >}} service into that storage account. Take note of the container name as you will need to add this in the Datadog Archive Page.

**Note:** Do not set [immutability policies][3] because the last data needs to be rewritten in some rare cases (typically a timeout).

[1]: https://portal.azure.com/#blade/HubsExtension/BrowseResource/resourceType/Microsoft.Storage%2FStorageAccounts
[2]: https://docs.microsoft.com/en-us/azure/storage/common/storage-account-create?tabs=azure-portal
[3]: https://docs.microsoft.com/en-us/azure/storage/blobs/storage-blob-immutability-policies-manage
{{% /tab %}}

{{% tab "Google Cloud Storage" %}}

Go to your [Google Cloud account][1] and [create a GCS bucket][2] to send your archives to. Under {{< ui >}}Choose how to control access to objects{{< /ui >}}, select {{< ui >}}Set object-level and bucket-level permissions{{< /ui >}}.

**Note:** Do not add [retention policy][3] because the last data needs to be rewritten in some rare cases (typically a timeout).

[1]: https://console.cloud.google.com/storage
[2]: https://cloud.google.com/storage/docs/quickstart-console
[3]: https://cloud.google.com/storage/docs/bucket-lock
{{% /tab %}}
{{< /tabs >}}

### Set permissions

Only Datadog users with the [`logs_write_archive` permission][5] can create, modify, or delete log archive configurations.

{{< tabs >}}
{{% tab "AWS S3" %}}

1. [Create a policy][1] with the following permission statements:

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
     * The `GetObject` and `ListBucket` permissions allow for [searching archives][2].
     * The `PutObject` permission is sufficient for uploading archives.
     * Ensure that the resource value under the `s3:PutObject` and `s3:GetObject` actions ends with `/*` because these permissions are applied to objects within the buckets.

2. Edit the bucket names.
3. Optionally, specify the paths that contain your log archives.
4. Attach the new policy to the Datadog integration role.
   * Navigate to {{< ui >}}Roles{{< /ui >}} in the AWS IAM console.
   * Locate the role used by the Datadog integration. By default it is named **DatadogIntegrationRole**, but the name may vary if your organization has renamed it. Click the role name to open the role summary page.
   * Click {{< ui >}}Add permissions{{< /ui >}}, and then {{< ui >}}Attach policies{{< /ui >}}.
   * Enter the name of the policy created above.
   * Click {{< ui >}}Attach policies{{< /ui >}}.


[1]: https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_create-console.html
[2]: /logs/explorer/archive_search/
{{% /tab %}}
{{% tab "Azure Storage" %}}

1. Grant the Datadog app permission to write to and read from your storage account.
2. Select your storage account from the [Storage Accounts page][1], go to {{< ui >}}Access Control (IAM){{< /ui >}}, and select {{< ui >}}Add{{< /ui >}} > {{< ui >}}Add Role Assignment{{< /ui >}}.
3. Input the Role called **Storage Blob Data Contributor**, select the Datadog app which you created to integrate with Azure, and save.

{{< img src="logs/archives/logs_azure_archive_permissions.png" alt="Add the Storage Blob Data Contributor role to your Datadog App." style="width:75%;">}}

[1]: https://portal.azure.com/#blade/HubsExtension/BrowseResource/resourceType/Microsoft.Storage%2FStorageAccounts
{{% /tab %}}
{{% tab "Google Cloud Storage" %}}

1. Grant your Datadog Google Cloud service account permissions to write your archives to your bucket.
2. Select your Datadog Google Cloud service account principal from the [Google Cloud IAM Admin page][1] and select {{< ui >}}Edit principal{{< /ui >}}.
3. Click {{< ui >}}ADD ANOTHER ROLE{{< /ui >}}, select the {{< ui >}}Storage Object Admin{{< /ui >}} role, and save.

   {{< img src="logs/archives/gcp_role_storage_object_admin-2.png" alt="Add the Storage Object Admin role to your Datadog Google Cloud Service Account." style="width:75%;">}}

The {{< ui >}}Storage Object Admin{{< /ui >}} role is Datadog's recommended configuration. If your organization requires a least-privilege custom role, the following individual permissions are required for archive uploads:

- `storage.objects.create`
- `storage.objects.get`
- `storage.objects.list`
- `storage.objects.delete`

`storage.objects.delete` is required to support archive write retries, where Datadog overwrites an existing object in the bucket. Multipart upload permissions (`storage.multipartUploads.*`) are not required.

[1]: https://console.cloud.google.com/iam-admin/iam
{{% /tab %}}
{{< /tabs >}}

### Route your logs to a bucket

Navigate to the [Log Archiving & Forwarding page][6] and select {{< ui >}}Add a new archive{{< /ui >}} on the {{< ui >}}Archives{{< /ui >}} tab.

**Notes:**
* Only Datadog users with the [`logs_write_archive` permission][5] can complete this and the following step.
* Archiving logs to Azure Blob Storage requires an App Registration. See instructions [on the Azure integration page][7], and set the "site" on the right-hand side of the documentation page to "US." App Registration(s) created for archiving purposes only need the "Storage Blob Data Contributor" role. If your storage bucket is in a subscription being monitored through a Datadog Resource, a warning is displayed about the App Registration being redundant. You can ignore this warning.
* If your bucket restricts network access to specified IPs, add the webhook IPs from the {{< region-param key="ip_ranges_url" link="true" text="IP ranges list">}} to the allowlist.
* For the **US1-FED and US2-FED sites**, you can configure Datadog to send logs to a destination outside the Datadog GovCloud environment. Datadog is not responsible for any logs that leave the Datadog GovCloud environment. Additionally, Datadog is not responsible for any obligations or requirements you might have concerning FedRAMP, DoD Impact Levels, ITAR, export compliance, data residency, or similar regulations applicable to these logs after they leave the GovCloud environment.

| Service                  | Steps                                                                                                                                                      |
|--------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Amazon S3**               | - Select the appropriate AWS account and role combination for your S3 bucket.<br>- Input your bucket name.<br>**Optional**: Input a prefix directory for all the content of your log archives. |
| **Azure Storage**        | - Select the {{< ui >}}Azure Storage{{< /ui >}} archive type, and the Azure tenant and client for the Datadog App that has the Storage Blob Data Contributor role on your storage account.<br>- Input your storage account name and the container name for your archive.<br>**Optional**: Input a prefix directory for all the content of your log archives. |
| **Google Cloud Storage** | - Select the {{< ui >}}Google Cloud Storage{{< /ui >}} archive type, and the GCS Service Account that has permissions to write on your storage bucket.<br>- Input your bucket name.<br>**Optional**: Input a prefix directory for all the content of your log archives. |

### Advanced settings

{{< img src="/logs/archives/log_archives_advanced_settings.png" alt="Advanced settings to add optional tags and define max scan size" style="width:100%;" >}}

#### Datadog tags

Use this optional configuration step to:

* Include all log tags in your archives (activated by default on all new archives). **Note**: This increases the size of resulting archives.
* Add tags on rehydrated logs according to your Restriction Queries policy. See the [`logs_read_data`][13] permission.

#### Define maximum scan size

Use this optional configuration step to define the maximum volume of log data (in GB) that can be scanned for Archive Search or Rehydration on your log archives.

For archives with a maximum scan size defined, all users need to estimate the scan size before they are allowed to start an Archive Search or Rehydration. If the estimated scan size is greater than what is permitted for that archive, users must reduce the time range of their request. Reducing the time range will reduce the scan size and allow the user to start the Archive Search or Rehydration.

**Note**: To reduce the volume of data scanned during [Archive Search][16], configure [Partition Attributes](#archive-partition-attribute) and [Lookup Attributes](#archive-lookup-attribute) on your archive. Partition attributes narrow the search scope by skipping irrelevant data segments, while lookup attributes accelerate pinpointing specific log entries.

For both attribute types, enter tags and [reserved attributes][19] such as `env`, `service`, or `trace_id` without the `@` prefix. Prefix all other attributes with `@`.

#### Archive Partition Attribute {#archive-partition-attribute}

Partition attributes organize archived logs into groups based on common field values. Use them for broad filters to skip irrelevant archive segments and reduce scan volume during [Archive Search][16].

You can configure up to **2 partition attributes** per archive.

* **Use for**: Low-cardinality attributes such as `service`, `source`, `env`, or `status` that you frequently use as search filters.
* **How it works**: Logs sharing the same partition attribute values are co-located in storage. Datadog skips entire partitions that don't match your query, drastically reducing the volume of data scanned.

#### Archive Lookup Attribute {#archive-lookup-attribute}

Lookup attributes create a fast path to logs with specific values. Use them for high-cardinality identifiers to speed up targeted investigations with [Archive Search][16].

You can configure up to **2 lookup attributes** per archive.

* **Use for**: High-cardinality attributes such as `trace_id`, `@usr.id`, `@http.request_id`, or `@transaction_id`.
* **How it works**: Datadog builds an index for these attributes at write time, allowing Archive Search to pinpoint specific logs without scanning the full archive.

**Partition vs. Lookup attributes**

| | Partition | Lookup |
|---|---|---|
| **Cardinality** | Low (tens to hundreds of values) | High (millions of values) |
| **Typical attributes** | `service`, `source`, `env`, `status` | `trace_id`, `@usr.id`, `@http.request_id`, `@transaction_id` |
| **How it helps** | Skips entire partitions that don't match your query | Pinpoints specific log entries without scanning the full archive |
| **Best used for** | Broad filtering by environment or service | Ad-hoc investigations on specific identifiers |
| **Limit** | Up to 2 per archive | Up to 2 per archive |

For maximum search performance, combine both: partition attributes narrow the search scope to the relevant data segments, while lookup attributes let you find specific logs within those segments instantly.

{{< site-region region="us3" >}}

#### Firewall rules

{{< tabs >}}
{{% tab "Azure storage" %}}

Firewall rules are not supported.

{{% /tab %}}
{{< /tabs >}}

{{< /site-region >}}

#### Compression

By default, Datadog archives logs using **zstd** (Zstandard) compression (`.json.zst`), which offers better compression ratios and faster decompression speeds compared to gzip. You can also configure **gzip** compression (`.json.gz`).


To configure compression, select {{< ui >}}Compression Type{{< /ui >}} when creating or editing an archive on the [Log Archiving & Forwarding page][6]:

- {{< ui >}}zstd{{< /ui >}} (default): Better compression ratio and decompression speed. Recommended for new archives, especially if you plan to use [Archive Search][16].
- {{< ui >}}gzip{{< /ui >}}: Widely supported and compatible with most tools.

**Note**: Changing the compression format of an existing archive only affects new archive files. Files already stored in your bucket remain in their original format.

#### Storage class

{{< tabs >}}
{{% tab "AWS S3" %}}

You can either select a storage class for your archive or [set a lifecycle configuration on your S3 bucket][1] to automatically transition your log archives to optimal storage classes.

[Archive Search][2] only supports the following storage classes:

* S3 Standard
* S3 Standard-IA
* S3 One Zone-IA
* S3 Glacier Instant Retrieval
* S3 Intelligent-Tiering, only if [the optional asynchronous archive access tiers][3] are both disabled.

If your archive uses another storage class, you must first move it to one of the supported storage classes above.

[1]: https://docs.aws.amazon.com/AmazonS3/latest/dev/how-to-set-lifecycle-configuration-intro.html
[2]: /logs/explorer/archive_search/
[3]: https://aws.amazon.com/s3/storage-classes/intelligent-tiering/
{{% /tab %}}
{{% tab "Azure Storage" %}}

Archiving and [Archive Search][1] only support the following access tiers:

- Hot access tier
- Cool access tier

If your archive uses another access tier, you must first move it to one of the supported tiers above.

[1]: /logs/explorer/archive_search/
{{% /tab %}}
{{% tab "Google Cloud Storage" %}}

Archiving and [Archive Search][1] support the following access tiers:

- Standard
- Nearline
- Coldline
- Archive

[1]: /logs/explorer/archive_search/
{{% /tab %}}

{{< /tabs >}}

#### Server-side encryption (SSE) for S3 archives

When creating or updating an S3 archive in Datadog, you can optionally configure {{< ui >}}Advanced Encryption{{< /ui >}}. Three options are available under the {{< ui >}}Encryption Type{{< /ui >}} dropdown:

- {{< ui >}}Default S3 Bucket-Level Encryption{{< /ui >}} (Default): Datadog does not override your S3 bucket's default encryption settings.
- {{< ui >}}Amazon S3 managed keys{{< /ui >}}: Forces server-side encryption using Amazon S3 managed keys ([SSE-S3][17]), regardless of the S3 bucket's default encryption.
- {{< ui >}}AWS Key Management Service{{< /ui >}}: Forces server-side encryption using a customer-managed key (CMK) from [AWS KMS][18], regardless of the S3 bucket's default encryption. You will need to provide the CMK ARN.

{{< tabs >}}
{{% tab "Default S3 Bucket-Level Encryption" %}}

When this option is selected, Datadog does not specify any encryption headers in the upload request. The default encryption from your S3 bucket will apply.

To set or check your S3 bucket's encryption configuration:

1. Navigate to your S3 bucket.
2. Click the {{< ui >}}Properties{{< /ui >}} tab.
3. In the {{< ui >}}Default Encryption{{< /ui >}} section, configure or confirm the encryption type. If your encryption uses [AWS KMS][1], ensure that you have a valid CMK and CMK policy attached to your CMK.

[1]: https://docs.aws.amazon.com/AmazonS3/latest/dev/UsingKMSEncryption.html

{{% /tab %}}
{{% tab "Amazon S3 managed keys" %}}

This option ensures that all archives objects are uploaded with [SSE_S3][1], using Amazon S3 managed keys. This overrides any default encryption setting on the S3 bucket.

[1]: https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingServerSideEncryption.html
{{% /tab %}}
{{% tab "AWS Key Management Service" %}}

This option ensures that all archives objects are uploaded using a customer-managed key (CMK) from [AWS KMS][1]. This overrides any default encryption setting on the S3 bucket.

Ensure that you have completed the following steps to create a valid CMK and CMK policy. Then, provide the CMK ARN to successfully configure this encryption type.

1. Create your CMK.
2. Attach a CMK policy to your CMK with the following content, replacing the AWS account number and Datadog IAM role name appropriately:

```
{
    "Id": "key-consolepolicy-3",
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "Enable IAM User Permissions",
            "Effect": "Allow",
            "Principal": {
                "AWS": "arn:aws:iam::<MY_AWS_ACCOUNT_NUMBER>:root"
            },
            "Action": "kms:*",
            "Resource": "*"
        },
        {
            "Sid": "Allow use of the key",
            "Effect": "Allow",
            "Principal": {
                "AWS": "arn:aws:iam::<MY_AWS_ACCOUNT_NUMBER>:role/<MY_DATADOG_IAM_ROLE_NAME>"
            },
            "Action": [
                "kms:Encrypt",
                "kms:Decrypt",
                "kms:ReEncrypt*",
                "kms:GenerateDataKey*",
                "kms:DescribeKey"
            ],
            "Resource": "*"
        },
        {
            "Sid": "Allow attachment of persistent resources",
            "Effect": "Allow",
            "Principal": {
                "AWS": "arn:aws:iam::<MY_AWS_ACCOUNT_NUMBER>:role/<MY_DATADOG_IAM_ROLE_NAME>"
            },
            "Action": [
                "kms:CreateGrant",
                "kms:ListGrants",
                "kms:RevokeGrant"
            ],
            "Resource": "*",
            "Condition": {
                "Bool": {
                    "kms:GrantIsForAWSResource": "true"
                }
            }
        }
    ]
}
```

3. After selecting {{< ui >}}AWS Key Management Service{{< /ui >}} as your {{< ui >}}Encryption Type{{< /ui >}} in Datadog, input your AWS KMS key ARN.

[1]: https://docs.aws.amazon.com/AmazonS3/latest/dev/UsingKMSEncryption.html

{{% /tab %}}
{{< /tabs >}}

### Validation

Once your archive settings are successfully configured in your Datadog account, your processing pipelines begin to enrich all logs ingested into Datadog. These logs are subsequently forwarded to your archive.

However, after creating or updating your archive configurations, it can take several minutes before the next archive upload is attempted. The frequency at which archives are uploaded can vary. **Check back on your storage bucket in 15 minutes** to make sure the archives are successfully being uploaded from your Datadog account.

After that, if the archive is still in a pending state, check your inclusion filters to make sure the query is valid and matches log events in [Live Tail][14]. When Datadog fails to upload logs to an external archive, due to unintentional changes in settings or permissions, the corresponding log archive is highlighted in the configuration page.

{{< img src="logs/archives/archive_errors_details.png" alt="Check that your archives are properly set up" style="width:100%;">}}

Hover over the archive to view the error details and the actions to take to resolve the issue. An event is also generated in the [Events Explorer][15]. You can create a monitor for these events to detect and remediate failures quickly.

## Observability Pipelines archives

Use the Observability Pipelines UI to enable Archive Search on an archive destination and deploy the pipeline successfully. Datadog creates or updates a corresponding Log Archive. For setup instructions, see the [Datadog Archives (Amazon S3)][20], [Google Cloud Storage][21], or [Azure Storage][22] destination documentation. These archives are listed in the {{< ui >}}Observability Pipelines Archives{{< /ui >}} tab on the [Log Archiving & Forwarding page][3].

Manage the bucket configuration for these archives in Observability Pipelines. In Datadog, you can edit their permissions, tags, and [maximum scan size](#define-maximum-scan-size).

### Synchronize Observability Pipelines archives

1. Open the pipeline in Observability Pipelines.
1. On each archive destination you want to search, turn on {{< ui >}}Enable for Archive Search{{< /ui >}}. Configure the cloud integration Datadog uses to read the archive.
1. Deploy the pipeline successfully from the Observability Pipelines UI.

Repeat the UI deployment after changing a destination's archive configuration to synchronize the changes. Saving the configuration without deploying the pipeline does not synchronize it.

Pipeline creation and updates through Terraform or the API do not trigger archive synchronization. For a Terraform-managed pipeline, enable Archive Search and deploy from the UI, then continue managing the pipeline with Terraform. Deploy from the UI again whenever the archive configuration needs to synchronize.

Synchronizing a destination creates a separate Observability Pipelines archive even if a manually configured Log Archive points to the same bucket and path. It does not replace the manually configured archive.

## Multiple archives

If multiple archives are defined, logs enter the first archive based on filter.

{{< img src="logs/archives/log_forwarding_archives_multiple.png" alt="Logs enter the first archive whose filter they match on." style="width:100%;">}}

It is important to order your archives carefully. For example, if you create a first archive filtered to the `env:prod` tag and a second archive without any filter (the equivalent of `*`), all your production logs would go to one storage bucket or path, and the rest would go to the other.

## Format of the archives

The log archives that Datadog forwards to your storage bucket are in compressed JSON format. Depending on your [compression configuration](#compression), archive files use either zstd (`.json.zst`, default) or gzip (`.json.gz`) compression. Using the prefix you indicate (or `/` if there is none), the archives are stored in a directory structure that indicates on what date and at what time the archive files were generated, such as the following:

```
/my/bucket/prefix/dt=20180515/hour=14/archive_143201.1234.02aafad5-f525-4592-905e-e962d1a5b2f7.json.gz
/my/bucket/prefix/dt=<YYYYMMDD>/hour=<HH>/archive_<HHmmss.SSSS>.<UUID>.json.gz
```

This directory structure simplifies the process of querying your historical log archives based on their date.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

<br>

*Logging without Limits is a trademark of Datadog, Inc.

[1]: /logs/indexes/#exclusion-filters
[2]: /logs/archives/rehydrating/
[3]: https://app.datadoghq.com/logs/pipelines/log-forwarding
[4]: /observability_pipelines/configuration/explore_templates/?tab=logs#archive-logs
[5]: /account_management/rbac/permissions/?tab=ui#logs_write_archives
[6]: https://app.datadoghq.com/logs/pipelines/archives
[7]: /integrations/azure/
[8]: https://ip-ranges.datadoghq.com/
[9]: /account_management/rbac/permissions#logs_write_archives
[10]: /account_management/rbac/permissions#logs_read_archives
[11]: /account_management/rbac/permissions#logs_write_historical_view
[12]: /account_management/rbac/permissions#logs_read_index_data
[13]: /account_management/rbac/permissions#logs_read_data
[14]: /logs/explorer/live_tail/
[15]: /events/explorer/
[16]: /logs/explorer/archive_search/?tab=amazons3
[17]: https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingServerSideEncryption.html
[18]: https://docs.aws.amazon.com/AmazonS3/latest/dev/UsingKMSEncryption.html
[19]: /logs/explorer/search_syntax/#reserved-attributes
[20]: /observability_pipelines/destinations/datadog_archives/#archive-search
[21]: /observability_pipelines/destinations/google_cloud_storage/#archive-search
[22]: /observability_pipelines/destinations/azure_storage/#archive-search


