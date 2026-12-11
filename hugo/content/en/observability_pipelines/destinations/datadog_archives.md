---
title: Datadog Archives Destination
description: Learn how to send logs to Amazon S3 in Datadog-rehydratable format for archiving and rehydration.
disable_toc: false
products:
- name: Logs
  icon: logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
---

{{< product-availability >}}

## Overview

Use the Datadog Archives destination to send logs to Amazon S3 for [archiving][1] in Datadog-rehydratable format. To query these logs with [Archive Search][16], enable it on the destination. See the [Archive Search](#archive-search) section. Use Archive Search's {{< ui >}}Search & Rehydration{{< /ui >}} mode when you need to re-index results for full platform access.

**Note**: Use the [Amazon S3][12] destination to send your logs to Amazon S3 in JSON or Parquet format.

You can also [route logs to Snowflake using the Datadog Archives destination](#route-logs-to-snowflake-using-the-datadog-archives-destination).

## Prerequisites

To use the Datadog Archives destination, you must install Datadog's [AWS integration][3] so you can configure [Datadog Log Archives](#configure-log-archives).

## Configure Log Archives

If you already have Datadog Log Archives configured, skip to [Set up the destination for your pipeline](#set-up-the-destination-for-your-pipeline).

{{% observability_pipelines/configure_log_archive/amazon_s3/instructions %}}

### Set up an IAM policy that allows Workers to write to the S3 bucket

1. Navigate to the [IAM console][11].
1. Select **Policies** in the left side menu.
1. Click **Create policy**.
1. Click **JSON** in the **Specify permissions** section.
1. Copy the below policy and paste it into the **Policy editor**. Replace `<MY_BUCKET_NAME_1>` and `<MY_BUCKET_NAME_1>/<MY_OPTIONAL_BUCKET_PATH_1>` with the information for the S3 bucket you created in the previous section.
    ```json
    {
        "Version": "2012-10-17",
        "Statement": [
            {
                "Sid": "DatadogUploadAndRehydrateLogArchives",
                "Effect": "Allow",
                "Action": ["s3:PutObject", "s3:GetObject"],
                "Resource": "arn:aws:s3:::<MY_BUCKET_NAME_1>/<MY_OPTIONAL_BUCKET_PATH_1>/*"
            },
            {
                "Sid": "DatadogRehydrateLogArchivesListBucket",
                "Effect": "Allow",
                "Action": "s3:ListBucket",
                "Resource": "arn:aws:s3:::<MY_BUCKET_NAME_1>"
            }
        ]
    }
    ```
1. Click **Next**.
1. Enter a descriptive policy name.
1. Optionally, add tags.
1. Click **Create policy**.

{{< tabs >}}
{{% tab "Docker" %}}

{{% observability_pipelines/configure_log_archive/amazon_s3/docker %}}

{{% /tab %}}
{{% tab "Amazon EKS" %}}

{{% observability_pipelines/configure_log_archive/amazon_s3/amazon_eks %}}

{{% /tab %}}
{{% tab "Linux (APT)" %}}

{{% observability_pipelines/configure_log_archive/amazon_s3/linux_apt %}}

{{% /tab %}}
{{% tab "Linux (RPM)" %}}

{{% observability_pipelines/configure_log_archive/amazon_s3/linux_rpm %}}

{{% /tab %}}
{{< /tabs >}}

### Connect the S3 bucket to Datadog Log Archives

If you enable Archive Search on the destination and deploy the pipeline successfully from the Observability Pipelines UI, skip this section. This also applies to eligible [dynamic prefixes](#using-template-syntax-for-dynamic-partitioning) when dynamic-path Archive Search is enabled for your organization. Otherwise, complete the manual setup below for each resolved path you want to search.

1. Navigate to Datadog [Log Forwarding][17].
1. Click **New archive**.
1. Enter a descriptive archive name.
1. Add a query that filters out all logs going through log pipelines so that none of those logs go into this archive. For example, add the query `observability_pipelines_read_only_archive`, assuming no logs going through the pipeline have that tag added.
1. Select **AWS S3**.
1. Select the AWS account that your bucket is in.
1. Enter the name of the S3 bucket.
1. Optionally, enter a path.
    - **Note**: This path must be a static string. It does not support template syntax, such as `{{tag_name}}`. See the [Using template syntax for dynamic partitioning](#using-template-syntax-for-dynamic-partitioning) section for more information.
1. Check the confirmation statement.
1. Optionally, add tags and define the maximum scan size for rehydration. See [Advanced settings][18] for more information.
1. Click **Save**.

See the [Log Archives documentation][1] for additional information.

## Set up the destination for your pipeline

Configure the Datadog Archives destination when you [set up an Archive Logs pipeline][4]. You can set up a pipeline in the [UI][13], using the [API][14], or with [Terraform][15]. The steps in this section are configured in the UI.

After you select the Datadog Archives destination in the pipeline UI:

1. Enter your S3 bucket name. If you configured Log Archives, it's the name of the bucket you created earlier.
1. Enter the AWS region the S3 bucket is in.
1. Enter the key prefix.
    - Prefixes are useful for partitioning objects. For example, you can use a prefix as an object key to store objects under a particular directory. If using a prefix for this purpose, it must end in `/` to act as a directory path; a trailing `/` is not automatically added.
    - Use [template syntax][8] to route logs to different object keys based on specific fields in your logs. See [Using template syntax for dynamic partitioning](#using-template-syntax-for-dynamic-partitioning) for more information.
     - **Note**: Datadog recommends that you start your prefixes with the directory name and without a lead slash (`/`). For example, `app-logs/` or `service-logs/`.
1. Select the storage class for your S3 bucket in the {{< ui >}}Storage Class{{< /ui >}} dropdown menu. If you are going to archive and rehydrate your logs:
    - **Note**: [Archive Search][16] only supports the following [storage classes][9]:
        - Standard
        - Standard-IA
        - One Zone-IA
        - Glacier Instant Retrieval
        - Intelligent-Tiering, only if [the optional asynchronous archive access tiers][10] are both disabled.
    - If you wish to rehydrate from archives in another storage class, you must first move them to one of the supported storage classes above.
    - See the [Example destination and log archive setup](#example-destination-and-log-archive-setup) section of this page for how to configure your Log Archive based on your Amazon S3 destination setup.

### Optional settings

#### Compression

1. In the {{< ui >}}Compression - Algorithm{{< /ui >}} dropdown menu, select the compression algorithm for your archived logs ({{< ui >}}gzip{{< /ui >}} or {{< ui >}}zstd{{< /ui >}}). Each gzip or zstd file is stored as one object.
    - **Note**: If a compression algorithm is not specified, gzip with a compression level of `6` is used.
1. In the {{< ui >}}Compression - Level {{< /ui >}} field, you must enter a compression level. Datadog recommends `6` for gzip and `3` for zstd.

#### Server-side encryption

Select an encryption type for your S3 bucket in the {{< ui >}}Server-Side Encryption{{< /ui >}} dropdown menu ({{< ui >}}AWS KMS{{< /ui >}} or {{< ui >}}AES256{{< /ui >}}). If you selected {{< ui >}}AWS KMS{{< /ui >}}, enter the AWS KMS key ID.

#### AWS authentication

Select an AWS authentication option. If you are only using the [user or role you created earlier](#set-up-an-iam-policy-that-allows-workers-to-write-to-the-s3-bucket) for authentication, do not select {{< ui >}}Assume role{{< /ui >}}. Select {{< ui >}}Assume role{{< /ui >}} only if the user or role you created earlier needs to assume a different role to access the AWS resource. The assumed role's permissions must be explicitly defined.<br>If you select {{< ui >}}Assume role{{< /ui >}}:
1. Enter the ARN of the IAM role you want to assume.
    - **Note:** The [user or role you created earlier](#set-up-an-iam-policy-that-allows-workers-to-write-to-the-s3-bucket) must have permission to assume this role so that the Worker can authenticate with AWS.
1. (Optional) Enter the assumed role session name and external ID.

#### Buffering

{{% observability_pipelines/destination_buffer %}}

#### Archive Search

Toggle on {{< ui >}}Enable for Archive Search{{< /ui >}} to search stored logs with [Archive Search][16]. Then select the AWS account Datadog uses to [read the bucket][19]. Deploy the pipeline successfully from the Observability Pipelines UI to synchronize the destination with a Log Archive. Deployments through Terraform or the API do not trigger synchronization. See [Synchronize Observability Pipelines archives][20].

**Note**: Synchronizing prefixes that use [template syntax](#using-template-syntax-for-dynamic-partitioning) requires dynamic-path Archive Search to be enabled for your organization. Use top-level log fields in the template. Nested fields such as `{{attributes.team}}` and custom date tokens such as `%Y` are not supported for synchronization.

### Example destination and log archive setup

If you enter the following values for your Datadog Archives destination:
- S3 Bucket Name: `test-op-bucket`
- Prefix to apply to all object keys: `op-logs`
- Storage class for the created objects: `Standard`

{{< img src="observability_pipelines/setup/amazon_s3_destination.png" alt="The Datadog Archives destination setup with the example values" style="width:40%;" >}}

Then these are the values you enter for configuring the S3 bucket for Log Archives:

- S3 bucket: `test-op-bucket`
- Path: `op-logs`
- Storage class: `Standard`

{{< img src="observability_pipelines/setup/amazon_s3_archive.png" alt="The log archive configuration with the example values" style="width:70%;" >}}

## Using template syntax for dynamic partitioning

When you set up the Datadog Archives destination (Amazon S3), you can use [template syntax][8] in the {{< ui >}}Prefix{{< /ui >}} field. This routes logs to a specific partition based on a log attribute. For example, your logs might have a `service` attribute with one of these values: `requests`, `web-store`, and `orders-app`. Enter `{{service}}/` in the {{< ui >}}Prefix{{< /ui >}} field to route logs to the Log Archive based on the attribute value.

{{< img src="observability_pipelines/destinations/datadog_archives_prefix_template.png" alt="The Datadog Archives destination with the Prefix field set to {{service}}/." style="width:60%;" >}}

If dynamic-path Archive Search is enabled for your organization, turn on {{< ui >}}Enable for Archive Search{{< /ui >}}. Deploy the pipeline from the UI to synchronize one archive for the destination. You do not need a separate archive for each resolved path.

To search a prefix such as `logs/{{team}}/{{service}}/`, enter one exact value for each path field in Archive Search, for example `@team:payments service:checkout`. This selects `logs/payments/checkout/`. Use `@` for custom attributes such as `team` and the standard query syntax for reserved attributes such as `service`. Additional filters narrow the matching logs within that folder.

See [Search archives with dynamic paths][21] for query requirements and limitations.

If dynamic-path Archive Search is not enabled for your organization, manually create a Datadog [Log Archive][17] for each resolved path you want to search. See [Connect the S3 bucket to Datadog Log Archives](#connect-the-s3-bucket-to-datadog-log-archives). For a prefix of `{{service}}/`, enter a static path such as `/web-store/` when you create the Log Archive.

## Secret defaults

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Secrets Management" %}}

There are no secret identifiers to configure.

{{% /tab %}}

{{% tab "Environment Variables" %}}

{{% observability_pipelines/destination_env_vars/datadog_archives_amazon_s3 %}}

{{% /tab %}}
{{< /tabs >}}

## Route logs to Snowflake using the Datadog Archives destination

You can route logs from Observability Pipelines to Snowflake using the Datadog Archives destination by configuring Snowpipe in Snowflake to automatically ingest those logs. Snowpipe continuously monitors your S3 bucket for new files and automatically ingests them into your Snowflake tables, ensuring near real-time data availability for analytics or further processing. When logs are collected by Observability Pipelines, they are written to an S3 bucket. To set this up:
1. Configure [Log Archives](#configure-log-archives).
1. [Set up a pipeline][5] to use Datadog Archives as the log destination. Use the configuration detailed in [Set up the destination for your pipeline](#set-up-the-destination-for-your-pipeline).
1. Set up Snowpipe in Snowflake. See [Automating Snowpipe for Amazon S3][6] for instructions.

## How the destination works

### AWS Authentication

{{% observability_pipelines/aws_authentication/instructions %}}

#### Permissions

The Observability Pipelines Worker requires these policy permissions to send logs to Amazon S3:

- `s3:ListBucket`
- `s3:PutObject`
- `s3:GetObject`

### Event batching

A batch of events is flushed when one of these parameters is met. See [Destinations event batching][7] for more information.

| Maximum Events | Maximum Size (MB) | Timeout (seconds)   |
|----------------|-------------------|---------------------|
| None           | 100               | 900                 |

[1]: /logs/log_configuration/archives/
[2]: /logs/log_configuration/rehydrating/
[3]: /integrations/amazon_web_services/#setup
[4]: /observability_pipelines/configuration/explore_templates/?tab=logs#archive-logs
[5]: /observability_pipelines/configuration/set_up_pipelines/
[6]: https://docs.snowflake.com/en/user-guide/data-load-snowpipe-auto-s3
[7]: /observability_pipelines/destinations/#event-batching
[8]: /observability_pipelines/destinations/#template-syntax
[9]: /logs/log_configuration/archives/?tab=awss3#storage-class
[10]: https://aws.amazon.com/s3/storage-classes/intelligent-tiering/
[11]: https://console.aws.amazon.com/iam/
[12]: /observability_pipelines/destinations/amazon_s3/
[13]: https://app.datadoghq.com/observability-pipelines
[14]: /api/latest/observability-pipelines/
[15]: https://registry.terraform.io/providers/datadog/datadog/latest/docs/resources/observability_pipeline
[16]: /logs/explorer/archive_search/
[17]: https://app.datadoghq.com/logs/pipelines/log-forwarding
[18]: /logs/log_configuration/archives/?tab=awss3#advanced-settings
[19]: /logs/explorer/archive_search/?tab=amazons3#cloud-specific-permissions
[20]: /logs/log_configuration/archives/#synchronize-observability-pipelines-archives
[21]: /logs/explorer/archive_search/#search-observability-pipelines-archives-with-dynamic-paths
