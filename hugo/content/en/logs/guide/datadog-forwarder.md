---
title: Datadog Forwarder (PREVIEW - DOCS-16645)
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
This page documents the Datadog Forwarder v6. If you run the Forwarder v5, expand the <strong>Forwarder v5</strong> section under each heading, or see <a href="#migrate-from-v5-to-v6">Migrate from v5 to v6</a>.
</div>

## Overview

The Datadog Forwarder is an AWS Lambda function that sends logs from AWS services to Datadog. It forwards logs from CloudWatch log groups, S3 buckets, SNS topics, EventBridge events, and Kinesis data streams.

To collect metrics, traces, and logs from your own Lambda functions, use the [Datadog Lambda Extension][1].

{{% collapse-content title="Forwarder v5" level="h3" expanded=false id="v5-overview" %}}

The Forwarder v5 also forwards Lambda enhanced metrics and traces. Datadog recommends using the [Datadog Lambda Extension][1] to get that telemetry.

{{% /collapse-content %}}

## Prerequisites

<div class="alert alert-info">
The Datadog Forwarder supports the <code>arm64</code> architecture only.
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
If you want to deploy the Forwarder v5, set the template URL to `https://datadog-cloudformation-template.s3.us-east-1.amazonaws.com/aws/forwarder/latest.yaml` in the following steps.
{{% /collapse-content %}}

{{< tabs >}}
{{% tab "CloudFormation" %}}
<!--
TODO: Launch Stack buttons for the commercial and GovCloud v6 templates. Wrap the
GovCloud button in a site-region shortcode (gov, gov2) inside partial comments, as the v5 README
does. Confirm the v6 template URLs. The publish script suggests aws/forwarder/v6/latest.yaml.
-->
<!-- Nabil: I got rid of the buttons and opted for embedded links -->
This deployment method is dedicated to a single AWS account and region. If you're looking to deploy the Forwarder in multiple regions or accounts, we recommend using [CloudFormation (Multi-Region)](#CloudFormation StackSets) and  [CloudFormation (Multi-Account)](#CloudFormation StackSets) to avoid repeating the steps below.

### AWS Console
{{% site-region region="gov,gov2" %}}
1. Open [CloudFormation Stacks][13] in the AWS Console.
{{% /site-region %}}
{{% site-region region="us,us3,us5,eu,ap1,ap2,uk1" %}}
1. Open [CloudFormation Stacks][6] in the AWS Console.
{{% /site-region %}}
2. Under **Parameters**, specify your API key in `DdApiKey` and {{< region-param key="dd_site" code="true" >}} in `DdSite`. You can also configure other optional parameters if needed.
3. Under **Capabilities**, enable AWS CloudFormation to create IAM resources, then click **Create stack**.

### AWS CLI
1. Create the stack (replace `<datadog-api-key>`):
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
This deployment method is dedicated to multiple regions within a single AWS account. If you're looking to deploy the Forwarder in multiple accounts and regions, we recommend using [CloudFormation (Multi-Account)](#CloudFormation StackSets) to avoid repeating the steps below.

### AWS Console
{{% site-region region="gov,gov2" %}}
1. Open [CloudFormation StackSets][14] in the AWS Console.
{{% /site-region %}}
{{% site-region region="us,us3,us5,eu,ap1,ap2,uk1" %}}
1. Open [CloudFormation StackSets][7] in the AWS Console.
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
1. Create the stack set (replace `<datadog-api-key>`):
   ```bash
   aws cloudformation create-stack-set \
     --stack-set-name datadog-forwarder \
     --template-url https://datadog-cloudformation-template.s3.us-east-1.amazonaws.com/aws/forwarder/v6/latest.yaml \
     --parameters ParameterKey=DdApiKey,ParameterValue=<datadog-api-key> ParameterKey=DdSite,ParameterValue=<datadog-site> \
     --capabilities CAPABILITY_IAM \
     --permission-model SELF_MANAGED
   ```
