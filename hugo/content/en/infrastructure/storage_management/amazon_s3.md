---
title: Advanced Monitoring for Amazon S3
private: true
further_reading:
    - link: "https://www.datadoghq.com/blog/datadog-storage-monitoring/"
      tag: "Blog"
      text: "Optimize and troubleshoot cloud storage at scale with Storage Monitoring"
    - link: "https://www.datadoghq.com/blog/storage-monitoring-recommendations/"
      tag: "Blog"
      text: "Reduce cloud storage costs and improve operational efficiency with Datadog Storage Monitoring"
---

Advanced S3 Monitoring collects prefix-level metrics from S3 Inventory reports and S3 access logs, so you can break down storage usage and cost by key prefix, identify cold data, and act on cost-saving recommendations. With [Cloud Cost Management][124], Advanced Monitoring also adds estimated storage costs by prefix and prefix-level storage recommendations. For what each product provides, see [Storage Costs][128].

## Setup

Set up Advanced S3 Monitoring with one of the following methods:

- **CloudFormation**: A guided in-product setup that configures the AWS integration, enables S3 Inventory on the buckets you select, and optionally enables S3 access logs. A CloudFormation stack applies the changes to your AWS account.
- **Terraform**: Use the official Datadog Storage Management Terraform module to configure inventory and access logs as code.
- **Manual**: Set up S3 inventory and the required permissions yourself in the AWS console, then register the inventory destination with Datadog.

{{< tabs >}}
{{% tab "CloudFormation" %}}

The in-product setup walks you through three steps: configuring an AWS account, selecting buckets and enabling S3 Inventory and access logs, and finishing setup. A CloudFormation stack applies the required changes in your AWS account.

To start, open the [Amazon S3 integration tile][101] and go to the **Configure** tab. In the **Advanced Monitoring** section, click **Enable buckets**.

[101]: https://app.datadoghq.com/integrations?search=s3&integrationId=amazon-s3

{{% collapse-content title="1. Configure AWS account" level="h3" expanded=false id="datadog-ui-step1" %}}

In this step, set up the Datadog AWS integration with metric and resource collection enabled.

Choose whether to configure an AWS account that is already integrated with Datadog, or to add a new one:
- **Use connected AWS account**: Select the account, then confirm that **Resource collection** and **S3 metric collection** are enabled. Advanced Monitoring uses resource collection to discover S3 buckets and their existing inventory configurations.
- **Add AWS account**: Integrate a new account with CloudFormation (recommended), Terraform, or manually. Setup creates the Datadog integration role and configures both metric and resource collection. To collect S3 access logs, enable **Deploy Log Forwarder and send S3 access logs to Datadog**.

For a list of S3-related permissions used by resource collection, see [Resource collection][102] in the AWS integration page.

[102]: /integrations/amazon-web-services/#resource-collection
{{% /collapse-content %}}

{{% collapse-content title="2. Configure Advanced S3 Monitoring" level="h3" expanded=false id="datadog-ui-step2" %}}

In this step, select the buckets to monitor, set an inventory destination, and optionally enable access logs.

<div class="alert alert-info"><strong>Source bucket</strong>: The S3 bucket you want to monitor with Advanced Monitoring. <strong>Destination bucket</strong>: The bucket that stores inventory reports. Use one per AWS region; you can reuse it across accounts.</div>

1. **Select AWS region**: Select the AWS region you want to configure. One region is configured per run; repeat the steps for each additional region.

2. **Select S3 buckets**: Choose the S3 buckets you want to monitor with Advanced Monitoring. Buckets already enabled for Advanced Monitoring are hidden. Buckets with existing S3 Inventory are pre-selected and keep their current destination.

3. **Select S3 Inventory reports destination**: For buckets without an existing inventory configuration, choose a destination bucket where daily inventory reports are delivered. You can pick an existing bucket or specify a new one. Datadog writes inventory files to the `datadog-inventories` prefix.

   **Note**: Advanced Monitoring requires CSV inventory format. The CloudFormation stack configures this for you.

