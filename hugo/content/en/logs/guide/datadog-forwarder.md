---
title: Datadog Forwarder
---

<!--
SKELETON: Datadog Forwarder docs page (v6 default, v5 available)

How to read this file:
- v6 content is the main page content, using regular headings and install-method tabs.
- v5 content goes in one collapsed section titled "Forwarder v5", only in sections where v5 differs.
- Comments that start with NOTE explain a structural choice. Comments that start with TODO mark
  content to write, with the source to take it from. Delete both kinds before publishing.

Formatting rules (keep these when filling in content):
1. Tabs use the comment syntax that the docs build converts into tab shortcodes, so GitHub shows
   plain headings instead of shortcode markup. See the existing install section for the pattern.
2. Each collapsed section's opening and closing shortcode lines are wrapped in partial comments.
   The docs build removes the comment markers, so the shortcode renders on the docs site and
   stays hidden on GitHub. On GitHub, readers see v5 content inline after the v6 content.
3. Write expanded=false without quotes. A quoted value renders the section open.
4. Set the collapsed section's level one below its containing heading (h3 inside an h2 section).
5. Give tabs inside a v5 section the same titles as the v6 tabs. Tab groups with matching titles
   stay in sync across the page, so the reader's install-method choice carries over.
6. Don't nest tabs. Put AWS CLI steps in the AWS CLI tab, not under headings in other tabs.
7. In annotation comments, never write the literal tab or partial comment markers, and never write
   shortcode syntax. The build converts those markers even inside comments, and Hugo runs
   shortcodes inside comments.

Anchors that other pages link to (keep these heading texts so the slugs match):
- #upgrade-to-a-new-version  -> "### Upgrade to a new version" (Upgrade section)
- #permissions               -> "### Permissions" (Prerequisites section)
- #log-filtering-optional    -> "### Log filtering (optional)" (Configuration section, v6 table)
- ?tab=cloudformation        -> first install tab must be titled exactly "CloudFormation"
-->

<div class="alert alert-info">
The Datadog Forwarder v6 is generally available. <a href="#migrate-from-v5-to-v6">Migrate from v5 to v6</a> to get its performance improvements and new features.
</div>

## Overview

The Datadog Forwarder is an AWS Lambda function that sends logs from AWS services to Datadog. It forwards logs from CloudWatch log groups, S3 buckets, SNS topics, EventBridge events, and Kinesis data streams.

To collect metrics, traces, and logs from your own Lambda functions, use the [Datadog Lambda Extension][1].

{{% collapse-content title="Forwarder v5" level="h3" expanded=false id="v5-overview" %}}

The Forwarder v5 also forwards Lambda enhanced metrics and traces. Datadog recommends using the [Datadog Lambda Extension][1] to collect those metrics and traces instead.

{{% /collapse-content %}}

## Prerequisites

<div class="alert alert-info">
The Datadog Forwarder supports only the <code>arm64</code> architecture.
</div>

### Permissions

To deploy the Forwarder, the IAM role or user you deploy with needs the following permissions:

```json
{
    "Effect": "Allow",
    "Action": [
      "cloudformation:*",
      "lambda:CreateFunction",
      "lambda:GetFunction",
      "lambda:GetLayerVersion",
      "lambda:GetFunctionConfiguration",
      "lambda:UpdateFunctionCode",
      "lambda:UpdateFunctionConfiguration",
      "lambda:DeleteFunction",
      "lambda:TagResource",
      "lambda:AddPermission",
      "lambda:RemovePermission",
      "lambda:PutFunctionConcurrency",
      "lambda:PutFunctionEventInvokeConfig",
      "lambda:DeleteFunctionEventInvokeConfig",
      "iam:CreateRole",
      "iam:GetRole",
      "iam:DeleteRole",
      "iam:TagRole",
      "iam:PutRolePolicy",
      "iam:GetRolePolicy",
      "iam:DeleteRolePolicy",
      "iam:AttachRolePolicy",
      "iam:DetachRolePolicy",
      "iam:PassRole",
      "logs:CreateLogGroup",
      "logs:DeleteLogGroup",
      "logs:DescribeLogGroups",
      "logs:PutRetentionPolicy",
      "logs:TagResource",
      "s3:GetObject"
    ],
    "Resource": "*"
}
```

## Installation

