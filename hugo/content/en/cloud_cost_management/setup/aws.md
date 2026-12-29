---
title: AWS
aliases:
- /integrations/awsbilling/
- /cloud_cost_management/aws/
further_reading:
- link: "/cloud_cost_management/"
  tag: "Documentation"
  text: "Cloud Cost Management"
- link: "/cloud_cost_management/azure"
  tag: "Documentation"
  text: "Gain insights into your Azure bill"
- link: "/cloud_cost_management/google_cloud"
  tag: "Documentation"
  text: "Gain insights into your Google Cloud bill"
- link: "/cloud_cost_management/oracle"
  tag: "Documentation"
  text: "Gain insights into your Oracle bill"
---


## Overview

To set up Cloud Cost Management in Datadog, you need:
1. An AWS account with billing access
2. The AWS integration installed in Datadog
3. A Cost and Usage Report (follow the steps below to create one)

## Setup

You can set up using the [API][21], [Terraform][22], the **Set up with AI Agent** guided flow, or directly in Datadog by following the instructions below.

### Configure the AWS integration

Navigate to [Setup & Configuration][7], add an AWS account and follow the steps to configure the AWS integration.

**Note**: Datadog recommends configuring a Cost and Usage Report from an [AWS **management account**][2], not a delegated administrator account, for cost visibility into related **member accounts**. A delegated administrator account cannot discover other member accounts.

If you send a Cost and Usage Report from an AWS **member account**, ensure that you have selected the following options in your **management account's** [preferences][3]:
- {{< ui >}}Linked Account Access{{< /ui >}}
- {{< ui >}}Linked Account Refunds and Credits{{< /ui >}}
- {{< ui >}}Linked Account Discounts{{< /ui >}}

These settings ensure complete cost accuracy by allowing periodic cost calculations against the AWS Cost Explorer.

{{< tabs >}}

{{% tab "CloudFormation" %}}

{{< img src="cloud_cost/setup/aws_cloudformation_setup_2.png" alt="Cloud Cost Management setup form in CloudFormation mode" style="width:100%" >}}

### Select the resources to create

The CloudFormation stack can be configured in three ways depending on your existing AWS resources:

* **New setup**: Select {{< ui >}}Create Cost and Usage Report{{< /ui >}} to create both the report and its S3 bucket
* **Existing bucket**: Select {{< ui >}}Create Cost and Usage Report{{< /ui >}} and unselect {{< ui >}}Create S3 Bucket{{< /ui >}} to use an existing S3 bucket
* **Existing report**: Unselect {{< ui >}}Create Cost and Usage Report{{< /ui >}} to import an existing Cost and Usage Report

### Configure the Cost and Usage Report settings

If using an existing Cost and Usage Report 2.0 and bucket, select your report from the {{< ui >}}Data Export{{< /ui >}} field and continue to the next step.

{{< img src="cloud_cost/setup/aws_data_export_selector.png" alt="CCM Setup Page with Create Cost and Usage Report and Create S3 Bucket unselected, showing the Data Export selector used to select an existing export" style="width:100%" >}}

Otherwise, enter the following details for your Cost and Usage Report:

* {{< ui >}}Report Content{{< /ui >}}: The version of your Cost and Usage Report (Legacy CUR or CUR 2.0). Optionally include additional columns:
  * {{< ui >}}Capacity reservation data{{< /ui >}}: Gain visibility into reserved instances and Savings Plans.
  * {{< ui >}}IAM principal data{{< /ui >}}: Attribute costs by user and role for Amazon Bedrock.
* {{< ui >}}Bucket Name{{< /ui >}}: The S3 bucket name where the report files are stored.
* {{< ui >}}Bucket Region{{< /ui >}}: The AWS [region code][100] of the region containing your S3 bucket. For example, `us-east-1`.
* {{< ui >}}Export Path Prefix{{< /ui >}}: The S3 path prefix where report files are stored.
  * **Note:** The following prefix formats are not supported: empty, starting with `/` (such as `/` or `/cost`), or ending with `/` (such as `cost/`). Prefixes containing `/` in the middle are supported (such as `cost/hourly`).
* {{< ui >}}Export Name{{< /ui >}}: The name of your Cost and Usage Report.

**Note**:
- These values either locate your existing Cost and Usage Report, or define the settings for newly created resources.
- It may take between 48 and 72 hours for all available data to populate in your Datadog organization after a complete Cost and Usage Report is generated. If 72 hours have passed and the data has still not yet populated, contact [Datadog Support][101].

[100]: https://docs.aws.amazon.com/global-infrastructure/latest/regions/aws-regions.html
[101]: /help/

{{% /tab %}}

{{% tab "Terraform" %}}

{{< img src="cloud_cost/setup/aws_terraform_setup_2.png" alt="CCM setup page with the Terraform option selected, showing Step 1 expanded to configure Cost and Usage Report settings including bucket name, region, and export details" style="width:100%" >}}

### Select the resources to create