4. **Configure S3 Log Forwarding (optional)**: Access logs surface cold data patterns, unusual access, and right-sizing opportunities for storage tiers. Toggle **Enable logging for selected buckets**, then:

   - Select a destination bucket for access logs. You can use the same bucket as the inventory destination.
   - If a Datadog Log Forwarder is detected in the account, it is reused. Otherwise, the CloudFormation stack deploys a new forwarder.
   - Forwarded access logs can be ingested without indexing if used only for Advanced Monitoring. See [exclusion filters][103] for details.

   <div class="alert alert-warning">Forwarding S3 access logs to Datadog incurs Log Management ingestion costs. To minimize costs, use exclusion filters so logs are ingested but not indexed if used only for Advanced Monitoring. For details, see <a href="https://www.datadoghq.com/pricing/?product=log-management">Datadog Log Management pricing</a>.</div>

5. Click **Launch CloudFormation Template**. An AWS Quick Create stack opens, pre-filled with the bucket mappings, destination prefix, integration role name, and Datadog API key, application key, and log forwarder parameters.

6. In AWS, review the stack parameters and create the stack. The stack:

   - Enables daily S3 Inventory on each selected source bucket.
   - Attaches the Advanced S3 Monitoring IAM policy, which allows Datadog to read the S3 Inventory reports from the destination buckets.
   - Adds the bucket policy to the inventory destination bucket so S3 can write inventory objects.
   - Enables S3 server access logging on selected buckets (if access logs are enabled).
   - Deploys a Datadog Log Forwarder Lambda function (if access logs are enabled and no forwarder exists).

7. Track progress in the **Deployment Status** section. After the stack completes, click **Finish setup**.

[103]: /logs/log_configuration/indexes/#exclusion-filters
{{% /collapse-content %}}

{{% collapse-content title="3. Finish setup" level="h3" expanded=false id="datadog-ui-step3" %}}

It can take up to 24 hours for the first inventory reports to be generated and for data to appear. Click **Done** to return to the Amazon S3 integration tile.

{{% /collapse-content %}}

{{% /tab %}}

{{% tab "Terraform" %}}

Use the official [Datadog Storage Management Terraform module][111] to configure S3 Inventory and forward S3 access logs. The module:

   - Configures the required permissions on the AWS integration IAM role.
   - Adds a bucket policy to allow Datadog to read inventory files from the destination bucket path.
   - Enables S3 access log collection if a Datadog Log Forwarder is already set up.

To use the example below:
- Replace `<AWS_REGION>` with your AWS region.
- Replace `<MODULE_NAME>` with a unique name for this module instance.
- Replace `<DATADOG_AWS_INTEGRATION_ROLE_NAME>` with the name of your Datadog AWS integration IAM role.
- Replace `<SOURCE_BUCKET_1>`, `<SOURCE_BUCKET_2>`, and so on with the names of the buckets to monitor.
- Replace `<DESTINATION_BUCKET_NAME>` with the name of the bucket that receives your inventory files.
- Replace `<DATADOG_FORWARDER_FUNCTION_NAME>` with the name of your Datadog Forwarder Lambda function (only required if enabling access logs).

For more options, see the [module documentation][111].

```hcl
provider "aws" {
  region = "<AWS_REGION>"
}

provider "datadog" {
  # Configure with environment variables:
  #   DD_API_KEY, DD_APP_KEY, DD_SITE
}

module "datadog_storage_management" {
  source = "DataDog/storage-management-datadog/aws"

  name                              = "<MODULE_NAME>"
  datadog_aws_integration_role_name = "<DATADOG_AWS_INTEGRATION_ROLE_NAME>"
  source_bucket_names               = ["<SOURCE_BUCKET_1>", "<SOURCE_BUCKET_2>"]
  destination_bucket_name           = "<DESTINATION_BUCKET_NAME>"

  # Prefix within the destination bucket where inventory files are written.
  # Defaults to "datadog-inventories/". The module keeps the inventory
  # configuration, bucket policy, and IAM permissions consistent with this
  # value. Datadog recommends to use the default value.
  # destination_prefix = "datadog-inventories/"

  # Bucket policy: "none", "create", or "merge" (default)
  destination_bucket_policy_management = "merge"

  # Optional: Enable S3 access logs for prefix-level request and latency metrics
  enable_access_logging           = true
  datadog_forwarder_function_name = "<DATADOG_FORWARDER_FUNCTION_NAME>"
}
```