Before you install the Forwarder, confirm that you have the [required permissions](#permissions).

<!--
NOTE: The first tab must be titled exactly "CloudFormation" so existing ?tab=cloudformation links
keep working. The tab titles here must match the tab titles in the v5 section below.
-->

{{% collapse-content title="Forwarder v5" level="h3" expanded=false id="v5-installation" %}}
If you want to deploy the Forwarder v5, set the template URL in the following steps to:
{{% site-region region="gov,gov2" %}}
`https://datadog-cloudformation-template-us-gov.s3.us-gov-west-1.amazonaws.com/aws/forwarder/latest.yaml`
{{% /site-region %}}
{{% site-region region="us,us3,us5,eu,ap1,ap2,uk1" %}}
`https://datadog-cloudformation-template.s3.us-east-1.amazonaws.com/aws/forwarder/latest.yaml`
{{% /site-region %}}
{{% /collapse-content %}}

{{< tabs >}}
{{% tab "CloudFormation" %}}

This deployment method covers a single AWS account and region. To deploy the Forwarder in multiple regions or accounts, use the [CloudFormation (Multi-Region)](?tab=cloudformationmultiregion#installation) or [CloudFormation (Multi-Account)](?tab=cloudformationmultiaccount#installation) method instead.

### AWS Console
{{% site-region region="gov,gov2" %}}
1. Open [CloudFormation Stacks][13] in the AWS Console.

[13]: https://console.amazonaws-us-gov.com/cloudformation/home#/stacks/create/review?stackName=datadog-forwarder&templateURL=https://datadog-cloudformation-template-us-gov.s3.us-gov-west-1.amazonaws.com/aws/forwarder/v6/latest.yaml

{{% /site-region %}}
{{% site-region region="us,us3,us5,eu,ap1,ap2,uk1" %}}
1. Open [CloudFormation Stacks][6] in the AWS Console.

[6]: https://console.aws.amazon.com/cloudformation/home#/stacks/create/review?stackName=datadog-forwarder&templateURL=https://datadog-cloudformation-template.s3.amazonaws.com/aws/forwarder/latest.yaml

{{% /site-region %}}
2. Under **Parameters**, specify your API key in `DdApiKey` and {{< region-param key="dd_site" code="true" >}} in `DdSite`. You can also configure other optional parameters if needed.
3. Under **Capabilities**, enable AWS CloudFormation to create IAM resources, then click **Create stack**.

### AWS CLI
1. Create the stack (replace `<datadog-api-key>` and `<datadog-site>`):
   {{% site-region region="gov,gov2" %}}
   ```bash
   aws cloudformation create-stack \
     --stack-name datadog-forwarder \
     --template-url https://datadog-cloudformation-template-us-gov.s3.us-gov-west-1.amazonaws.com/aws/forwarder/v6/latest.yaml \
     --parameters ParameterKey=DdApiKey,ParameterValue=<datadog-api-key> ParameterKey=DdSite,ParameterValue=<datadog-site> \
     --capabilities CAPABILITY_IAM
   ```
   {{% /site-region %}}
   {{% site-region region="us,us3,us5,eu,ap1,ap2,uk1" %}}
   ```bash
   aws cloudformation create-stack \
     --stack-name datadog-forwarder \
     --template-url https://datadog-cloudformation-template.s3.amazonaws.com/aws/forwarder/v6/latest.yaml \
     --parameters ParameterKey=DdApiKey,ParameterValue=<datadog-api-key> ParameterKey=DdSite,ParameterValue=<datadog-site> \
     --capabilities CAPABILITY_IAM
   ```
   {{% /site-region %}}
2. Wait for the stack to finish creating:
   ```bash
   aws cloudformation wait stack-create-complete --stack-name datadog-forwarder
   ```
{{% /tab %}}

{{% tab "CloudFormation (Multi-Region)" %}}

This deployment method covers multiple regions within a single AWS account. To deploy the Forwarder in multiple accounts and regions, use the [CloudFormation (Multi-Account)](?tab=cloudformationmultiaccount#installation) method instead.

### AWS Console
{{% site-region region="gov,gov2" %}}
1. Open [CloudFormation StackSets][14] in the AWS Console.

[14]: https://console.amazonaws-us-gov.com/cloudformation/home#/stacksets/create

{{% /site-region %}}
{{% site-region region="us,us3,us5,eu,ap1,ap2,uk1" %}}
1. Open [CloudFormation StackSets][7] in the AWS Console.

[7]: https://console.aws.amazon.com/cloudformation/home#/stacksets/create

{{% /site-region %}}
2. In the **Permissions** section, optionally provide an IAM admin role ARN, or leave the default IAM execution role name (`AWSCloudFormationStackSetExecutionRole`).
3. In the **Specify template** section:
    1. Select **Amazon S3 URL**.
    {{% site-region region="gov,gov2" %}}
    1. Enter the Forwarder template URL: `https://datadog-cloudformation-template-us-gov.s3.us-gov-west-1.amazonaws.com/aws/forwarder/v6/latest.yaml`.
    {{% /site-region %}}
    {{% site-region region="us,us3,us5,eu,ap1,ap2,uk1" %}}
    1. Enter the Forwarder template URL: `https://datadog-cloudformation-template.s3.us-east-1.amazonaws.com/aws/forwarder/v6/latest.yaml`.
    {{% /site-region %}}
    1. Click **Next**.
4. In the **Specify stack set details** section:
    1. Provide a stack set name.
    1. Provide a valid Datadog API key using **one** of the `DdApiKey`, `DdApiKeySecretArn`, or `DdApiKeySsmParameterName` fields.
    1. Select the appropriate Datadog site in the `DdSite` field.
    1. Optionally, configure other parameters.
    1. Click **Next**.
5. In the **Configure stack set options** section:
    1. Optionally, configure the provided options.
    1. Check the box under **Capabilities**.
    1. Click **Next**.
6. On the **Set deployment options** page:
    1. Select **Deploy stacks in accounts** and enter your AWS account ID.
    1. Under **Specify regions**, add the target regions where you want to deploy the Forwarder.
    1. Click **Next**.
7. Review the details, and click **Submit**.

### AWS CLI
1. Create the stack set (replace `<datadog-api-key>` and `<datadog-site>`):
   {{% site-region region="gov,gov2" %}}
   ```bash
   aws cloudformation create-stack-set \
     --stack-set-name datadog-forwarder \
     --template-url https://datadog-cloudformation-template-us-gov.s3.us-gov-west-1.amazonaws.com/aws/forwarder/v6/latest.yaml \
     --parameters ParameterKey=DdApiKey,ParameterValue=<datadog-api-key> ParameterKey=DdSite,ParameterValue=<datadog-site> \
     --capabilities CAPABILITY_IAM \
     --permission-model SELF_MANAGED
   ```
   {{% /site-region %}}
   {{% site-region region="us,us3,us5,eu,ap1,ap2,uk1" %}}
   ```bash
   aws cloudformation create-stack-set \
     --stack-set-name datadog-forwarder \
     --template-url https://datadog-cloudformation-template.s3.us-east-1.amazonaws.com/aws/forwarder/v6/latest.yaml \
     --parameters ParameterKey=DdApiKey,ParameterValue=<datadog-api-key> ParameterKey=DdSite,ParameterValue=<datadog-site> \
     --capabilities CAPABILITY_IAM \
     --permission-model SELF_MANAGED
   ```
   {{% /site-region %}}
2. Deploy stack instances to your account across the target regions (replace `<account-id>` with your AWS account ID, and `<region-1> <region-2>` with your target AWS regions):
   ```bash
   aws cloudformation create-stack-instances \
     --stack-set-name datadog-forwarder \
     --accounts <account-id> \
     --regions <region-1> <region-2>
   ```
3. Wait for the stack instances to finish deploying (replace `<operation-id>` with the `OperationId` value returned by the previous command):
   ```bash
   aws cloudformation describe-stack-set-operation \
     --stack-set-name datadog-forwarder \
     --operation-id <operation-id>
   ```
{{% /tab %}}

{{% tab "CloudFormation (Multi-Account)" %}}
This deployment method is dedicated to multiple accounts and regions.

You must be logged in to your **AWS Organizations management account** to use this deployment method, and [trusted access for CloudFormation StackSets][8] must already be enabled in AWS Organizations. Enabling trusted access is a one-time setup.

### AWS Console
{{% site-region region="gov,gov2" %}}
1. Deploy from the organization management account using [CloudFormation StackSets][14].

[14]: https://console.amazonaws-us-gov.com/cloudformation/home#/stacksets/create

{{% /site-region %}}
{{% site-region region="us,us3,us5,eu,ap1,ap2,uk1" %}}
1. Deploy from the organization management account using [CloudFormation StackSets][7].

[7]: https://console.aws.amazon.com/cloudformation/home#/stacksets/create

{{% /site-region %}}
2. In the **Permissions** section, choose **Service-managed permissions**. This option allows CloudFormation StackSets to create the necessary IAM roles in target accounts automatically.
3. In the **Specify template** section:
    1. Select **Amazon S3 URL**.
    {{% site-region region="gov,gov2" %}}
    1. Enter the Forwarder template URL: `https://datadog-cloudformation-template-us-gov.s3.us-gov-west-1.amazonaws.com/aws/forwarder/v6/latest.yaml`.
    {{% /site-region %}}
    {{% site-region region="us,us3,us5,eu,ap1,ap2,uk1" %}}
    1. Enter the Forwarder template URL: `https://datadog-cloudformation-template.s3.us-east-1.amazonaws.com/aws/forwarder/v6/latest.yaml`.
    {{% /site-region %}}
    1. Click **Next**.
4. In the **Specify stack set details** section:
    1. Provide a stack set name.
    1. Provide a valid Datadog API key using **one** of the `DdApiKey`, `DdApiKeySecretArn`, or `DdApiKeySsmParameterName` fields.
    1. Select the appropriate Datadog site in the `DdSite` field.
    1. Optionally, configure other parameters.
    1. Click **Next**.
5. In the **Configure stack set options** section:
    1. Optionally, configure the provided options.
    1. Check the box under **Capabilities**.
    1. Click **Next**.
6. On the **Set deployment options** page:
    1. Under **Deployment targets**, choose **Deploy to organization** to deploy to every account in your organization, or choose **Deploy to organizational units (OUs)** and add the target OU IDs.
    1. Under **Specify regions**, add the target regions where you want to deploy the Forwarder.
    1. Click **Next**.
7. Review the details, and click **Submit**.

### AWS CLI
1. Create the stack set with service-managed permissions (replace `<datadog-api-key>` and `<datadog-site>`):
   {{% site-region region="gov,gov2" %}}
   ```bash
   aws cloudformation create-stack-set \
     --stack-set-name datadog-forwarder \
     --template-url https://datadog-cloudformation-template-us-gov.s3.us-gov-west-1.amazonaws.com/aws/forwarder/v6/latest.yaml \
     --parameters ParameterKey=DdApiKey,ParameterValue=<datadog-api-key> ParameterKey=DdSite,ParameterValue=<datadog-site> \
     --capabilities CAPABILITY_IAM \
     --permission-model SERVICE_MANAGED \
     --auto-deployment Enabled=true,RetainStacksOnAccountRemoval=false
   ```
   {{% /site-region %}}
   {{% site-region region="us,us3,us5,eu,ap1,ap2,uk1" %}}
   ```bash
   aws cloudformation create-stack-set \
     --stack-set-name datadog-forwarder \
     --template-url https://datadog-cloudformation-template.s3.us-east-1.amazonaws.com/aws/forwarder/v6/latest.yaml \
     --parameters ParameterKey=DdApiKey,ParameterValue=<datadog-api-key> ParameterKey=DdSite,ParameterValue=<datadog-site> \
     --capabilities CAPABILITY_IAM \
     --permission-model SERVICE_MANAGED \
     --auto-deployment Enabled=true,RetainStacksOnAccountRemoval=false
   ```
   {{% /site-region %}}
2. Deploy stack instances to the target organizational units or accounts across the target regions (replace `<ou-id-1>,<ou-id-2>` with your target organizational unit IDs, and `<region-1> <region-2>` with your target AWS regions):
   ```bash
   aws cloudformation create-stack-instances \
     --stack-set-name datadog-forwarder \
     --deployment-targets OrganizationalUnitIds=<ou-id-1>,<ou-id-2> \
     --regions <region-1> <region-2>
   ```
3. Wait for the stack instances to finish deploying (replace `<operation-id>` with the `OperationId` value returned by the previous command):
   ```bash
   aws cloudformation describe-stack-set-operation \
     --stack-set-name datadog-forwarder \
     --operation-id <operation-id>
   ```

[8]: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/stacksets-orgs-activate-trusted-access.html

{{% /tab %}}

{{% tab "Terraform" %}}
Datadog maintains a [Terraform module][3] that deploys the Forwarder in any number of AWS accounts and regions.

```hcl
module "datadog_forwarder" {
  source  = "DataDog/log-lambda-forwarder-datadog/aws"
  version = "~> 2"

  use_v6     = true
  dd_api_key = "<datadog-api-key>"
  dd_site    = "<datadog-site>"
}
```

For all configuration options and details, including multi-region and multi-account deployments, see the [Terraform module documentation][3].

[3]: https://registry.terraform.io/modules/DataDog/log-lambda-forwarder-datadog/aws/latest

{{% /tab %}}

{{< /tabs >}}


After you deploy the Forwarder, [set up triggers][2] to start forwarding logs.

The Forwarder's execution role has the following permissions. Depending on your [configuration](#configuration), the role might receive additional permissions:

```json
[
  {
    "Effect": "Allow",
    "Action": [
      "logs:CreateLogGroup",
      "logs:CreateLogStream",
      "logs:PutLogEvents",
      "s3:GetObject",
      "kms:Decrypt",
      "sqs:ReceiveMessage",
      "sqs:DeleteMessage",
      "sqs:GetQueueAttributes"
    ],
    "Resource": "*"
  },
  {
    "Effect": "Allow",
    "Action": "secretsmanager:GetSecretValue",
    "Resource": "<ARN of the auto-created Datadog API key secret>"
  },
  {
    "Effect": "Allow",
    "Action": [
      "s3:GetObject",
      "s3:PutObject",
      "s3:DeleteObject"
    ],
    "Resource": "<ARN of the failed-event storage bucket>/*"
  },
  {
    "Effect": "Allow",
    "Action": "s3:ListBucket",
    "Resource": "<ARN of the failed-event storage bucket>",
    "Condition": {
      "StringLike": {
        "s3:prefix": "failed_events/*"
      }
    }
  }
]
```

## Upgrade

### Upgrade to a new version
<!-- Keep this heading text. Three docs pages link to #upgrade-to-a-new-version -->

Before you upgrade, open the Forwarder Lambda function in the AWS Console and note the value of the `dd_forwarder_version` tag, in case you need to roll back.

{{< tabs >}}
{{% tab "CloudFormation" %}}

#### AWS Console
{{% site-region region="gov,gov2" %}}
1. Open [CloudFormation Stacks][15] in the console.

[15]: https://console.amazonaws-us-gov.com/cloudformation/home#/stacks/

{{% /site-region %}}
{{% site-region region="us,us3,us5,eu,ap1,ap2,uk1" %}}
1. Open [CloudFormation Stacks][10] in the console.

[10]: https://console.aws.amazon.com/cloudformation/home#/stacks/

{{% /site-region %}}
2. Find your Datadog Forwarder stack name (defaults to `datadog-forwarder` during installation), and select it.
3. Under **Stack actions**, click **Create change set for current stack**.
4. Under **Change set type**, select **Drift aware change set**.
5. Under **Prepare template**, select **Replace existing template**.
{{% site-region region="gov,gov2" %}}
6. Under **Specify template**, select **Amazon S3 URL** and enter `https://datadog-cloudformation-template-us-gov.s3.us-gov-west-1.amazonaws.com/aws/forwarder/v6/latest.yaml`. You can also replace `latest` with a specific version published in [GitHub releases][9]. Click **Next**.

[9]: https://github.com/DataDog/datadog-serverless-functions/releases

{{% /site-region %}}
{{% site-region region="us,us3,us5,eu,ap1,ap2,uk1" %}}
6. Under **Specify template**, select **Amazon S3 URL** and enter `https://datadog-cloudformation-template.s3.amazonaws.com/aws/forwarder/v6/latest.yaml`. You can also replace `latest` with a specific version published in [GitHub releases][9]. Click **Next**.

[9]: https://github.com/DataDog/datadog-serverless-functions/releases

{{% /site-region %}}
7. Under **Parameters**, change the parameter values if needed, then click **Next**.
8. Under **Capabilities**, enable AWS CloudFormation to create IAM resources, then click **Next**.
9. Review the change set, then click **Create change set**.
10. Wait for the change set to finish creating, then click **Execute change set**.

#### AWS CLI
1. Find your Datadog Forwarder stack name (defaults to `datadog-forwarder` during installation):
   ```bash
   aws resourcegroupstaggingapi get-resources \
     --tag-filters Key=dd_forwarder_version \
     --resource-type-filters lambda:function \
     --query "ResourceTagMappingList[].{Function:ResourceARN, StackName:Tags[?Key=='aws:cloudformation:stack-name']|[0].Value}"
   ```
   If needed, replace `datadog-forwarder` with your stack name in the following steps.
2. Create a change set:
   {{% site-region region="gov,gov2" %}}
   ```bash
   aws cloudformation create-change-set \
     --stack-name datadog-forwarder \
     --template-url https://datadog-cloudformation-template-us-gov.s3.us-gov-west-1.amazonaws.com/aws/forwarder/v6/latest.yaml \
     --change-set-name upgrade-forwarder \
     --deployment-mode REVERT_DRIFT \
     --capabilities CAPABILITY_IAM
   ```
   {{% /site-region %}}
   {{% site-region region="us,us3,us5,eu,ap1,ap2,uk1" %}}
   ```bash
   aws cloudformation create-change-set \
     --stack-name datadog-forwarder \
     --template-url https://datadog-cloudformation-template.s3.amazonaws.com/aws/forwarder/v6/latest.yaml \
     --change-set-name upgrade-forwarder \
     --deployment-mode REVERT_DRIFT \
     --capabilities CAPABILITY_IAM
   ```
   {{% /site-region %}}
   Optionally, you can add `--parameters` to change parameter values.
3. Review the change set:
   ```bash
   aws cloudformation describe-change-set \
     --stack-name datadog-forwarder \
     --change-set-name upgrade-forwarder
   ```
4. Execute the change set:
   ```bash
   aws cloudformation execute-change-set \
     --stack-name datadog-forwarder \
     --change-set-name upgrade-forwarder
   ```

{{% /tab %}}
{{% tab "CloudFormation (Multi-Region and Multi-Account)" %}}

If your stack set uses service-managed permissions (deployed across multiple AWS accounts through AWS Organizations), you must be logged in to your **AWS Organizations management account** to upgrade it.

#### AWS Console
{{% site-region region="gov,gov2" %}}
1. Open the [CloudFormation console][16], choose the AWS Region where you created the stack set, and then choose **StackSets** in the navigation pane.

[16]: https://console.amazonaws-us-gov.com/cloudformation/

{{% /site-region %}}
{{% site-region region="us,us3,us5,eu,ap1,ap2,uk1" %}}
1. Open the [CloudFormation console][11], choose the AWS Region where you created the stack set, and then choose **StackSets** in the navigation pane.

[11]: https://console.aws.amazon.com/cloudformation/

{{% /site-region %}}
2. Find your Datadog Forwarder stack set name (defaults to `datadog-forwarder` during installation), and select it.
3. Under **Actions**, click **Edit StackSet details**.
4. Under **Prepare template**, choose **Replace current template**.
{{% site-region region="gov,gov2" %}}
5. Under **Specify template**, select **Amazon S3 URL** and enter `https://datadog-cloudformation-template-us-gov.s3.us-gov-west-1.amazonaws.com/aws/forwarder/v6/latest.yaml`. You can also replace `latest` with a specific version published in [GitHub releases][9]. Click **Next**.

[9]: https://github.com/DataDog/datadog-serverless-functions/releases

{{% /site-region %}}
{{% site-region region="us,us3,us5,eu,ap1,ap2,uk1" %}}
5. Under **Specify template**, select **Amazon S3 URL** and enter `https://datadog-cloudformation-template.s3.us-east-1.amazonaws.com/aws/forwarder/v6/latest.yaml`. You can also replace `latest` with a specific version published in [GitHub releases][9]. Click **Next**.

[9]: https://github.com/DataDog/datadog-serverless-functions/releases

{{% /site-region %}}
6. Under **Parameters**, change the parameter values if needed, then click **Next**.
7. Under **Capabilities**, enable AWS CloudFormation to create IAM resources, then click **Next**.
8. Update the accounts and regions if needed, then click **Next**.
9. Review your changes, then click **Submit**.

#### AWS CLI
1. Find your Datadog Forwarder stack set name (defaults to `datadog-forwarder` during installation):
   ```bash
   aws resourcegroupstaggingapi get-resources \
     --tag-filters Key=dd_forwarder_version \
     --resource-type-filters lambda:function \
     --query "ResourceTagMappingList[].{Function:ResourceARN, StackSetName:Tags[?Key=='aws:cloudformation:stack-set-name']|[0].Value}"
   ```
   If needed, replace `datadog-forwarder` with your stack set name in the following steps.
2. Update the stack set:
   {{% site-region region="gov,gov2" %}}
   ```bash
   aws cloudformation update-stack-set \
     --stack-set-name datadog-forwarder \
     --template-url https://datadog-cloudformation-template-us-gov.s3.us-gov-west-1.amazonaws.com/aws/forwarder/v6/latest.yaml \
     --capabilities CAPABILITY_IAM
   ```
   {{% /site-region %}}
   {{% site-region region="us,us3,us5,eu,ap1,ap2,uk1" %}}
   ```bash
   aws cloudformation update-stack-set \
     --stack-set-name datadog-forwarder \
     --template-url https://datadog-cloudformation-template.s3.us-east-1.amazonaws.com/aws/forwarder/v6/latest.yaml \
     --capabilities CAPABILITY_IAM
   ```
   {{% /site-region %}}
   Optionally, you can add `--parameters` to change parameter values.
3. Wait for the operation to finish applying to every stack instance (replace `<operation-id>` with the `OperationId` value returned by the previous command):
   ```bash
   aws cloudformation describe-stack-set-operation \
     --stack-set-name datadog-forwarder \
     --operation-id <operation-id>
   ```

{{% /tab %}}
{{% tab "Terraform" %}}

<div class="alert alert-info">
Terraform fetches the latest minor Forwarder version at <code>terraform apply</code> time.
</div>

1. In the Terraform configuration that uses the `datadog_forwarder` module, update the `version` argument to the [latest module version][3]. Datadog recommends pinning the major module version with `~>` to avoid unexpected breaking changes.
2. Run `terraform plan` and review the plan, especially when you're upgrading to a new major module version.
3. Run `terraform apply`.

[3]: https://registry.terraform.io/modules/DataDog/log-lambda-forwarder-datadog/aws/latest

{{% /tab %}}

{{< /tabs >}}

### Migrate from v5 to v6

The Datadog Forwarder v6 is a complete rewrite from Python to Go, and it forwards only logs. Before you [upgrade](#upgrade-to-a-new-version), review the following changes:

| Do you currently... | Then... |
|---|---|
| Rely on Lambda traces, custom metrics, or enhanced metrics (`aws.lambda.enhanced.*`) that the Forwarder produced? | Attach the [Datadog Lambda Extension][1] layer. See the [Advanced](#advanced) section. |
| Have monitors based on `aws.dd_forwarder.*` metrics other than `aws.dd_forwarder.logs_forwarded`? | The Forwarder v6 doesn't emit metrics for legacy features, such as `aws.dd_forwarder.get_resources_api_calls`. Delete those monitors. |
| Use the `DD_FETCH_*_TAGS` or `DD_ENRICH_*_TAGS` environment variables to pull CloudWatch log group, S3 bucket, or Lambda tags into your logs? | Enable [Resource Collection][19] in your AWS integration. In v6, Datadog adds these tags to your logs automatically. |
| Supply the Datadog API key through the plaintext `DD_API_KEY` environment variable? | Use one of the methods in the [Authentication](#authentication) section instead. |
| Use failed event storage? | To forward recent failed logs, [drain the failed event storage](#migration-failed-event-storage). |
| Set `INCLUDE_AT_MATCH`, `EXCLUDE_AT_MATCH`, `DD_SCRUBBING_RULE`, `DD_SCRUBBING_RULE_REPLACEMENT`, or `DD_MULTILINE_LOG_REGEX_PATTERN`? | In v6, these variables use RE2 syntax. See the [Regular expressions](#migration-regular-expressions) section. |
| Use SQS as an event source? | Set `ReportBatchItemFailures` in the event source mapping's `FunctionResponseTypes`. |

In v6, [failed event storage](#failed-event-storage) is enabled by default. To disable it, first empty the S3 bucket that v5 used for tag caching. Otherwise, CloudFormation or Terraform tries to delete the bucket and fails with an execution error.

{{% collapse-content title="Drain the failed event storage" level="h4" expanded=false id="migration-failed-event-storage" %}}

1. Check if failed-event storage is enabled (replace `datadog-forwarder` if needed):
   ```bash
   aws lambda get-function-configuration \
     --function-name datadog-forwarder \
     --query 'Environment.Variables.DD_STORE_FAILED_EVENTS'
   ```

1. If the command returns `true`, drain the storage by invoking the Forwarder manually:
   ```bash
   aws lambda invoke \
     --function-name datadog-forwarder \
     --payload '{"retry":true}' \
     --cli-binary-format raw-in-base64-out \
     /dev/stdout
   ```

{{% /collapse-content %}}

{{% collapse-content title="Regular expressions" level="h4" expanded=false id="migration-regular-expressions" %}}

The Datadog Forwarder v6 uses Go's native [regular expression engine (RE2)][18]. Depending on how you configured [log scrubbing](#log-scrubbing) and [log filtering](#log-filtering-optional), this change can break your existing patterns:
- Lookahead (`(?=...)`, `(?!...)`), lookbehind (`(?<=...)`, `(?<!...)`), and backreferences are no longer supported.
- Shorthand character classes are now ASCII-only by default:
  - `\d` matches only `0`-`9`.
  - `\w` matches only `a`-`z`, `A`-`Z`, `0`-`9`, and `_`.
  - `\s` matches only ASCII whitespace.

In v5, these classes also matched non-ASCII equivalents, such as accented letters. A pattern that relies on them can silently stop matching text it matched before.
To match Unicode characters, use `\p{L}` for any letter or `\p{Nd}` for any digit instead.

Named capture groups are still supported, but the syntax to reference them in a replacement changes from `\g<capture_group_name>` to `${capture_group_name}`.

Check which of these environment variables you have configured (replace `datadog-forwarder` if needed):
```bash
aws lambda get-function-configuration \
    --function-name datadog-forwarder \
    --query 'Environment.Variables.{INCLUDE_AT_MATCH:INCLUDE_AT_MATCH,EXCLUDE_AT_MATCH:EXCLUDE_AT_MATCH,DD_SCRUBBING_RULE:DD_SCRUBBING_RULE,DD_MULTILINE_LOG_REGEX_PATTERN:DD_MULTILINE_LOG_REGEX_PATTERN}'
```

If you're not sure whether a pattern is affected, test it on [regex101.com][20] with the **Golang** flavor selected, and confirm that it still matches what you expect. For the full syntax, see the [RE2 syntax reference][18].

{{% /collapse-content %}}

When you review the `terraform plan` output, expect the Forwarder function's runtime, handler, and code source to change in place, without replacing the function. The plan also adds an `aws_lambda_function_event_invoke_config` resource.

After upgrading, always confirm that logs are still arriving in Datadog from each source you use and at the same volume as before.

## Configuration

<div class="alert alert-warning">
Avoid editing the Datadog Forwarder resources and configuration, such as the Lambda function and its environment variables, directly in the console or with the AWS CLI. Always configure the Forwarder through CloudFormation parameters or Terraform inputs to avoid configuration drift and unexpected changes during your next upgrade.
</div>

The following sections describe common configuration options for the Datadog Forwarder. For the complete list of options, see the [Terraform module][3], or download the [CloudFormation template][12] as a YAML file.



### Authentication

{{% site-region region="gov,gov2" %}}
<div class="alert alert-danger">
Workload Identity Federation isn't available for your selected Datadog site.
</div>
{{% /site-region %}}

The Datadog Forwarder requires a Datadog site and a Datadog API key. Configure them with the following parameters:

| CloudFormation parameter | Terraform input | Environment variable | Description |
|---|---|---|---|
| `DdSite` | `dd_site` | `DD_SITE` | A Datadog site used to authenticate and send logs to. |
| `DdApiKey` | `dd_api_key` | N/A | Datadog API key, stored automatically in a new Secrets Manager secret. Ignored if `DdApiKeySecretArn` is set. |
| `DdApiKeySecretArn` | `dd_api_key_secret_arn` | `DD_API_KEY_SECRET_ARN` | ARN of an existing Secrets Manager secret holding the Datadog API key. |
| `DdApiKeySsmParameterName` | `dd_api_key_ssm_parameter_name` | `DD_API_KEY_SSM_NAME` | Name of an AWS Systems Manager parameter holding the Datadog API key. |
| `DdOrgUuid` | `dd_org_uuid` | `DD_ORG_UUID` | Datadog organization UUID used to authenticate with [Workload Identity Federation](https://docs.datadoghq.com/account_management/workload_identity_federation/). Requires you to [configure an AWS intake mapping][17]. |
| `DdDelegatedAuthRefreshIntervalMins` | `dd_delegated_auth_refresh_interval_mins` | `DD_DELEGATED_AUTH_REFRESH_INTERVAL_MINS` | Minutes between API key refresh attempts when using Workload Identity Federation. |

### Log forwarding

| CloudFormation parameter | Terraform input | Environment variable | Description |
|---|---|---|---|
| `DdTags` | `dd_tags` | `DD_TAGS` | Comma-separated list of tags added to all forwarded logs. |
| `DdSource` | `dd_source` | `DD_SOURCE` | Overrides the `source` attribute for all forwarded logs. |
| `DdMultilineLogRegexPattern` | `dd_multiline_log_regex_pattern` | `DD_MULTILINE_LOG_REGEX_PATTERN` | A [regular expression][18] used to detect the start of a new multiline log entry. |

#### Service tag priority

The value of the `service` tag is determined based on multiple inputs, ranked by priority from highest to lowest:
1. If the log message is a JSON payload with a `ddtags` key that contains a `service` tag, it takes priority.
2. If the `DD_TAGS` environment variable is configured and contains a `service` tag, it takes priority.
3. Otherwise, the log `source` acts as a fallback.


### Log scrubbing

Scrub sensitive data from log messages before the Forwarder sends them to Datadog.

| CloudFormation parameter | Terraform input | Environment variable | Description |
|---|---|---|---|
| `RedactIp` | `redact_ip` | `REDACT_IP` | Scrubs IP addresses. |
| `RedactEmail` | `redact_email` | `REDACT_EMAIL` | Scrubs email addresses. |
| `DdScrubbingRule` | `dd_scrubbing_rule` | `DD_SCRUBBING_RULE` | Scrubs text matching a [regular expression][18]. |
| `DdScrubbingRuleReplacement` | `dd_scrubbing_rule_replacement` | `DD_SCRUBBING_RULE_REPLACEMENT` | Replacement text for matches. |

### Log filtering (optional)

Control which logs the Forwarder sends to Datadog by matching their messages. If a log message matches both `ExcludeAtMatch` and `IncludeAtMatch`, the Forwarder excludes it.

| CloudFormation parameter | Terraform input | Environment variable | Description |
|---|---|---|---|
| `ExcludeAtMatch` | `exclude_at_match` | `EXCLUDE_AT_MATCH` | Excludes log messages matching a [regular expression][18]. |
| `IncludeAtMatch` | `include_at_match` | `INCLUDE_AT_MATCH` | Includes only log messages matching a [regular expression][18]. |

### Failed event storage

By default, when the Forwarder can't deliver a batch of logs to Datadog, it stores the batch instead of dropping it. The Forwarder stores failed batches in a dedicated S3 bucket that the deployment creates, unless you provide your own bucket. The deployment also creates an EventBridge Scheduler rule that invokes the Forwarder every 6 hours to resend the stored batches.

Stored objects expire automatically after 30 days by default. If you supply your own bucket, you manage retention yourself.

| CloudFormation parameter | Terraform input | Environment variable | Description |
|---|---|---|---|
| `DdStoreFailedEvents` | `dd_store_failed_events` | `DD_STORE_FAILED_EVENTS` | Enables failed event storage. |
| `DdScheduleRetryFailedEvents` | `dd_schedule_retry_failed_events` | N/A | Enables the EventBridge Scheduler retry rule. |
| `DdScheduleRetryInterval` | `dd_schedule_retry_interval` | N/A | Minutes between retry attempts. |
| `DdForwarderExistingBucketName` | `dd_forwarder_existing_bucket_name` | N/A | Configures an existing bucket. |
| `FailedEventsRetentionInDays` | `failed_events_retention_in_days` | N/A | Days before stored objects expire.  |

### AWS PrivateLink and VPC

AWS PrivateLink supports the `us`, `ap1`, `ap2`, and `uk1` Datadog sites. The Forwarder needs PrivateLink endpoints for two hostnames: `http-intake.logs.<site>` and `api.<site>`. Create a VPC endpoint for each, following the documentation to [Connect to Datadog over AWS PrivateLink][5].

To deploy the Forwarder inside a VPC:

| CloudFormation parameter | Terraform input | Environment variable | Description |
|---|---|---|---|
| `DdUseVPC` | `dd_use_vpc` | N/A | Enables the Forwarder to be configured within a VPC. |
| `VPCSecurityGroupIds` | `vpc_security_group_ids` | N/A | Security groups attached to the Forwarder. |
| `VPCSubnetIds` | `vpc_subnet_ids` | N/A | Subnets the Forwarder is attached to. |

In addition to the Datadog PrivateLink endpoint, the Forwarder's own AWS API calls need to reach their respective AWS services from inside the VPC. Add a VPC endpoint for each AWS service the Forwarder uses based on your configuration:
- **Amazon S3**: Always required.
- **AWS Secrets Manager, AWS Systems Manager, or AWS Key Management Service**: Required depending on how you supply the Datadog API key.
- **Amazon SQS**: Required if you use SQS as an event source.

If your Datadog site doesn't support AWS PrivateLink, you can send logs through a proxy instead:

| CloudFormation parameter | Terraform input | Environment variable | Description |
|---|---|---|---|
| `DdHttpProxyURL` | `dd_http_proxy_url` | `HTTP_PROXY`<br>`HTTPS_PROXY` | Proxy endpoint to send logs and API requests through. |
| `DdNoProxy` | `dd_no_proxy` | `NO_PROXY` | Comma-separated list of domains to exclude from the proxy. |
| `DdUrl` | `dd_url` | `DD_URL` | Hostname used to build the URL that the Forwarder sends logs to. |
| `DdPort` | `dd_port` | `DD_PORT` | Port used with `DdUrl`. |
| `DdApiUrl` | `dd_api_url` | `DD_API_URL` | Endpoint URL to validate the Datadog API key against. |
| `DdNoSsl` | `dd_no_ssl` | `DD_NO_SSL` | Connects to the proxy over HTTP. |
| `DdSkipSslValidation` | `dd_skip_ssl_validation` | `DD_SKIP_SSL_VALIDATION` | Skips server certificate validation when connecting to the proxy over HTTPS with a self-signed certificate. |
| `DdCompressionLevel` | `dd_compression_level` | `DD_COMPRESSION_LEVEL` | Compression level from `0` (disabled) to `9` (best compression). |

### FIPS

<div class="alert alert-warning">
Running the FIPS binary in a region that doesn't support AWS FIPS endpoints for every AWS service the Forwarder relies on can lead to runtime errors. See <a href="https://aws.amazon.com/compliance/fips/">FIPS endpoints by service</a>.
</div>

A FIPS 140-3 flavor of the Datadog Forwarder is also available. It uses the [Go Cryptographic Module v1.26.0](https://go.dev/doc/security/fips140#go-cryptographic-module-v1260), validated under [Cryptographic Module Certificate #5581][4], and calls [AWS FIPS endpoints](https://aws.amazon.com/compliance/fips/). CloudFormation and Terraform deploy the FIPS flavor automatically in all AWS regions in the `aws-us-gov` partition. The FIPS flavor is also available in `us-east-1`, `us-east-2`, `us-west-1`, and `us-west-2`.

| CloudFormation parameter | Terraform input | Environment variable | Description |
|---|---|---|---|
| `Fips` | `fips` | N/A | Forces the usage of the FIPS 140-3 validated flavor. |

### Advanced

| CloudFormation parameter | Terraform input | Environment variable | Description |
|---|---|---|---|
| `AdditionalTargetLambdaArns` | `additional_target_lambda_arns` | `DD_ADDITIONAL_TARGET_LAMBDAS` | Comma-separated list of Lambda function ARNs that the Forwarder invokes asynchronously with the same event. Don't create circular dependencies, such as Lambda functions that forward each other's logs. Datadog recommends an [SNS fanout architecture](https://aws.amazon.com/blogs/compute/fanout-s3-event-notifications-to-multiple-endpoints/) instead. |
| `AdditionalLayerArns` | `additional_layers` | N/A | Additional layers to attach to the Forwarder Lambda function, such as the [Datadog Lambda Extension][1]. |

## Troubleshooting

To increase the Forwarder's log verbosity, set `DD_LOG_LEVEL` to `DEBUG`. After you finish troubleshooting, reset the log level to limit log volume.

[1]: https://docs.datadoghq.com/serverless/libraries_integrations/extension/
[2]: https://docs.datadoghq.com/logs/guide/send-aws-services-logs-with-the-datadog-lambda-function/#set-up-triggers
[3]: https://registry.terraform.io/modules/DataDog/log-lambda-forwarder-datadog/aws/latest
[4]: https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/5581
[5]: https://docs.datadoghq.com/agent/guide/private-link/
[12]: https://datadog-cloudformation-template.s3.amazonaws.com/aws/forwarder/v6/latest.yaml
[17]: https://docs.datadoghq.com/account_management/workload_identity_federation/#create-an-aws-intake-mapping
[18]: https://github.com/google/re2/wiki/syntax
[19]: https://docs.datadoghq.com/integrations/amazon_web_services/#resource-collection
[20]: https://regex101.com

<!--
NOTE: Front matter for the docs page goes in the pull config, not in this file:
- title: Datadog Forwarder
- aliases: carry over the aliases from the current README front matter
  (/serverless/troubleshooting/installing_the_forwarder/, /serverless/forwarder/,
  /serverless/libraries_integrations/forwarder/)
- further_reading: links to the Lambda Extension, the send-aws-services-logs guide, and the
  CHANGELOG
- dependencies: the GitHub URL of this file
Don't start this file with an H1. The docs build ignores it and uses the title from the pull config.
-->