2. Deploy stack instances to your account across the target regions:
   ```bash
   aws cloudformation create-stack-instances \
     --stack-set-name datadog-forwarder \
     --accounts <account-id> \
     --regions <region-1> <region-2>
   ```
3. Wait for the stack instances to finish deploying:
   ```bash
   aws cloudformation describe-stack-set-operation \
     --stack-set-name datadog-forwarder \
     --operation-id <operation-id>
   ```
{{% /tab %}}

{{% tab "CloudFormation (Multi-Account)" %}}
This deployment method is dedicated to multiple accounts and regions.

You must be logged into your **AWS Organizations management account** to use this deployment method, and [trusted access for CloudFormation StackSets][8] must already be enabled in AWS Organizations (this is a one-time setup).

### AWS Console
{{% site-region region="gov,gov2" %}}
1. Deploy from the organization management account using [CloudFormation StackSets][14].
{{% /site-region %}}
{{% site-region region="us,us3,us5,eu,ap1,ap2,uk1" %}}
1. Deploy from the organization management account using [CloudFormation StackSets][7].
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
5. Choose **Deploy to organization** and specify target organizational units (OUs) or individual accounts, along with the regions where you want to deploy the Forwarder.

### AWS CLI
1. Create the stack set with service-managed permissions (replace `<datadog-api-key>`):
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
2. Deploy stack instances to the target organizational units or accounts across the target regions:
   ```bash
   aws cloudformation create-stack-instances \
     --stack-set-name datadog-forwarder \
     --deployment-targets OrganizationalUnitIds=<ou-id-1>,<ou-id-2> \
     --regions <region-1> <region-2>
   ```
3. Wait for the stack instances to finish deploying:
   ```bash
   aws cloudformation describe-stack-set-operation \
     --stack-set-name datadog-forwarder \
     --operation-id <operation-id>
   ```
{{% /tab %}}

{{% tab "Terraform" %}}
Datadog maintains a Terraform [module][3] that deploys the Forwarder in any number of AWS accounts and regions.

```hcl
module "datadog_forwarder" {
  source  = "DataDog/log-lambda-forwarder-datadog/aws"
  version = "~> 2.0"

  use_v6     = true
  dd_api_key = "<datadog-api-key>"
  dd_site    = "<datadog-site>"
}
```

For all configuration options and details, including multi-region and multi-account deployments, see the [module][3] documentation.
{{% /tab %}}

{{< /tabs >}}


After your Forwarder deployment is done, [set up triggers][2].
## Upgrade

### Upgrade to a new version
<!-- Keep this heading text. Three docs pages link to #upgrade-to-a-new-version -->

Before you upgrade, open the Forwarder Lambda function in the AWS console and note the value of the `dd_forwarder_version` tag, in case you need to roll back.

{{< tabs >}}
{{% tab "CloudFormation" %}}

#### AWS Console
{{% site-region region="gov,gov2" %}}
1. Open [CloudFormation Stacks][15] in the console.
{{% /site-region %}}
{{% site-region region="us,us3,us5,eu,ap1,ap2,uk1" %}}
1. Open [CloudFormation Stacks][10] in the console.
{{% /site-region %}}
2. Find your Datadog Forwarder stack name (defaults to `datadog-forwarder` during installation), and select it.
3. Under **Stack actions**, click **Create change set for current stack**.
4. Under **Change set type**, select **Drift aware change set**.
5. Under **Prepare template**, select **Replace existing template**.
{{% site-region region="gov,gov2" %}}
6. Under **Specify template**, select **Amazon S3 URL** and enter `https://datadog-cloudformation-template-us-gov.s3.us-gov-west-1.amazonaws.com/aws/forwarder/v6/latest.yaml`. You can also replace `latest` with a specific version published in [GitHub releases][9]. Click **Next**.
{{% /site-region %}}
{{% site-region region="us,us3,us5,eu,ap1,ap2,uk1" %}}
6. Under **Specify template**, select **Amazon S3 URL** and enter `https://datadog-cloudformation-template.s3.amazonaws.com/aws/forwarder/v6/latest.yaml`. You can also replace `latest` with a specific version published in [GitHub releases][9]. Click **Next**.
{{% /site-region %}}
7. Under **Parameters**, change the parameters values if needed, then click **Next**.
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
   Replace `datadog-forwarder` with your stack name in the steps below if needed.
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
{{% tab "CloudFormation (Multi-Region & Multi-Account)" %}}