The Terraform configuration supports three setups depending on your existing AWS resources:

* **New setup**: Select {{< ui >}}Create Cost and Usage Report{{< /ui >}} to create both the report and its S3 bucket
* **Existing bucket**: Select {{< ui >}}Create Cost and Usage Report{{< /ui >}} and unselect {{< ui >}}Create S3 Bucket{{< /ui >}} to use an existing S3 bucket
* **Existing bucket and report**: Unselect {{< ui >}}Create Cost and Usage Report{{< /ui >}} and {{< ui >}}Create S3 Bucket{{< /ui >}} to use an existing report and S3 bucket

**Note**: If using an existing bucket, verify that AWS has permission to write CURs to it. If not, you may need to update your bucket's policy.

### Configure the Cost and Usage Report settings

If using an existing Cost and Usage Report 2.0 and bucket, select your report from the {{< ui >}}Data Export{{< /ui >}} field and continue to the next step.

{{< img src="cloud_cost/setup/aws_data_export_selector.png" alt="CCM Setup Page with Create Cost and Usage Report and Create S3 Bucket unselected, showing the Data Export selector used to select an existing export" style="width:100%" >}}

Otherwise, enter the following details for your Cost and Usage Report:

* {{< ui >}}Report Content{{< /ui >}}: The version of your Cost and Usage Report (Legacy CUR or CUR 2.0). Optionally include additional columns:
  * {{< ui >}}Capacity reservation data{{< /ui >}}: Gain visibility into reserved instances and Savings Plans.
  * {{< ui >}}IAM principal data{{< /ui >}}: Attribute costs by user and role for Amazon Bedrock.
* {{< ui >}}Bucket Name{{< /ui >}}: The S3 bucket name where the report files are stored.
* {{< ui >}}Bucket Region{{< /ui >}}: The AWS [region code][100] of the region containing your S3 bucket. For example, `us-east-1`.
* {{< ui >}}Export Path Prefix{{< /ui >}}: The S3 path prefix where report files are stored.
  * **Note:** The following prefix formats are not supported: empty, starting with `/` (such as `/` or `/cost`), or ending with `/` (such as `cost/`). Prefixes containing `/` in the middle are supported (such as `cost/hourly`).
* {{< ui >}}Export Name{{< /ui >}}: The name of your Cost and Usage Report.

**Note**:
- These values either locate your existing Cost and Usage Report, or define the settings for newly created resources.
- It may take between 48 and 72 hours for all available data to populate in your Datadog organization after a complete Cost and Usage Report is generated. If 72 hours have passed and the data has still not yet populated, contact [Datadog Support][101].

[100]: https://docs.aws.amazon.com/global-infrastructure/latest/regions/aws-regions.html
[101]: /help/

### Copy generated Terraform HCL and apply changes

In the CCM Terraform setup UI, follow the instructions in the {{< ui >}}Apply Terraform Configuration{{< /ui >}} step. Resolve any issues that appear while running `terraform plan` or `terraform apply` before returning to CCM to confirm account creation.

{{% /tab %}}

{{% tab "Manual" %}}

{{< img src="cloud_cost/setup/aws_manual_setup.png" alt="Cloud Cost Management setup form in manual mode" style="width:100%" >}}

### Prerequisite: generate a Cost and Usage Report

Create either a [Cost and Usage Report 2.0][202] or a [Legacy Cost and Usage Report][201] in AWS under the {{< ui >}}Data Exports{{< /ui >}} section.

Select the following content options:

* Export type: {{< ui >}}CUR 2.0 export{{< /ui >}} or {{< ui >}}Legacy CUR export{{< /ui >}}
* {{< ui >}}Include resource IDs{{< /ui >}}
* {{< ui >}}Split cost allocation data{{< /ui >}} (Enables ECS Cost Allocation. You must also opt in to [AWS Split Cost Allocation][210] in Cost Explorer preferences).
* {{< ui >}}Refresh automatically{{< /ui >}}
* Optional: Enable {{< ui >}}IAM Principal Allocation Data{{< /ui >}} for granular user-level IAM Principal Bedrock Cost Allocation.

Select the following delivery options:

* Time granularity: {{< ui >}}Hourly{{< /ui >}}
* Report versioning: {{< ui >}}Create new report version{{< /ui >}}
* Compression type: {{< ui >}}GZIP{{< /ui >}} or {{< ui >}}Parquet{{< /ui >}}

**Note**: Datadog only supports one Cost and Usage Report per member account.

### Locate the Cost and Usage Report

If you have navigated away from the report that you created in the prerequisites section, follow AWS documentation to [view your Data Exports][204]. Select the CUR export that you created, then select {{< ui >}}Edit{{< /ui >}} to see the details of the export.

To enable Datadog to locate the Cost and Usage Report, complete the fields with their corresponding details:

* {{< ui >}}Bucket Name{{< /ui >}}: This is the name of the S3 bucket in the Data export storage settings section.
* {{< ui >}}Bucket Region{{< /ui >}}: This is the region your bucket is located. For example, `us-east-1`.
* {{< ui >}}Export Path Prefix{{< /ui >}}: This is the S3 path prefix in the Data export storage settings section.
  * **Note:** The following prefix formats are not supported: empty, starting with `/` (such as `/` or `/cost`), or ending with `/` (such as `cost/`). Prefixes containing `/` in the middle are supported (such as `cost/hourly`).
* {{< ui >}}Export Name{{< /ui >}}: This is the Export name in the Export name section.

**Note**: Datadog only supports Cost and Usage Reports (CURs) generated by AWS. Do not modify or move the files generated by AWS, or attempt to provide access to files generated by a third party.

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">The AWS Cost and Usage Reports endpoint is used to validate the above fields against the CUR export in your S3 bucket. This endpoint is not FIPS validated.</div>
{{< /site-region >}}

### Configure access to the Cost and Usage Report

[Create a policy][205] in AWS to ensure Datadog has permissions to access the CUR and the S3 bucket it is stored in. Use the following JSON:

{{< code-block lang="yaml" collapsible="true" >}}
{
  "Version": "2012-10-17",
  "Statement": [
      {
          "Sid": "DDCloudCostReadBucket",
          "Effect": "Allow",
          "Action": [
              "s3:ListBucket"
          ],
          "Resource": "arn:aws:s3:::BUCKETNAME"
      },
      {
          "Sid": "DDCloudCostGetBill",
          "Effect": "Allow",
          "Action": [
              "s3:GetObject"
          ],
          "Resource": "arn:aws:s3:::BUCKETNAME/REPORT_PREFIX/REPORT_NAME/*"
      },
      {
          "Sid": "DDCloudCostCheckAccuracy",
          "Effect": "Allow",
          "Action": [
              "ce:Get*"
          ],
          "Resource": "*"
      },
      {
          "Sid": "DDCloudCostListCURs",
          "Action": [
              "cur:DescribeReportDefinitions",
              "bcm-data-exports:GetExport",
              "bcm-data-exports:ListExports"
          ],
          "Effect": "Allow",
          "Resource": "*"
      },
      {
          "Sid": "DDCloudCostListOrganizations",
          "Action": [
              "organizations:Describe*",
              "organizations:List*"
          ],
          "Effect": "Allow",
          "Resource": "*"
      }
  ]
}
{{< /code-block >}}

**Note**: Make note of the name you created for this policy for next steps.

### Attach the policy to the Datadog integration role

Attach the new S3 policy to the Datadog integration role.

1. Navigate to {{< ui >}}Roles{{< /ui >}} in the AWS IAM console.
2. Locate the role used by the Datadog integration. By default it is named **DatadogIntegrationRole**, but the name may vary if your organization has renamed it. Click the role name to open the role summary page.
3. Click {{< ui >}}Attach policies{{< /ui >}}.
4. Enter the name of the S3 bucket policy created above.
5. Click {{< ui >}}Attach policy{{< /ui >}}.

**Note**: It may take between 48 and 72 hours for all available data to populate in your Datadog organization after a complete Cost and Usage Report is generated. If 72 hours have passed and the data has still not yet populated, contact [Datadog Support][18].

[201]: https://docs.aws.amazon.com/cur/latest/userguide/dataexports-create-legacy.html
[202]: https://docs.aws.amazon.com/cur/latest/userguide/dataexports-create-standard.html
[204]: https://docs.aws.amazon.com/cur/latest/userguide/dataexports-view.html
[205]: https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_create-console.html
[210]: https://docs.aws.amazon.com/cur/latest/userguide/enabling-split-cost-allocation-data.html

{{% /tab %}}

{{% tab "AI Agent" %}}

The **Set up with AI Agent** flow creates or imports a Cost and Usage Report and generates Terraform for you to review before applying. Datadog provides a setup prompt that you run in your own coding agent, such as Claude Code or Cursor.

### Prerequisites

- An AWS account already connected to Datadog through a role-based integration. Accounts that authenticate with an access key pair are not supported, because the report read policy must attach to an IAM role.
- The **AWS Configurations Manage** permission.
- A coding agent installed locally. Datadog provides instructions for Claude Code and Cursor.

### Start the flow in Datadog

1. Navigate to [Setup & Configuration][300], find {{< ui >}}Amazon Web Services{{< /ui >}}, and click {{< ui >}}Add Account{{< /ui >}}.
2. Select {{< ui >}}Set up with AI agent{{< /ui >}}. Datadog generates a managed API key and application key for the session.
3. Start your agent:
    - **Claude Code**: Copy the generated command and run it in your terminal.
    - **Cursor**: Click {{< ui >}}Open in Cursor{{< /ui >}} to download your credentials and open Cursor with the prompt prefilled.
4. Leave the Datadog setup page open while the agent works. After Datadog detects your new configuration, the {{< ui >}}Waiting for agent{{< /ui >}} button changes to {{< ui >}}Setup complete{{< /ui >}}. Click it to finish.