After enabling S3 Inventory, it can take up to 24 hours for the first inventory reports to be generated. To verify that inventories are being generated, go to your destination bucket in the AWS console and confirm that inventory files appear in the destination prefix you specified.

After you confirm inventory files are present, verify Advanced Monitoring is enabled on your buckets. Open the [Amazon S3 integration tile][112], go to the **Configure** tab, and click **Settings** in the **Advanced Monitoring** section. Confirm that your buckets are listed.

[111]: https://registry.terraform.io/modules/DataDog/storage-management-datadog/aws/latest
[112]: https://app.datadoghq.com/integrations?search=s3&integrationId=amazon-s3

{{% /tab %}}

{{% tab "Manual" %}}

To manually set up the required [Amazon S3 Inventory][206] and related configuration, follow these steps:

[206]: https://docs.aws.amazon.com/AmazonS3/latest/userguide/configure-inventory.html

{{% collapse-content title="1. Create a destination bucket" level="h3" expanded=false id="manual-setup-step1" %}}

1. [Create an S3 bucket][201] to store your inventory files. This bucket acts as the central location for inventory reports.
   **Note**: Use only one destination bucket for all inventory files generated in an AWS account.
2. Decide on the destination prefix within the bucket where inventory files are written. The standard prefix is `datadog-inventories/`, which is also the default if you leave the value empty. To read inventory reports from the entire bucket, set the value to `/`. You can use a custom prefix, but you must use the same value in subsequent steps: the S3 Inventory configuration, the destination bucket policy, the integration role permissions, and the API registration call. Mismatched prefixes prevent Datadog from reading your inventory files.

[201]: https://console.aws.amazon.com/s3/bucket/create
{{% /collapse-content %}}

{{% collapse-content title="2. Configure the bucket and integration role policies" level="h3" expanded=false id="manual-setup-step2" %}}

1. Confirm the Datadog AWS integration role **in the AWS account that owns the destination bucket** has `s3:GetObject` and `s3:ListBucket` permissions on the destination bucket. These permissions allow Datadog to read the generated inventory files. That account must be integrated with Datadog.

   **Note**: If source buckets in other AWS accounts deliver inventory reports to a central destination bucket, Datadog reads every report with the integration role of the destination bucket's account. The integration roles in the source accounts do not need access to the destination bucket.

2. Confirm the destination bucket policy allows S3 to write inventory files to your destination bucket.

      Example bucket policy:
      ```json
      {
        "Sid": "AllowS3InventoryWriteFromAccountBuckets",
        "Effect": "Allow",
        "Principal": { "Service": "s3.amazonaws.com" },
        "Action": "s3:PutObject",
        "Resource": "arn:aws:s3:::<DESTINATION_BUCKET>/<DESTINATION_PREFIX>/*",
        "Condition": {
          "ArnLike": {
            "aws:SourceArn": "arn:aws:s3:::*"
          },
          "StringEquals": {
            "aws:SourceAccount": "<ACCOUNT_ID>",
            "s3:x-amz-acl": "bucket-owner-full-control"
          }
        }
      }
      ```

3. Follow the steps in the [Amazon S3 User Guide][202] to add a bucket policy to your destination bucket that allows Amazon S3 to write inventory objects (`s3:PutObject`) from your source bucket or buckets.

[202]: https://docs.aws.amazon.com/AmazonS3/latest/userguide/add-bucket-policy.html
{{% /collapse-content %}}

{{% collapse-content title="3. Configure inventory generation" level="h3" expanded=false id="manual-setup-step3" %}}