If your stack set uses service-managed permissions (deployed across multiple AWS accounts through AWS Organizations), you must be logged into your **AWS Organizations management account** to upgrade it.

#### AWS Console
{{% site-region region="gov,gov2" %}}
1. Open [CloudFormation StackSets][16] in the console.
{{% /site-region %}}
{{% site-region region="us,us3,us5,eu,ap1,ap2,uk1" %}}
1. Open [CloudFormation StackSets][11] in the console.
{{% /site-region %}}
2. Find your Datadog Forwarder stack set name (defaults to `datadog-forwarder` during installation), and select it.
3. Under **Actions**, click **Edit StackSet details**.
4. Under **Prepare template**, choose **Replace current template**.
{{% site-region region="gov,gov2" %}}
5. Under **Specify template**, select **Amazon S3 URL** and enter `https://datadog-cloudformation-template-us-gov.s3.us-gov-west-1.amazonaws.com/aws/forwarder/v6/latest.yaml`. You can also replace `latest` with a specific version published in [GitHub releases][9]. Click **Next**.
{{% /site-region %}}
{{% site-region region="us,us3,us5,eu,ap1,ap2,uk1" %}}
5. Under **Specify template**, select **Amazon S3 URL** and enter `https://datadog-cloudformation-template.s3.us-east-1.amazonaws.com/aws/forwarder/v6/latest.yaml`. You can also replace `latest` with a specific version published in [GitHub releases][9]. Click **Next**.
{{% /site-region %}}
6. Under **Parameters**, change the parameters values if needed, then click **Next**.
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
   Replace `datadog-forwarder` with your stack set name in the steps below if needed.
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
3. Wait for the operation to finish applying to every stack instance:
   ```bash
   aws cloudformation describe-stack-set-operation \
     --stack-set-name datadog-forwarder \
     --operation-id <operation-id>
   ```

{{% /tab %}}
{{% tab "Terraform" %}}

<div class="alert alert-info">
Running <code>terraform plan</code> (or running <code>terraform apply</code> directly) fetches the latest minor Forwarder version.
</div>

1. Within your Terraform stack importing the `datadog_forwarder` module, update the `version` argument to the [latest module version][3]. Datadog recommends pinning the major module version with `~>` to avoid unattended breaking changes.
2. Run `terraform plan` and review the plan, especially when you're upgrading to a new major module version.
3. Run `terraform apply`.

{{% /tab %}}

{{< /tabs >}}

### Migrate from v5 to v6

The Datadog Forwarder v6 is a complete rewrite from Python to Go, scoped to forwarding logs only.