### Complete the setup with the agent

1. Choose a Cost and Usage Report format:
    - **CUR 2.0**: Recommended and selected by default for new reports.
    - **Legacy CUR**: Available for an existing legacy report or as a fallback.
2. Select the resources to create. The flow checks for an existing Cost and Usage Report before creating a new one. You can:
    - Create a Cost and Usage Report and its S3 bucket
    - Use an existing report and S3 bucket
3. Review the generated Terraform configuration, then apply it to finish setting up the account.

[300]: https://app.datadoghq.com/cost/setup

{{% /tab %}}

{{< /tabs >}}

#### Permissions for AWS Cost Optimization Hub recommendations

Cloud Cost Management generates some [recommendations][30] from data sourced from [AWS Cost Optimization Hub][31]. For Datadog to receive these recommendations, the Datadog AWS integration IAM role must include the following permissions:

- `cost-optimization-hub:GetRecommendation`
- `cost-optimization-hub:ListRecommendations`

These permissions are part of the default AWS integration IAM policy. If you configured the AWS integration recently with the [CloudFormation or Terraform templates][32], you have these permissions already.

If you set up the AWS integration before these permissions were added to the default policy, update your IAM policy to include them. For the current policy, see the [Amazon Web Services integration][32] documentation.

### Account filtering

Use Account Filtering to control which AWS member accounts to pull into Cloud Cost Management. Filtering out accounts does not incur additional Datadog costs.

Using Account Filtering requires an AWS management account. You can configure account filters after an account has been configured in Cloud Cost Management.

**Note:** Account filters are not supported for tag search.

#### Configure account filters for an existing account

Navigate to [**Cloud Cost** > **Settings**, select **Accounts**][17], and then click {{< ui >}}Manage Account{{< /ui >}} for the management account you want to filter.

{{< img src="cloud_cost/account_filtering/manage_account.png" alt="Manage Account button on account card" style="width:100%;" >}}

Click {{< ui >}}Billing dataset{{< /ui >}} to access the Account Filtering UI.

{{< img src="cloud_cost/account_filtering/account_filtering.png" alt="Account Filtering UI to filter AWS member accounts" style="width:100%;" >}}

### Migrate to CUR 2.0

To migrate a Legacy CUR account to CUR 2.0, navigate to [**Cloud Cost** > **Settings**, select **Accounts**][17], click {{< ui >}}Migrate to CUR 2.0{{< /ui >}} on the Legacy CUR account, and follow the CUR 2.0 setup. Your cost data has no gaps or duplicate costs during the migration. Cloud Cost Management keeps showing Legacy CUR data until CUR 2.0 data is available, then progressively replaces it with CUR 2.0 data.

**Note**: The {{< ui >}}Migrate to CUR 2.0{{< /ui >}} button only appears if the Legacy CUR account is active and no CUR 2.0 account exists for the same AWS account.

{{< img src="cloud_cost/setup/aws_migrate_to_cur2.png" alt="Migrate to CUR 2.0 button on a Legacy CUR account card" style="width:100%;" >}}

#### Migrate with Terraform

Migrating with Terraform requires version 4.34.0 or later of the Datadog provider, Terraform 1.7 or later, and a CUR 2.0 export that the Datadog integration role can read.

1. Find the Legacy CUR account ID: run `terraform state show datadog_aws_cur_config.<RESOURCE_NAME>` and copy the `id` value from the output.
2. Replace the `datadog_aws_cur_config` resource with a `removed` block so that Terraform stops managing the Legacy CUR account without deleting it.
3. Add a [`datadog_integration_aws_account_ccm_config`][34] resource for the CUR 2.0 export, and set `migrate_from_cloud_account_id` to the Legacy CUR account ID from step 1.
4. Run `terraform apply` to start the migration.

The following example shows the configuration after these steps:

```hcl
removed {
  from = datadog_aws_cur_config.legacy
  lifecycle {
    destroy = false
  }
}

data "datadog_integration_aws_account" "main" {
  aws_account_id = "<AWS_ACCOUNT_ID>"
}

resource "datadog_integration_aws_account_ccm_config" "cur2" {
  aws_account_config_id         = data.datadog_integration_aws_account.main.id
  migrate_from_cloud_account_id = <LEGACY_CUR_ACCOUNT_ID>

  ccm_config {
    data_export_configs {
      report_name   = "<CUR_2.0_EXPORT_NAME>"
      report_prefix = "<EXPORT_PATH_PREFIX>"
      report_type   = "CUR2.0"
      bucket_name   = "<BUCKET_NAME>"
      bucket_region = "<BUCKET_REGION>"
    }
  }
}
```

#### Update Terraform after migrating in Datadog

If your configuration still has the `datadog_aws_cur_config` resource after you migrate the account in Datadog, `terraform apply` fails with an error like the following:

```text
AWS account <AWS_ACCOUNT_ID> was migrated to CUR 2.0, so its legacy CUR config can't be created again.
```

Updating your configuration requires version 4.20.0 or later of the Datadog provider and Terraform 1.7 or later.

1. Replace the `datadog_aws_cur_config` resource with a `removed` block.
2. Add a `datadog_integration_aws_account_ccm_config` resource with the account's CUR 2.0 export settings, and an `import` block for it.
3. Run `terraform plan` and confirm that it only imports the CUR 2.0 configuration and removes the Legacy CUR resource from state. Then run `terraform apply`.

The following example shows the configuration after these steps:

```hcl
removed {
  from = datadog_aws_cur_config.legacy
  lifecycle {
    destroy = false
  }
}

data "datadog_integration_aws_account" "main" {
  aws_account_id = "<AWS_ACCOUNT_ID>"
}

import {
  to = datadog_integration_aws_account_ccm_config.cur2
  id = data.datadog_integration_aws_account.main.id
}

resource "datadog_integration_aws_account_ccm_config" "cur2" {
  aws_account_config_id = data.datadog_integration_aws_account.main.id

  ccm_config {
    data_export_configs {
      report_name   = "<CUR_2.0_EXPORT_NAME>"
      report_prefix = "<EXPORT_PATH_PREFIX>"
      report_type   = "CUR2.0"
      bucket_name   = "<BUCKET_NAME>"
      bucket_region = "<BUCKET_REGION>"
    }
  }
}
```

### Getting historical data

If you configure a Cost and Usage Report that already has historical data available in S3, Datadog automatically ingests up to 15 months of historical cost data.

If your newly configured report does not have historical data, you can request a backfill from AWS:

To request a backfill of historical AWS cost data:

1. [Open an AWS support case][20] and request a backfill of your cost data.
2. Include the **report name** and the **desired billing period** in your request.
3. Wait for AWS to process the backfill request.

When the data is backfilled by AWS, Datadog automatically ingests the data within 24 hours.

AWS cannot backfill cost data that predates your AWS account or reflects a previous AWS Organizations structure.

For more information, see the [AWS Cost and Usage Reports troubleshooting guide][20].

## Cost types

Visualize your ingested data using out-of-the-box cost types. The cost types differ mainly in how they report on discount rates, savings plans and reservations.

### On-demand
**On-demand** costs represent the cost of usage at the public, on-demand rate published by AWS. This excludes all savings plans, reservations, discounts, taxes, and fees.

**Note**: In most cases, on-demand costs are not a reliable source to estimate actual costs.

### Amortized and unblended costs
**Amortized** cost metrics distribute commitment savings throughout the discount term. This is also called _accrual basis_. Reservations and savings plans are drawn down from a monthly commitment and applied directly to covered usage, at the time of usage. Any unused remainder appears as a fee.

In contrast, **unblended** cost metrics show all charges on the date that they are incurred. This is also called _cost basis_. Reservation and savings plan fees show up on the date they were charged, and are not applied directly to covered usage. After billing data for a month is finalized, unblended metrics match the AWS invoice exactly.

### Net costs
**Net** costs apply private discounts directly to usage. The cost of usage for a specific resource represents the effective cost after all savings are realized.

In contrast, other metrics show private discounts as separate, negative-valued line items with no resource attribution tags. Rather than attributing the discounts directly to usage, those metrics subtract discounts from the total cost.

**Net amortized** costs provide the most accurate representation for cost allocation, with all savings applied directly to usage. Net cost metrics are available if your AWS account has privately negotiated enterprise discounts. If your account does not have enterprise discounts, then **net amortized** cost and **amortized** cost are equivalent.

### Container allocation
**Container allocation** metrics contain all of the same costs as the AWS metrics, but with additional breakdowns and insights for container workloads. See [container cost allocation][11] for more details.

### Example
The following scenario demonstrates how different cost types behave. Imagine you have:
- An EC2 instance running for one hour with the cost of $3 per compute-hour.
- A savings plan which prices this instance type at $2 per compute-hour.
- A negotiated EDP discount of 10% on top of all other discounts.

Here's how the instance cost, savings plan hourly commitment, and discount appear in each cost type:

|Cost type |Usage |Savings Plan |Discount | Explanation |
|:---------|-|-|-|:------------------------------------------------|
|On Demand |$3.00|||This is the public on-demand rate.|
|Unblended |$3.00|$2.00|-$0.20|Savings plan recurring fee and EDP discount are separate line items, not associated with a specific resource. (**Note:** the $3 resource cost is offset with `SavingsPlanNegation`.) |
|Net Unblended||$1.80||Savings plan recurring fee appears as a line item with the discount applied; the cost is not associated with a specific resource.|
|Amortized |$2.00||-$0.20|Savings plan discount is applied directly to the resource cost. EDP discount is a separate line item. |
|Net Amortized |$1.80|||Savings plan and EDP discounts are applied directly to resource cost. |
|Net Amortized - Shared Resources Allocated |$1.80|||The same cost as Net Amortized, but this cost can be further broken down by Kubernetes dimensions and pod tags. |