For each bucket you want to monitor:
1. Go to the [Amazon S3 buckets page][203] in the AWS console, and select the bucket.
2. Go to the bucket's **Management** tab.
3. Click **Create inventory configuration**.
4. Configure the following settings:
   - Set a configuration name
   - (Optional) Specify a source bucket prefix
   - **Object versions**: Datadog recommends selecting **Include all versions** (required to see non-current version metrics)

     {{< img src="integrations/guide/storage_monitoring/all-versions.png" alt="S3 Inventory configuration with Include all versions selected" responsive="true">}}
   - **Destination**: Select the common destination bucket for inventory files in your AWS account. For example, if the bucket is named `destination-bucket`, enter `s3://destination-bucket`

      **Note**: Add the destination prefix you chose when you created the destination bucket. Use the same value that you register with Datadog in the post-setup step.
   - **Frequency**: Datadog recommends choosing **Daily**. This setting determines how often your prefix-level metrics are updated in Datadog
   - **Output format**: CSV
   - **Status**: Enabled
   - **Server-side encryption**: Don't specify an encryption key
   - Select all the available **Additional metadata fields**. Minimally, the following fields are required:

     {{< img src="integrations/guide/storage_monitoring/metadata.png" alt="Additional metadata fields. Size, Last modified, Multipart upload, Replication status, Encryption, Object ACL, Storage class, Intelligent-Tiering: Access tier, ETag, and Checksum function are all selected. Bucket key status, Object owner, and All Object Lock configurations are unselected" responsive="true">}}

**Note**: Review [Amazon S3 pricing][204] for costs related to inventory generation.

[203]: https://console.aws.amazon.com/s3/buckets
[204]: https://aws.amazon.com/s3/pricing/
{{% /collapse-content %}}

{{% collapse-content title="4. Enable S3 access logs (optional)" level="h3" expanded=false id="manual-setup-step4" %}}

To get prefix-level access metrics including request counts, server-side latency, and cold data identification, enable S3 server access logging on your source buckets and forward those logs to Datadog. For step-by-step instructions, see [Enable S3 access logs][208] on this page.

<div class="alert alert-warning">Forwarding S3 access logs to Datadog incurs Log Management ingestion costs. To minimize costs, use exclusion filters so logs are ingested but not indexed if used only for Advanced Monitoring. For details, see <a href="https://www.datadoghq.com/pricing/?product=log-management">Datadog Log Management pricing</a>.</div>

[208]: /integrations/amazon-s3/#enable-s3-access-logs
{{% /collapse-content %}}

### Post-setup steps

After inventory files begin appearing in the destination bucket, register it with Datadog by calling the [Enable Storage Management for a bucket][209] endpoint:

```bash
curl -X PUT "https://api.${DD_SITE}/api/v2/cloudinventoryservice/syncconfigs" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  -d '{
    "data": {
      "id": "aws",
      "type": "cloud_provider",
      "attributes": {
        "aws": {
          "aws_account_id": "<DESTINATION_ACCOUNT_ID>",
          "destination_bucket_name": "<DESTINATION_BUCKET_NAME>",
          "destination_bucket_region": "<DESTINATION_BUCKET_REGION>",
          "destination_prefix": "<DESTINATION_PREFIX>"
        }
      }
    }
  }'
```

To use the example above:
- Replace `<DESTINATION_ACCOUNT_ID>` with the 12-digit ID of the AWS account that owns the destination bucket. In cross-account setups, this is not the source buckets' account.
- Replace `<DESTINATION_BUCKET_NAME>` with the name of the destination bucket holding inventory reports.
- Replace `<DESTINATION_BUCKET_REGION>` with the AWS region of the destination bucket.
- Replace `<DESTINATION_PREFIX>` with the prefix in the destination bucket where your S3 Inventory reports are written, for example `datadog-inventories/`. This must match the prefix in your S3 Inventory configuration. To read inventory reports from the entire bucket, set the value to `/`. Leaving the value empty does not read from the entire bucket; it defaults to `datadog-inventories/`.

A `200` response confirms Advanced Monitoring is enabled for the destination bucket.

[209]: /api/latest/storage-management/#enable-storage-management-for-a-bucket

{{% /tab %}}

{{< /tabs >}}

### Validation