Before you [upgrading](#upgrade-to-a-new-version), make sure to read the following:
- Lambda traces, custom and enhanced (`aws.lambda.enhanced.*`) metrics are now handled by the [Datadog Lambda Extension][1]. If you relied on any of these, ensure to [attach it as a layer](#advanced).
- Tags enrichment from CloudWatch log groups and S3 buckets are now handed on our side. Make sure [Resource Collection][19] is enabled in your AWS integration.
- Plain Datadog API key (`DD_API_KEY`) configured as a environment variable has been deleted for security reasons. Ensure you use one of our supported [authentication](#authentication) methods instead. |
- [Failed event storage](#failed-event-storage) is now enabled by default. If you already had it enabled, expand the [drain the failed event storage]() steps below.
- Using SQS as an event source requires `ReportBatchItemFailures` to be configured in the event source mapping's `FunctionResponseTypes`. Datadog does not manage it for you.

{{% collapse-content title="Drain the failed event storage" level="h3" expanded=false id="migration-failed-event-storage" %}}

1. Check if failed-event storage is enabled (replace `datadog-forwarder` if needed):
```bash
aws lambda get-function-configuration \
  --function-name datadog-forwarder \
  --query 'Environment.Variables.DD_STORE_FAILED_EVENTS'
```

1. If that returns `true`, drain the storage by manually invoking the Forwarder:
```bash
aws lambda invoke \
  --function-name datadog-forwarder \
  --payload '{"retry":true}' \
  --cli-binary-format raw-in-base64-out \
  /dev/stdout
```

{{% /collapse-content %}}

{{% collapse-content title="Regular expressions" level="h3" expanded=false id="migration-regular-expressions" %}}

The Datadog Forwarder now uses Go's native [regular expression engine (RE2)][18]. This can introduces breaking behaviors based on how you previously configured [log scrubbing](#log-scrubbing) and [log filtering](#log-filtering):
- Lookahead (`(?=...)`, `(?!...)`), lookbehind (`(?<=...)`, `(?<!...)`), and backreferences are no longer supported.
- Shorthand character classes are now ASCII-only by default:
  - `\d` only matches `0`-`9`.
  - `\w` only matches `a`-`z`, `A`-`Z`, `0`-`9`, and `_`.
  - `\s` only matches plain whitespace.

They previously also matched non-ASCII equivalents, such as accented letters, and a pattern using these can silently stop matching text it used to match.
To match Unicode characters, use `\p{L}` for any letter or `\p{Nd}` for any digit instead.

Capture groups are still supported, but their syntax changes from `\g<capture_group_name>` to `${capture_group_name}`.

Check which of these environment variables you have configured (replace `datadog-forwarder` if needed):
```bash
aws lambda get-function-configuration \
    --function-name datadog-forwarder \
    --query 'Environment.Variables.{INCLUDE_AT_MATCH:INCLUDE_AT_MATCH,EXCLUDE_AT_MATCH:EXCLUDE_AT_MATCH,DD_SCRUBBING_RULE:DD_SCRUBBING_RULE,DD_MULTILINE_LOG_REGEX_PATTERN:DD_MULTILINE_LOG_REGEX_PATTERN}'
```

If you're not sure whether a pattern is affected, paste it into [regex101.com][20] with the "Golang" flavor selected and confirm it still matches what you expect. See the [RE2 syntax reference][18] if needed.

{{% /collapse-content %}}

#### Check whether this affects you

If you answer yes to any of these, resolve it first.

| Do you currently... | Then... |
|---|---|
| Rely on  produced by the Forwarder? | Attach the [Datadog Lambda Extension][1] using `AdditionalLayerArns` (CloudFormation) or `additional_layers` (Terraform) before you upgrade. See the warning below. |
| Use the `DD_FETCH_*_TAGS` or `DD_ENRICH_*_TAGS` environment variables to pull S3, log group, or Lambda tags into your logs? | Make sure [Resource Collection][19] is enabled in your AWS integration. Tag enrichment now happens automatically on the Datadog side. |
| Supply the Datadog API key through the plaintext `DD_API_KEY` environment variable? | Use one of the methods described in [Authentication](#authentication) instead. |
| Set `INCLUDE_AT_MATCH`, `EXCLUDE_AT_MATCH`, `DD_SCRUBBING_RULE`, `DD_SCRUBBING_RULE_REPLACEMENT`, or `DD_MULTILINE_LOG_REGEX_PATTERN`? | These now use RE2 syntax. See [Regular expression compatibility](#regular-expression-compatibility) below. |
| Use SQS as an event source? | Set `ReportBatchItemFailures` in the event source mapping's `FunctionResponseTypes`. |
| Have pending events in failed-event storage? | Drain them before or after upgrading: `aws lambda invoke --function-name <forwarder-name> --payload '{"retry":true}' --cli-binary-format raw-in-base64-out /dev/stdout` |

#### Removed environment variables

| Environment variable | Change or reason |
|---|---|
| `DD_API_KEY` | Use `DD_API_KEY_SECRET_ARN`, `DD_API_KEY_SSM_NAME`, or `DD_KMS_API_KEY` instead. |
| `DD_USE_COMPRESSION` | Set `DD_COMPRESSION_LEVEL=0` to disable compression. |
| `DD_USE_VPC` | No longer needed for the Forwarder to work within a VPC. |
| `DD_FORWARD_LOG` | The Forwarder only forwards logs. |
| `DD_MAX_WORKERS` | Concurrency is fixed internally and no longer configurable. |
| `DD_TAGS_CACHE_TTL_SECONDS`, `DD_FETCH_S3_TAGS`, `DD_FETCH_LOG_GROUP_TAGS`, `DD_FETCH_LAMBDA_TAGS`, `DD_FETCH_STEP_FUNCTIONS_TAGS`, `DD_ENRICH_S3_TAGS`, `DD_ENRICH_CLOUDWATCH_TAGS` | Tag enrichment now happens on the Datadog side. |
| `DD_TRACE_INTAKE_URL`, `DD_TRACE_ENABLED` | Traces are handled by the [Datadog Lambda Extension][1] instead. |
| `DD_ENHANCED_METRICS` | Enhanced metrics are handled by the [Datadog Lambda Extension][1] instead. |

If you still set a removed environment variable, the Forwarder logs a warning at startup and ignores it. Check your logs after deploying to catch anything you missed.

<!-- #### Upgrade procedure

Follow the steps for your deployment method under [Upgrade to a new version](#upgrade-to-a-new-version). A few things specific to migrating from v5:

- **CloudFormation**: after creating the change set, expect `Forwarder`/`ForwarderRole` and `DdApiKeySecret` to show as `Modify`, and `ForwarderEventInvokeConfig` to show as `Add`. The forwarder's failed-event storage bucket (`ForwarderBucket`/`ForwarderBucketPolicy`) is usually left alone, since `DdStoreFailedEvents` defaults to `true`. It may show as `Remove` if you set `DdStoreFailedEvents=false`, or point at an existing bucket or SQS queue — if so, make sure the bucket is empty first, since the change set fails rather than delete a non-empty bucket.
- **CloudFormation StackSets**: validate the change on a single stack instance first (open its **Stack ID** link from the **Stack instances** tab to reach the underlying stack directly), before updating the StackSet itself. When you do update the StackSet, set **Failure tolerance** to `0` and **Maximum concurrent accounts** to `1`, so the rollout proceeds one account/region at a time and stops at the first failure.

##### Manually

If you installed the Forwarder without CloudFormation or Terraform, update it directly (replace `<function-name>`):

1. Update the function code to the Go Forwarder zip:
   ```bash
   aws lambda update-function-code \
     --function-name <function-name> \
     --zip-file fileb://aws-dd-forwarder-<version>.zip \
     --architectures arm64
   ```
2. Update the runtime and handler:
   ```bash
   aws lambda update-function-configuration \
     --function-name <function-name> \
     --runtime provided.al2023 \
     --handler bootstrap
   ```
3. Convert any `DD_API_KEY` environment variable to `DD_API_KEY_SECRET_ARN`, `DD_API_KEY_SSM_NAME`, or `DD_KMS_API_KEY`, and remove any other variable listed under [Removed environment variables](#removed-environment-variables).
4. Disable Lambda's default async-invoke retries, since the Forwarder v6 handles retries itself through failed-event storage:
   ```bash
   aws lambda put-function-event-invoke-config \
     --function-name <function-name> \
     --maximum-retry-attempts 0
   ```

#### Validating

After upgrading, confirm that logs are still arriving in Datadog from each source you use, at the same volume and shape as before. If something looks wrong, contact [Datadog support][21]. -->

## Configuration

<div class="alert alert-warning">
Avoid editing the Datadog Forwarder resources and configuration, such as the lambda function and its environment variables, directly in the console or with the AWS CLI. Always configure it through CloudFormation parameters or Terraform inputs to avoid drifting and silent changes the next time you [upgrade](#upgrade).
</div>

The following sections establish a non-exhaustive list of configuration applicable to the Datadog Forwarder. If you're looking for a complete list of options, we recommend taking a look at the [CloudFormation template][12] and the [Terraform module][3].



### Authentication

{{% site-region region="gov,gov2" %}}
<div class="alert alert-danger">
Workload Identity Federation isn't available for your selected Datadog site.
</div>
{{% /site-region %}}

The Datadog Forwarder requires a Datadog API key to authenticate, using one of the following methods:
| Environment variable | Cloudformation parameter | Terraform input | Description |
|---|---|---|---|
| `DD_SITE` | `DdSite` | `dd_site` | A Datadog site used to authenticate and send logs to. |
| — | `DdApiKey` | `dd_api_key` | Datadog API key, stored automatically in a new Secrets Manager secret. Ignored if `DdApiKeySecretArn` is set. |
| `DD_API_KEY_SECRET_ARN` | `DdApiKeySecretArn` | `dd_api_key_secret_arn` | ARN of an existing Secrets Manager secret holding the Datadog API key. |
| `DD_API_KEY_SSM_NAME` | `DdApiKeySsmParameterName` | `dd_api_key_ssm_parameter_name` | Name of an AWS System Manager parameter holding the Datadog API key. |
| `DD_ORG_UUID` | `DdOrgUuid` | `dd_org_uuid` | A Datadog organization UUID used to authenticate with [Workload Identity Federation](https://docs.datadoghq.com/account_management/workload_identity_federation/). It requires to [configure an intake mapping][17]. |
| `DD_DELEGATED_AUTH_REFRESH_INTERVAL_MINS` | `DdDelegatedAuthRefreshIntervalMins` | `dd_delegated_auth_refresh_interval_mins` | Minutes between API key refreshes attempts when using Workload Identify Federation. |

### Log forwarding

| Environment variable | Cloudformation parameter | Terraform input | Description |
|---|---|---|---|
| `DD_TAGS` | `DdTags` | `dd_tags` | Comma-separated list of tags added to all forwarded logs. |
| `DD_SOURCE` | `DdSource` | `dd_source` | Overrides the `source` attribute for all forwarded logs. |
| `DD_MULTILINE_LOG_REGEX_PATTERN` | `DdMultilineLogRegexPattern` | `dd_multiline_log_regex_pattern` | A [regular expression][18] used to detect the start of a new multiline log entry. |

### Log scrubbing

Scrub sensitive data from log messages before the Forwarder sends them to Datadog.

| Environment variable | Cloudformation parameter | Terraform input | Description |
|---|---|---|---|
| `REDACT_IP` | `RedactIp` | `redact_ip` | Scrubs IP addresses. |
| `REDACT_EMAIL` | `RedactEmail` | `redact_email` | Scrubs email addresses. |
| `DD_SCRUBBING_RULE` | `DdScrubbingRule` | `dd_scrubbing_rule` | Scrubs matching a [regular expression][18]. |
| `DD_SCRUBBING_RULE_REPLACEMENT` | `DdScrubbingRuleReplacement` | `dd_scrubbing_rule_replacement` | Replacement text for matches. |

### Log filtering

Control which logs the Forwarder sends to Datadog by matching their messages. The exclusion takes priority over the inclusion.

| Environment variable | Cloudformation parameter | Terraform input | Description |
|---|---|---|---|
| `EXCLUDE_AT_MATCH` | `ExcludeAtMatch` | `exclude_at_match` | Excludes log messages matching a [regular expression][18]. |
| `INCLUDE_AT_MATCH` | `IncludeAtMatch` | `include_at_match` | Includes only log messages matching a [regular expression][18]. |

### Failed event storage

By default, when the Forwarder can't deliver a batch of logs to Datadog, it stores the batch instead of dropping it. Failed batches are stored in a dedicated S3 bucket we create ourselves unless you provide own. Furthermore, we also create an EventBridge Scheduler rule that invokes the Forwarder every 6 hours to resend batches in the storage with the following permission:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "lambda:InvokeFunction",
      "Resource": "<ARN of the Datadog Forwarder Lambda function>"
    }
  ]
}
```

Stored objects expire automatically after 30 days by default. If you supply your own bucket, you manage retention yourself.

| Environment variable | Cloudformation parameter | Terraform input | Description |
|---|---|---|---|
| `DD_STORE_FAILED_EVENTS` | `DdStoreFailedEvents` | `dd_store_failed_events` | Enables failed event storage. |
| — | `DdScheduleRetryFailedEvents` | `dd_schedule_retry_failed_events` | Enables the EventBridge Scheduler retry rule. |
| — | `DdScheduleRetryInterval` | `dd_schedule_retry_interval` | Minutes between retry attempts. |
| — | `DdForwarderExistingBucketName` | `dd_forwarder_existing_bucket_name` | Configures an existing bucket. |
| — | `FailedEventsRetentionInDays` | `failed_events_retention_in_days` | Days before stored objects expire.  |

### AWS PrivateLink & VPC

AWS PrivateLink supports the `us`, `ap1`, `ap2`, and `uk1` Datadog sites. The Forwarder needs PrivateLink endpoints for two hostnames: `http-intake.logs.<site>` and `api.<site>`. Create a VPC endpoint for each, following the documentation to [Connect to Datadog over AWS PrivateLink][5].

To deploy the Forwarder inside a VPC:

| Environment variable | Cloudformation parameter | Terraform input | Description |
|---|---|---|---|
| — | `DdUseVPC` | `dd_use_vpc` | Enables the Forwarder to be configured within a VPC. |
| — | `VPCSecurityGroupIds` | `vpc_security_group_ids` | Security groups attached to the Forwarder. |
| — | `VPCSubnetIds` | `vpc_subnet_ids` | Subnets the Forwarder is attached to. |

In addition to the Datadog PrivateLink endpoint, the Forwarder's own AWS API calls need to reach their respective AWS services from inside the VPC. Add a VPC endpoint for each AWS service the Forwarder uses based on your configuration:
- Amazon S3 is **always** required.
- AWS Secrets Manager, AWS Systems Manager, or AWS Key Management Service, depending on how you supply the Datadog API key.
- Amazon SQS is required if you use SQS as an event source.

If your Datadog site doesn't support AWS PrivateLink, you can send logs through a proxy instead:

| Environment variable | Cloudformation parameter | Terraform input | Description |
|---|---|---|---|
| `HTTP_PROXY`<br>`HTTPS_PROXY` | `DdHttpProxyURL` | `dd_http_proxy_url` | Proxy endpoint to send logs and API requests through. |
| `NO_PROXY` | `DdNoProxy` | `dd_no_proxy` | Comma-separated list of domains to exclude from the proxy. |
| `DD_NO_SSL` | `DdNoSsl` | `dd_no_ssl` | Connects to the proxy over HTTP. |
| `DD_SKIP_SSL_VALIDATION` | `DdSkipSslValidation` | `dd_skip_ssl_validation` | Skips server certificate validation when connecting to the proxy over HTTPS with a self-signed certificate. |
| `DD_COMPRESSION_LEVEL` | `DdCompressionLevel` | `dd_compression_level` | Compression level from `0` (disabled) to `9` (best compression) for data sent through the proxy. |

### FIPS

<div class="alert alert-warning">
Running the FIPS binary in a region that doesn't support AWS FIPS endpoints for every AWS service the Forwarder relies on can lead to runtime errors. See <a href="https://aws.amazon.com/compliance/fips/">FIPS endpoints by service</a>.
</div>

The Datadog Forwarder is also available as a FIPS 140-3 flavor using the Go Cryptographic Module v1.26.0, validated under the [Cryptographic Module Certificate #5581][4] and the [AWS FIPS endpoints](https://aws.amazon.com/compliance/fips/).  validated under . It is automatically deployed in all AWS regions within the `aws-us-gov` partition when installed with CloudFormation and Terraform. It is also available in `us-east-1`, `us-east-2`, `us-west-1`, and `us-west-2`.

| Environment variable | Cloudformation parameter | Terraform input | Description |
|---|---|---|---|
| — | `Fips` | `fips` | Forces the usage of the FIPS 140-3 validated flavor. |

### Advanced

| Environment variable | Cloudformation parameter | Terraform input | Description |
|---|---|---|---|
| `DD_LOG_LEVEL` | `DdLogLevel` | `dd_log_level` | Forwarder's own log verbosity. |
| `DD_ADDITIONAL_TARGET_LAMBDAS` | `AdditionalTargetLambdaArns` | `additional_target_lambda_arns` | Comma-separated list of lambda function ARNs to invoke asynchronously with the same event (avoid creating circular dependencies with lambda functions logging each others' logs). |
| — | `AdditionalLayerArns` | `additional_layers` | Additional layers to attach to the Forwarder Lambda function, such as the [Datadog Lambda Extension][1]. |

## Troubleshooting

{{% collapse-content title="Service tag priority" level="h3" expanded=false id="service-tag-priority" %}}

The value of the `service` tag is determined based on multiple inputs, ranked by priority from highest to lowest:
1. If the log message is a JSON payload with a `ddtags` key which contains a `service` tag, it takes priority.
2. If `DD_TAGS` environment variable is configured and contains a `service` tag, it takes priority.
3. Otherwise, the log `source` acts as a fallback.

{{% /collapse-content %}}

<!--
TODO: v6 topics, such as startup failures from invalid regular expressions, higher Lambda
error rates, and SQS event source mapping configuration.
-->

{{% collapse-content title="Forwarder v5" level="h3" expanded=false id="v5-troubleshooting" %}}

<!-- TODO: Copy the v5 content from the v5 README "Troubleshooting" section. -->

{{% /collapse-content %}}

[1]: https://docs.datadoghq.com/serverless/libraries_integrations/extension/
[2]: https://docs.datadoghq.com/logs/guide/send-aws-services-logs-with-the-datadog-lambda-function/#set-up-triggers
[3]: https://registry.terraform.io/modules/DataDog/log-lambda-forwarder-datadog/aws/latest
[4]: https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/5581
[5]: https://docs.datadoghq.com/agent/guide/private-link/
[6]: https://console.aws.amazon.com/cloudformation/home#/stacks/create/review?stackName=datadog-forwarder&templateURL=https://datadog-cloudformation-template.s3.amazonaws.com/aws/forwarder/latest.yaml
[7]: https://console.aws.amazon.com/cloudformation/home#/stacksets/create
[8]: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/stacksets-orgs-activate-trusted-access.html
[9]: https://github.com/DataDog/datadog-serverless-functions/releases
[10]: https://console.aws.amazon.com/cloudformation/home#/stacks/
[11]: https://console.aws.amazon.com/cloudformation/home#/stacksets
[12]: https://datadog-cloudformation-template.s3.amazonaws.com/aws/forwarder/v6/latest.yaml
[13]: https://console.amazonaws-us-gov.com/cloudformation/home#/stacks/create/review?stackName=datadog-forwarder&templateURL=https://datadog-cloudformation-template-us-gov.s3.us-gov-west-1.amazonaws.com/aws/forwarder/v6/latest.yaml
[14]: https://console.amazonaws-us-gov.com/cloudformation/home#/stacksets/create
[15]: https://console.amazonaws-us-gov.com/cloudformation/home#/stacks/
[16]: https://console.amazonaws-us-gov.com/cloudformation/home#/stacksets
[17]: https://docs.datadoghq.com/account_management/workload_identity_federation/#configure-aws-intake-mapping-in-datadog
[18]: https://github.com/google/re2/wiki/syntax
[19]: https://docs.datadoghq.com/integrations/amazon_web_services/#resource-collection
[20]: https://regex101.com
[21]: https://docs.datadoghq.com/help/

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