### Cost metrics summary

In general:
- `aws.cost.net.amortized.shared.resources.allocated` provides the most complete cost allocation for specific workloads and teams.
- If you do not have container cost allocation, use `aws.cost.net.amortized`.
- If you do not have net amortized costs, use `aws.cost.amortized.shared.resources.allocated` or `aws.cost.amortized`.

| Metric               | Description           |
| -------------------- | --------------------- |
| `aws.cost.net.amortized.shared.resources.allocated` | All of your AWS net amortized costs, with additional breakdowns and insights for container workloads. Requires [container cost allocation][11].|
| `aws.cost.net.amortized` | Net amortized costs, without container cost breakdowns. |
| `aws.cost.net.unblended` | Net unblended costs, without container cost breakdowns. Matches the AWS invoice, with specialized discounts pre-calculated within usage costs. |
| `aws.cost.amortized.shared.resources.allocated` | All of your AWS amortized costs, with additional breakdowns and insights for container workloads. Requires [container cost allocation][11].|
| `aws.cost.amortized` | Amortized costs, without container cost breakdowns. |
| `aws.cost.unblended` | Unblended costs, without container cost breakdowns. Matches the AWS invoice. |
| `aws.cost.ondemand`  | Costs based on the list rate provided by AWS, excluding all savings plans, reservations, discounts, taxes, and fees. |

## How Datadog enriches your AWS cost data with tags

Datadog automatically enriches your AWS cost data with tags from multiple sources. For a comprehensive overview of how tags are applied to cost data, see [Tags][19].

The following tag sources are available for AWS:

- Cost and Usage Report columns
- AWS Resource tags
- AWS Account tags
- AWS Integration tags
- Out-of-the-box tags
- Container workload tags
- Tag pipelines

### Cost and Usage Report columns

All string-valued columns from the AWS [Cost and Usage Report (CUR)][6] are added as tags on cost metrics.

To ensure consistency, Datadog normalizes tag keys using underscores and lowercase. For example, the CUR column `lineItem/ResourceId` maps to the tag key `line_item/resource_id`. Tag values are generally unmodified, maintaining exact casing and most special characters.

**Examples:**

|CUR Column|CUR Value|Cloud Cost Tag|
|---|---|---|
|lineItem/ResourceId|i-12345678a9b12cd3e|line_item/resource_id:i-12345678a9b12cd3e|
|product/region|us-east-1|product/region:us-east-1|
|product/usagetype|DataTransfer-Regional-Bytes|product/usagetype:DataTransfer-Regional-Bytes|

Refer to the [AWS CUR 2.0 documentation][33] to learn more about additional columns in the CUR 2.0 export.

### AWS resource tags

[AWS resource tags][12] are user-defined tags that appear in the AWS console when viewing a particular resource, such as an EC2 instance or S3 bucket.

When you enable the Datadog AWS integration, Datadog automatically collects resource tags for most AWS resources. These tags are applied to all costs found in the CUR for a given resource. Resource tags are retrieved regularly and are applied to cost data starting from the day they are created or modified. Historical tag values are not overwritten when tags change.

If the AWS integration is not enabled, you can enable resource tag enrichment by activating [cost allocation tags][13] in AWS billing. This allows you to select a subset of resource tag keys to include as columns in the AWS CUR. Datadog automatically includes those columns as tags when processing the CUR.

### AWS organization and account tags
AWS Organizations support [user-defined tags][14] on organizational units and accounts. Datadog automatically fetches and applies these tags to cost data. Account tags are applied to all usage associated with those accounts. Organization tags are applied to all billing data for the matching payer account.

_Requires the Datadog AWS Integration on the organization account._

### AWS integration tags

AWS integration tags are tags set on the AWS Integration tile in the Datadog integrations page. They are applied to all costs found in the CUR for the associated AWS account.

### Out-of-the-box tags
Datadog adds out-of-the-box tags to ingested cost data to help you further break down and allocate your costs. These tags are derived from your [Cost and Usage Report (CUR)][6] and make it easier to discover and understand cost data.

The following out-of-the-box tags are available for filtering and grouping data:

| Tag                          | Description       |
| ---------------------------- | ----------------- |
| `aws_product`                | The AWS service being billed.|
| `aws_product_family`         | The category for the AWS service being billed (for example, Compute or Storage).|
| `aws_management_account_name`| The AWS management account name associated with the item.|
| `aws_management_account_id`  | The AWS management account ID associated with the item.|
| `aws_member_account_name`    | The AWS member account name associated with the item.|
| `aws_member_account_id`      | The AWS member account ID associated with the item.|
| `aws_cost_type`              | The type of charge covered by this item (for example, Usage, or Tax).|
| `aws_pricing_term`           | Whether the usage is Reserved, Spot, or On-Demand.|
| `aws_reservation_arn`        | The ARN of the Reserved Instance that the item benefited from.|
| `aws_savings_plan_arn`       | The ARN of the Savings Plan the item benefited from.|
| `aws_usage_type`             | The usage details of the item (for example, BoxUsage:i3.8xlarge).|
| `aws_operation`              | The operation associated with the item (for example, RunInstances).|
| `aws_region`                 | The region associated with the item (for example, us-east-1).|
| `aws_availability_zone`      | The availability zone associated with the item.|
| `aws_resource_id`            | The resource ID associated with the item.|
| `aws_instance_type`          | The instance type of the item.|
| `aws_instance_family`        | The instance family associated with your item (for example, Storage optimized).|
| `aws_datatransfer_type`      | The type of data transfer associated with the item (for example, cross-zone or cross-region).|
| `aws_datatransfer_direction` | The direction of data transfer associated with the item (for example, in or out).|
| `is_aws_ec2_compute`         | Whether the usage is related to EC2 compute.|
| `is_aws_ec2_compute_on_demand`| Whether the usage is on-demand.|
| `is_aws_ec2_compute_reservation`| Whether the usage is associated with a Reserved Instance.|
| `is_aws_ec2_capacity_reservation`| Whether the usage is associated with a Capacity Reservation.|
| `is_aws_ec2_spot_instance`   | Whether the usage is associated with a Spot Instance.|
| `is_aws_ec2_savings_plan`    | Whether the usage is associated with a Savings Plan.|
| `aws_bill_entity` | The AWS seller that your account is with. Transactions can either be an AWS Marketplace purchase (`AWS Marketplace`) or a purchase of other AWS services (`AWS`). |
| `aws_bill_type` | The type of bill that this report covers (such as `Purchase`). |
| `aws_cost_type` | The type of charge covering the line item (such as `SavingsPlanCoveredUsage`). |
| `aws_discount_lease_term` | The length of time that a Reserved instance is reserved for. |
| `aws_discount_purchase_option` | How you chose to pay for a reservation (such as `All Upfront`). |
| `aws_ec2_compute_product_family` | The type of usage for an EC2 Compute line item (such as `BoxUsage` or `SpotUsage`). |
| `aws_pricing_usage_unit` | The pricing unit that AWS used for calculating the usage cost (such as `Hours`). |
| `aws_reservation_modification_status` | Indicates whether the RI lease was modified or unaltered (such as `Manual`). |
| `bill/billing_entity` | The AWS seller that your account is with. Transactions can either be an AWS Marketplace purchase (`AWS Marketplace`) or a purchase of other AWS services (`AWS`). |
| `bill/bill_type` | The type of bill that this report covers (such as `Purchase`). |
| `bill/invoicing_entity` | The AWS entity that issues the invoice. |
| `bill/payer_account_id` | The account ID of the paying account. For an organization in AWS Organizations, this is the account ID of the management account. |
| `is_aws_ec2_compute_savings_plan` | `true` for line items that represent EC2 Compute usage, paid for using a Savings Plan. |
| `line_item/currency_code` | The currency that this line item is shown in (`USD` by default). |
| `line_item/legal_entity` | The provider of your AWS services. |
| `line_item/line_item_type` | The type of charge covered by the line item (such as `Credit`). |
| `line_item/operation` | The specific AWS operation covered by the line item (such as `RunInstances`). |
| `line_item/product_code` | The code of the product measured (such as `Amazon EC2` for Amazon Elastic Cloud Compute). |
| `line_item/resource_id` | The individual resource ID associated with the line item (Optional). |
| `line_item/tax_type` | The type of tax that AWS applied to the line item. |
| `line_item/usage_account_id` | The ID of the account that used the line item. |
| `line_item/usage_type` | The usage details of the line item (such as `USW2-BoxUsage:m2.2xlarge`). |
| `pricing/lease_contract_length` | The length of time that the RI is reserved for. |
| `pricing/purchase_option` | How you chose to pay for the line item (such as `All Upfront`). |
| `pricing/term` | Whether your AWS usage is `Reserved` or `On-Demand`. |
| `pricing/unit` | The pricing unit that AWS used for calculating the usage cost (such as `Hours`). |
| `reservation/availability_zone` | The availability zone of the resource associated with the line item (such as `us-east-1`). |
| `reservation/modification_status` | Shows whether the RI lease was modified or unaltered (such as `Manual`). |
| `reservation/reservation_arn` | The ARN of the RI that the line item benefited from. |
| `reservation/subscription_id` | The unique ID that maps the line item with the associated offer. |
| `savings_plan/instance_type_family` | The instance family that is associated with the specified usage (such as `m4`). |
| `savings_plan/offering_type` | The type of Savings Plan purchased (such as `ComputeSavingsPlans`). |
| `savings_plan/payment_option` | The payment options available for the Savings Plan (such as `All Upfront`). |
| `savings_plan/purchase_term` | Describes the duration or term of the Savings Plan (such as `1yr`). |
| `savings_plan/region` | The AWS Region that hosts the AWS services (such as `US East (N. Virginia)`). |
| `savings_plan/savings_plan_arn` | The unique Savings Plan identifier. |