To verify your setup:
1. Wait for the first inventory report to generate (up to 24 hours for daily inventories).
2. Open the [Amazon S3 integration tile][121], go to the **Configure** tab, and click **Settings** in the **Advanced Monitoring** section. Confirm that the buckets you configured appear in the bucket table when **Monitored Buckets** is selected.



### Best practices

Follow these best practices to optimize your Advanced S3 Monitoring setup:
- **Configure lifecycle policies for inventory destination buckets**: S3 Inventory reports are generated daily and stored in your destination bucket. To prevent old inventory files from accumulating and incurring storage costs, add a lifecycle policy to automatically delete inventory reports older than three days.

- **Configure lifecycle policies for S3 access logs**: If you have enabled S3 access logs for prefix-level request metrics, the raw log files accumulate in your destination bucket. After these logs are forwarded to Datadog, the raw files are no longer needed for Advanced Monitoring. To automatically delete access log files after forwarding to Datadog, add a lifecycle rule.

  **Note**: Before enabling automatic deletion, verify that there are no compliance or audit requirements in your organization that mandate retaining raw S3 access logs for a specific period.

- **Create exclusion filters for S3 access logs**: If S3 access logs are forwarded to Datadog only for Advanced Monitoring and don't need to be indexed for search or analytics, add an [exclusion filter][122] to keep them out of indexed log volume.

### Troubleshooting

If you don't see data for buckets you set up for Advanced Monitoring, open the [Amazon S3 integration tile][126], go to the **Configure** tab, and click **Settings** in the **Advanced Monitoring** section. The Settings page shows all configured buckets, their inventory and logging status, and any configuration errors, along with steps to fix them.
If you have any questions, [contact Datadog][123].

## Identify and act on cost savings with Bits Chat

{{< callout url="https://docs.google.com/forms/d/e/1FAIpQLScbFjbJecpVV-DgJNBt2O205KtaWlD_q6ajThIEX9vTGz6ebA/viewform?usp=publish-editor" >}}
Bits Chat for Advanced S3 Monitoring is in Preview. To try this skill, request access.
{{< /callout >}} 


FinOps and engineering teams can use Bits Chat and Advanced S3 Monitoring to identify S3 cost savings opportunities, generate reports in Datadog Notebooks, and implement recommended changes. To use Bits Chat with Advanced Monitoring, enable the `storage` skill in the Bits Chat settings.

With the `storage` skill enabled for Bits Chat, you can:

- **Find the biggest savings opportunities**: Ask natural language questions to surface the highest-impact prefixes, storage classes, or buckets where lifecycle changes would reduce costs the most.
- **Create reports through Notebooks**: Generate a Datadog Notebook summarizing findings, estimated savings, and recommended actions for your team to review and share.
- **Implement changes**: Get step-by-step guidance with [Bits Code][127] to apply lifecycle policies, transition objects to cheaper storage tiers, or expire non-current versions in the prefixes with the highest savings potential.


## Visualize granular S3 usage with inventory metrics

An out-of-the-box [S3 dashboard template][125] is available to help you visualize the following metrics. You can clone and customize it to fit your needs.

| Metric name                                            | Notable tags                                                                                  | Description                                                                                                                                    |
|--------------------------------------------------------|-----------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------|
| `aws.s3.inventory.total_prefix_size`                   | `bucketname`, `prefix`, `region`, `storagetype`, `extension`, `delete_marker`, `is_latest`    | Total amount of data, in bytes, stored in a prefix.                                                                                            |
| `aws.s3.inventory.average_prefix_size`                 | `bucketname`, `prefix`, `region`                                                              | Average object size, in bytes, for objects in a prefix.                                                                                        |
| `aws.s3.inventory.prefix_object_count`                 | `bucketname`, `prefix`, `region`, `storagetype`, `extension`, `delete_marker`, `is_latest`    | The total number of objects stored in a prefix.                                                                                                |
| `aws.s3.inventory.prefix_object_count.levels`          | `bucketname`, `prefixN*`, `region`, `storagetype`, `extension`, `delete_marker`               | Object counts aggregated to hierarchical prefix levels, used for treemap visualizations.                                                       |
| `aws.s3.inventory.total_prefix_size.levels`            | `bucketname`, `prefixN*`, `region`, `storagetype`, `extension`, `delete_marker`               | Prefix size aggregated to hierarchical prefix levels, used for treemap visualizations.                                                         |
| `aws.s3.inventory.prefix_age_days`                     | `bucketname`, `prefix`, `region`                                                              | Age, in days, of the oldest object in the bucket or prefix.                                                                                    |
| `aws.s3.inventory.prefix_small_file_size`              | `bucketname`, `prefix`, `region`, `storagetype`                                               | Total size, in bytes, of objects smaller than 128 KB in a prefix. Helps identify overhead costs on storage tiers like Glacier and Standard-IA.   |
| `aws.s3.inventory.prefix_small_file_count`             | `bucketname`, `prefix`, `region`, `storagetype`                                               | Number of objects smaller than 128 KB in a prefix. Helps identify overhead costs on storage tiers like Glacier and Standard-IA.                   |
| `aws.s3.inventory.access_logs.total_requests_by_method` | `bucketname`, `prefix`, `region`, `method`                                                    | Total number of requests for objects in a prefix, optionally split by request method (for example, GET or PUT). Requires S3 access logs in Datadog.   |
| `aws.s3.inventory.access_logs.request_latency_by_method` | `bucketname`, `prefix`, `region`, `method`                                                    | Server response time for requests in a prefix, optionally split by request method. Requires S3 access logs in Datadog.                          |

  *`prefixN` refers to prefix levels such as `prefix0`, `prefix1`, `prefix2`, and so on.

  **Note:** Use the right metric for the question you're answering:
  - `aws.s3.inventory.prefix_object_count` and `aws.s3.inventory.total_prefix_size` (with the `prefix` tag) include everything inside a folder and all its subfolders. Use these when you want the total count or size for a specific folder (for example, "how much is in `logs/2024/`?").
  - `aws.s3.inventory.prefix_object_count.levels` and `aws.s3.inventory.total_prefix_size.levels` (with `prefix1`, `prefix2`, `prefix3`, and so on) count or size objects only at that exact depth. Use these when you want to build a treemap or compare folder sizes across levels (for example, "which top-level folders are the biggest?").

  **Note:** For the most accurate monitoring and visualization, include all object versions to see non-current object recommendations or metrics.


## Act on optimizations with Advanced S3 Monitoring recommendations

With [Cloud Cost Management][124], Advanced Monitoring adds prefix-level recommendations for reducing S3 storage costs to [Cloud Cost Recommendations][129], and you can track actual savings from optimizations. Potential savings are estimated using AWS list prices. To open them, click **View cost optimization recs in CCM** in the **Advanced Monitoring** section of the Amazon S3 integration tile.

Recommendations run daily and refresh automatically.

### Prerequisites
To see recommendations:
- Set up [Cloud Cost Management][124] for AWS.
- Configure S3 buckets for Advanced Monitoring by following the steps in the [Setup](#setup) section.
- To see recommendations for moving infrequently accessed data to cheaper tiers by prefix, enable and forward S3 access logs to Datadog (Datadog Log Management fees apply).
- To see recommendations for identifying non-current versions in prefixes, include "All versions" as part of the S3 Inventory configuration.

### Available recommendations
- Transition S3 objects to Infrequent Access by Prefix
- Transition old Standard-class data
- Clean up old versions to reduce storage costs
- Reduce small file count to reduce storage costs

For the full list of storage recommendations and their prerequisites, see [Cloud Cost Recommendations][129].

[123]: mailto:storage-monitoring@datadoghq.com
[121]: https://app.datadoghq.com/integrations?search=s3&integrationId=amazon-s3
[122]: /logs/log_configuration/indexes/#exclusion-filters
[124]: /cloud_cost_management/
[125]: https://app.datadoghq.com/dash/integration/32296/storage-management-for-amazon-s3
[126]: https://app.datadoghq.com/integrations?search=s3&integrationId=amazon-s3
[127]: /bits_ai/bits_code/
[128]: /cloud_cost_management/storage_costs/
[129]: /cloud_cost_management/recommendations/