#### Cost and observability correlation

Viewing costs in context of observability data is important to understand how infrastructure changes impact costs, identify why costs change, and optimize infrastructure for both costs and performance. Datadog updates resource-identifying tags on cost data for top AWS products to simplify correlating observability and cost metrics.

For example, to view cost and utilization for each RDS database, you can create a table with `aws.cost.amortized`, `aws.rds.cpuutilization`, and `aws.rds.freeable_memory` (or any other RDS metric) and group by `dbinstanceidentifier`. To see Lambda usage and costs side by side, you can graph `aws.lambda.concurrent_executions` and `aws.cost.amortized` grouped by `functionname`.

The following out-of-the-box tags are available:

| AWS Product                  | Tag       |
| ---------------------------- | ----------------- |
| ec2                | `instance_id`|
| s3         | `bucketname`|
| rds         | `dbinstanceidentifier`|
| lambda         | `functionname`|
| dynamodb         | `tablename`|
| elasticache      | `cacheclusterid`|
| cloudfront (distribution)  | `distributionid`|
| cloudfront (function)  | `functionname`|
| ec2 natgateway | `natgatewayid`|
| redshift         | `clusteridentifier`|
| kinesis         | `streamname`|
| queue         | `queuename`|
| sns         | `topicname`|
| elb (application, gateway, network) | `loadbalancer`|
| elb (all other costs) | `loadbalancername` |

### Container orchestrators

Container cost allocation adds tags from the workloads incurring cost. Examples include tags from Kubernetes pods and nodes and ECS tasks and containers.

_Requires [container cost allocation][11], and applies only to `shared.resources.allocated` metrics._

### Tag pipelines

Finally, all of your [tag pipeline][15] rulesets are applied, providing complete cost allocation when infrastructure tagging is not possible. Tag pipelines are the final enrichment layer and add new tags to your cost data.

## Billing conductor
[AWS Billing Conductor][16] is a custom billing service for AWS Marketplace Channel Partners and organizations that have chargeback requirements.
Billing Conductor enables customers to create a second, pro forma version of their costs to share with their customers or account owners.
Billing rates, credits and fees, and overhead costs can be customized at your discretion. You can also select which accounts to include in the CUR.

**Important limitations**:
- Pro forma Cost and Usage Reports do not include discounts and taxes, which makes it difficult to compare costs in Datadog to AWS Cost Explorer.
- Adding accounts to a billing group impacts how Reservations and Savings Plans are shared across AWS accounts.

To create a billing conductor CUR, follow the [AWS Cost and Usage Reports user guide][8]. Ensure the CUR meets [Datadog's requirements][9].
After the billing conductor CUR is created, follow the Cloud Cost Management instructions above to set it up in Datadog.

## Further reading
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.aws.amazon.com/cur/latest/userguide/dataexports-create-legacy.html
[2]: https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/consolidated-billing.html
[3]: https://us-east-1.console.aws.amazon.com/cost-management/home?region=us-east-1#/settings
[4]: https://docs.aws.amazon.com/cur/latest/userguide/dataexports-view.html
[5]: https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_create-console.html
[6]: https://docs.aws.amazon.com/cur/latest/userguide/data-dictionary.html
[7]: https://app.datadoghq.com/cost/setup
[8]: https://docs.aws.amazon.com/cur/latest/userguide/cur-data-view.html
[9]: /cloud_cost_management/setup/aws/#prerequisite-generate-a-cost-and-usage-report
[10]: https://docs.aws.amazon.com/cur/latest/userguide/enabling-split-cost-allocation-data.html
[11]: /cloud_cost_management/container_cost_allocation/#applying-tags
[12]: https://docs.aws.amazon.com/tag-editor/latest/userguide/tagging.html
[13]: https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/activating-tags.html
[14]: https://docs.aws.amazon.com/organizations/latest/userguide/orgs_tagging.html
[15]: /cloud_cost_management/allocation/tag_pipelines
[16]: https://docs.aws.amazon.com/billingconductor/latest/userguide/what-is-billingconductor.html
[17]: https://app.datadoghq.com/cost/settings/accounts
[18]: /help/
[19]: /cloud_cost_management/tags
[20]: https://docs.aws.amazon.com/cur/latest/userguide/troubleshooting.html#backfill-data
[21]: /api/latest/cloud-cost-management/#create-cloud-cost-management-aws-cur-config
[22]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/aws_cur_config
[30]: /cloud_cost_management/recommendations/
[31]: https://docs.aws.amazon.com/cost-management/latest/userguide/cost-optimization-hub.html
[32]: /integrations/amazon_web_services/
[33]: https://docs.aws.amazon.com/cur/latest/userguide/table-dictionary-cur2.html
[34]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/integration_aws_account_ccm_config
