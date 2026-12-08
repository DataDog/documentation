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

The Forwarder v5 also forwards Lambda enhanced metrics and traces. Datadog highly recommend to use the [Datadog Lambda Extension][1] to get that telemetry.

{{% /collapse-content %}}

### FIPS

The Datadog Forwarder is also available as a FIPS 140-3 compiled binary validated under [Cryptographic Module Certificate #5581][4]. It is automatically deployed in all AWS regions within the `aws-us-gov` partition and is also available in `us-east-1`, `us-east-2`, `us-west-1`, and `us-west-2`.

<div class="alert alert-warning">
Running the FIPS binary in a region that doesn't support FIPS endpoints for every AWS service the Forwarder relies on can lead to runtime errors. See <a href="https://aws.amazon.com/compliance/fips/">FIPS endpoints by service</a>.
</div>


## Prerequisites

### Permissions

To deploy the Forwarder, the IAM role or user you deploy with needs the following permissions:

<!--
TODO: Verify this list against what the v6 CloudFormation template and Terraform module
create. Your draft has a TODO for this too. Add a short reason for each permission, as your draft
suggests.
-->
<!-- Nabil: done (json cannot embed comments)-->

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

<!-- Nabil: Dropped this V5 permission section because deploy-time permissions are the same or non-breaking (only adds). -->

<!-- Nabil: I think we should have only one Cloudformation button pointing either on the commercial or the Gov template based on the current Datadog site chosed by customers in the UI. -->
<!-- Same reasoning for the links: the links are partition-aware (https://datadog-cloudformation-template.s3.amazonaws.com/aws/forwarder/v6/latest.yaml or https://datadog-cloudformation-template-us-gov.s3.us-gov-west-1.amazonaws.com/aws/forwarder/v6/latest.yaml) -->
<!-- This statement should be applied to all Installation and Update sections (and any other ones requiring partition/site awareness) -->
<!-- Commercial: https://console.aws.amazon.com/cloudformation/home#/stacks/create/review?stackName=datadog-forwarder&templateURL=https://datadog-cloudformation-template.s3.amazonaws.com/aws/forwarder/v6/latest.yaml -->
<!-- Gov: https://console.aws.amazon.com/cloudformation/home#/stacks/create/review?stackName=datadog-forwarder&templateURL=https://datadog-cloudformation-template-us-gov.s3.us-gov-west-1.amazonaws.com/aws/forwarder/v6/latest.yaml -->
## Installation

<div class="alert alert-info">
The Datadog Forwarder supports the <code>arm64</code> architecture only.
</div>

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
1. Open [CloudFormation Stacks](https://console.aws.amazon.com/cloudformation/home#/stacks/create/review?stackName=datadog-forwarder&templateURL=https://datadog-cloudformation-template.s3.amazonaws.com/aws/forwarder/latest.yaml) in the AWS Console.
6. Under **Parameters**, specify your API key in `DdApiKey` and (TODO: DD-Site-aware) in `DdSite`. You can also configure other optional parameters if needed.
6. Under **Capabilities**, enable AWS CloudFormation to create IAM resources, then click **Create stack**.

### AWS CLI
1. Create the stack (replace `<datadog-api-key>`):
   ```bash
   aws cloudformation create-stack \
     --stack-name datadog-forwarder \
     --template-url https://datadog-cloudformation-template.s3.amazonaws.com/aws/forwarder/v6/latest.yaml \
     --parameters ParameterKey=DdApiKey,ParameterValue=<datadog-api-key> ParameterKey=DdSite,ParameterValue=<datadog-site> \
     --capabilities CAPABILITY_IAM
   ```
2. Wait for the stack to finish creating:
   ```bash
   aws cloudformation wait stack-create-complete --stack-name datadog-forwarder
   ```
{{% /tab %}}

{{% tab "CloudFormation (Multi-Region)" %}}
This deployment method is dedicated to multiple regions within a single AWS account. If you're looking to deploy the Forwarder in multiple accounts and regions, we recommend using [CloudFormation (Multi-Account)](#CloudFormation StackSets) to avoid repeating the steps below.

### AWS Console
1. Open [CloudFormation StackSets](https://console.aws.amazon.com/cloudformation/home#/stacksets/create) in the AWS Console.
2. In the **Permissions** section, optionally provide an IAM admin role ARN, or leave the default IAM execution role name (`AWSCloudFormationStackSetExecutionRole`).
3. In the **Specify template** section:
    1. Select **Amazon S3 URL**.
    1. Enter the Forwarder template URL: `https://datadog-cloudformation-template.s3.us-east-1.amazonaws.com/aws/forwarder/v6/latest.yaml` (TODO: DD-Site-aware).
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

You must be logged into your **AWS Organizations management account** to use this deployment method, and [trusted access for CloudFormation StackSets](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/stacksets-orgs-activate-trusted-access.html) must already be enabled in AWS Organizations (this is a one-time setup).

### AWS Console
1. Deploy from the organization management account using [CloudFormation StackSets](https://console.aws.amazon.com/cloudformation/home#/stacksets/create).
2. In the **Permissions** section, choose **Service-managed permissions**. This option allows CloudFormation StackSets to create the necessary IAM roles in target accounts automatically.
3. In the **Specify template** section:
    1. Select **Amazon S3 URL**.
    1. Enter the Forwarder template URL: `https://datadog-cloudformation-template.s3.us-east-1.amazonaws.com/aws/forwarder/v6/latest.yaml` (TODO: DD-Site-aware).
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
   ```bash
   aws cloudformation create-stack-set \
     --stack-set-name datadog-forwarder \
     --template-url https://datadog-cloudformation-template.s3.us-east-1.amazonaws.com/aws/forwarder/v6/latest.yaml \
     --parameters ParameterKey=DdApiKey,ParameterValue=<datadog-api-key> ParameterKey=DdSite,ParameterValue=<datadog-site> \
     --capabilities CAPABILITY_IAM \
     --permission-model SERVICE_MANAGED \
     --auto-deployment Enabled=true,RetainStacksOnAccountRemoval=false
   ```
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
Datadog maintains a Terraform [module](https://registry.terraform.io/modules/DataDog/log-lambda-forwarder-datadog/aws/latest) that can be used to deploy the Forwarder in any number of AWS accounts and regions.

```hcl
module "datadog_forwarder" {
  source  = "DataDog/log-lambda-forwarder-datadog/aws"
  version = "~> 2.0"

  use_v6     = true
  dd_api_key = "<datadog-api-key>"
  dd_site    = "<datadog-site>"
}
```

For all configuration options and details, including multi-region and multi-account deployments, see the [module](https://registry.terraform.io/modules/DataDog/log-lambda-forwarder-datadog/aws/latest) documentation.
{{% /tab %}}

{{< /tabs >}}


Once your Forwarder deployment is done, don't forget to [set up triggers][2].
## Upgrade

### Upgrade to a new version
<!-- Keep this heading text. Three docs pages link to #upgrade-to-a-new-version -->

Before you upgrade, open the Forwarder Lambda function in the AWS console and note the value of the `dd_forwarder_version` tag, in case you need to roll back.

{{< tabs >}}
{{% tab "CloudFormation" %}}

### AWS Console
1. Open [CloudFormation Stacks](https://console.aws.amazon.com/cloudformation/home#/stacks/) in the console.
1. Find your Datadog Forwarder stack name (defaults to `datadog-forwarder` during installation), and select it.
2. Under **Stack actions**, click **Create change set for current stack**.
3. Under **Change set type**, select **Drift aware change set**.
3. Under **Prepare template**, select **Replace existing template**.
4. Under **Specify template**, select **Amazon S3 URL** and enter `https://datadog-cloudformation-template.s3.amazonaws.com/aws/forwarder/v6/latest.yaml`(TODO: DD-Site-aware). You can also replace `latest` with a specific version published from in our [Github releases](https://github.com/DataDog/datadog-serverless-functions/releases). Click **Next**.
5. Under **Parameters**, change the parameters values if needed, then click **Next**.
6. Under **Capabilities**, enable AWS CloudFormation to create IAM resources, then click **Next**.
6. Review the change set, then click **Create change set**.
6. Wait until the change set creation, then click **Execute change set**.

### AWS CLI
1. Find your Datadog Forwarder stack name (defaults to `datadog-forwarder` during installation):
   ```bash
   aws resourcegroupstaggingapi get-resources \
     --tag-filters Key=dd_forwarder_version \
     --resource-type-filters lambda:function \
     --query "ResourceTagMappingList[].{Function:ResourceARN, StackName:Tags[?Key=='aws:cloudformation:stack-name']|[0].Value}"
   ```
   Replace `datadog-forwarder` with your stack name in the steps below if needed.
1. Create a change set:
   ```bash
   aws cloudformation create-change-set \
     --stack-name datadog-forwarder \
     --template-url https://datadog-cloudformation-template.s3.amazonaws.com/aws/forwarder/v6/latest.yaml \
     --change-set-name upgrade-forwarder \
     --deployment-mode REVERT_DRIFT \
     --capabilities CAPABILITY_IAM
   ```
  Optionally, you can add `--parameters` to change parameter values.
1. Review the change set:
   ```bash
   aws cloudformation describe-change-set \
     --stack-name datadog-forwarder \
     --change-set-name upgrade-forwarder
   ```
2. Execute the change set:
   ```bash
   aws cloudformation execute-change-set \
     --stack-name datadog-forwarder \
     --change-set-name upgrade-forwarder
   ```

{{% /tab %}}
{{% tab "CloudFormation (Multi-Region & Multi-Account)" %}}

If your stack set uses service-managed permissions (deployed across multiple AWS accounts via AWS Organizations), you must be logged into your **AWS Organizations management account** to upgrade it.

### AWS Console
1. Open [CloudFormation StackSets](https://console.aws.amazon.com/cloudformation/home#/stacksets) in the console.
1. Find your Datadog Forwarder stack set name (defaults to `datadog-forwarder` during installation), and select it.
2. Under **Actions**, click **Edit StackSet details**.
3. Under **Prepare template**, choose **Replace current template**.
4. Under **Specify template**, select **Amazon S3 URL** and enter `https://datadog-cloudformation-template.s3.us-east-1.amazonaws.com/aws/forwarder/v6/latest.yaml` (TODO: DD-Site-aware). You can also replace `latest` with a specific version published in our [Github releases](https://github.com/DataDog/datadog-serverless-functions/releases). Click **Next**.
5. Under **Parameters**, change the parameters values if needed, then click **Next**.
6. Under **Capabilities**, enable AWS CloudFormation to create IAM resources, then click **Next**.
7. Update the accounts and regions if needed, then click **Next**.
8. Review your changes, then click **Submit**.

### AWS CLI
1. Find your Datadog Forwarder stack set name (defaults to `datadog-forwarder` during installation):
   ```bash
   aws resourcegroupstaggingapi get-resources \
     --tag-filters Key=dd_forwarder_version \
     --resource-type-filters lambda:function \
     --query "ResourceTagMappingList[].{Function:ResourceARN, StackSetName:Tags[?Key=='aws:cloudformation:stack-set-name']|[0].Value}"
   ```
   Replace `datadog-forwarder` with your stack set name in the steps below if needed.
1. Update the stack set:
   ```bash
   aws cloudformation update-stack-set \
     --stack-set-name datadog-forwarder \
     --template-url https://datadog-cloudformation-template.s3.us-east-1.amazonaws.com/aws/forwarder/v6/latest.yaml \
     --capabilities CAPABILITY_IAM
   ```
   Optionally, you can add `--parameters` to change parameter values.
2. Wait for the operation to finish applying to every stack instance:
   ```bash
   aws cloudformation describe-stack-set-operation \
     --stack-set-name datadog-forwarder \
     --operation-id <operation-id>
   ```

{{% /tab %}}
{{% tab "Terraform" %}}

<div class="alert alert-info">
Running <code>terraform plan</code> (or direct <code>terraform apply</code>) will fetch the latest minor Forwarder version.
</div>

2. Within your Terraform stack importing the `datadog_forwarder` module, update the `version` argument to the [latest module version](https://registry.terraform.io/modules/DataDog/log-lambda-forwarder-datadog/aws/latest). We recommend pinning the major module version with  `~>` to avoid unattended breaking changes.
1. Run `terraform plan` and review the plan, especially when you're upgrading to a new major module version.
2. Run `terraform apply`.

{{% /tab %}}

{{< /tabs >}}

### Migrate from v5 to v6

Before you migrate, review these breaking changes:

<!--
TODO: Confirm each item, and add the action customers need to take for each.
-->
<!-- Nabil: There are many things to say (migration guide + what changed). -->
<!--  -->

- **Logs only**: The Forwarder v6 doesn't forward Lambda enhanced metrics or traces. Use the [Datadog Lambda Extension][1] instead.
- **Regular expressions**: The Forwarder v6 uses RE2 syntax for `INCLUDE_AT_MATCH`, `EXCLUDE_AT_MATCH`, `DD_SCRUBBING_RULE`, and `DD_MULTILINE_LOG_REGEX_PATTERN`. Patterns that use lookaheads, lookbehinds, or backreferences prevent the Forwarder from starting.
- **Error reporting**: Invocations that fail to send logs, or that receive unsupported events, are reported as errors in AWS Lambda. Expect a higher error rate than with v5.
- **Failed event storage**: Failed events are stored under a new S3 key path.
- **SQS sources**: Event source mappings must specify `ReportBatchItemFailures` in `FunctionResponseTypes`.
- **Removed environment variables and parameters**: <!-- TODO: List the removed environment variables and parameters, based on the v6 template. Confirm whether DdOrgUuid is intentionally removed. -->
- **Removed metrics**: The `aws.dd_forwarder.*` metrics are no longer emitted. <!-- TODO: Replacement for aws.dd_forwarder.logs_forwarded? -->

<!--
TODO: Migration steps from the v5 stack to the v6 template. Does updating the stack in
place keep the same Lambda function and its triggers?
-->
<!-- Nabil: Yes it does. I think the migration doc will just enumerate everything that changed and how to deal with it. -->
<!-- We will then tell customers to follow what's present in ###Upgrate toa new version. -->
<!-- Hence, We don't need all the tabs. -->

<!--
TODO: Copy the general v5 upgrade steps from the v5 README "Upgrade to a new version" section.
Keep only the version notes for real breaking changes (v5.0.0 and the v3.0.0 migration), and link
to CHANGELOG.md for the rest.
-->
<!-- Nabil: I'm still wondering if we should use a CHANGELOG.md or just enumerate briefly all the major changes -->

## Configuration

<div class="alert alert-danger">
Avoid editing the Datadog Forwarder resources and configuration, such as the Lambda function and its environment variables, directly in the console or with the AWS CLI. Always configure it through CloudFormation parameters or Terraform inputs to avoid drifting and silent changes the next time you [upgrade](#upgrade) it.
</div>

The table below is a non-exhaustive list of CloudFormation parameters and Terraform inputs that can be used to configure the Datadog Forwarder. If you're looking for all possible options, take a look at the [CloudFormation template](TODO LINK) and the [Terraform module](https://registry.terraform.io/modules/DataDog/log-lambda-forwarder-datadog/aws/latest).

| Environment variable | Cloudformation parameter | Terraform input | Description |
|---|---|---|---|
| — | `DdApiKey` | `dd_api_key` | Datadog API key that will be automatically stored in AWS Secrets Manager. |
| `DD_API_KEY_SECRET_ARN` | `DdApiKeySecretArn` | `dd_api_key_secret_arn` | ARN of an Secrets Manager secret holding the Datadog API key. |
| `DD_SITE` | `DdSite` | `dd_site` | Your Datadog site. |
| — | `AdditionalLayerArns` | `additional_layers` | Additional Lambda layers to attach to the forwarder lambda function. |
| `DD_TAGS` | `DdTags` | `dd_tags` | Comma-separated list of tags added to all forwarded logs. |
| `DD_SOURCE` | `DdSource` | `dd_source` | Overrides the `source` attribute for all forwarded logs. |
| `REDACT_IP`<br>`REDACT_EMAIL` | `RedactIp`<br>`RedactEmail` | `redact_ip`<br>`redact_email` | Scrubs IP addresses or email addresses in log messages. |
| `DD_SCRUBBING_RULE`<br>`DD_SCRUBBING_RULE_REPLACEMENT` | `DdScrubbingRule`<br>`DdScrubbingRuleReplacement` | `dd_scrubbing_rule`<br>`dd_scrubbing_rule_replacement` | Scrubs matching log message with a custom regular expression, optionally with replacement text. |
| `DD_MULTILINE_LOG_REGEX_PATTERN` | `DdMultilineLogRegexPattern` | `dd_multiline_log_regex_pattern` | Regular expression used to detect the start of a new multiline log entry. |
| `EXCLUDE_AT_MATCH`<br>`INCLUDE_AT_MATCH` | `ExcludeAtMatch`<br>`IncludeAtMatch` | `exclude_at_match`<br>`include_at_match` | Excludes or includes log messages matching a regular expression. The exclusion takes priority over the inclusion. |
| `DD_STORE_FAILED_EVENTS` | `DdStoreFailedEvents` | `dd_store_failed_events` | Enables storage of failed events for a later retry. |
| `DD_ADDITIONAL_TARGET_LAMBDAS` | `AdditionalTargetLambdaArns` | `additional_target_lambda_arns` | Comma-separated list of lambda ARNs to invoke asynchronously with the same event. |
| `DD_LOG_LEVEL` | `DdLogLevel` | `dd_log_level` | Forwarder's own log verbosity. |

{{% collapse-content title="AWS PrivateLink & VPC" level="h3" expanded=false id="privatelink-vpc" %}}

AWS PrivateLink supports the `us`, `ap1`, `ap2`, and `uk1` Datadog sites. The Forwarder needs PrivateLink endpoints for two hostnames: `http-intake.logs.<site>` and `api.<site>`. Create a VPC endpoint for each, following the documentation to [Connect to Datadog over AWS PrivateLink][5].

To deploy the Forwarder inside a VPC:

| Environment variable | Cloudformation parameter | Terraform input | Description |
|---|---|---|---|
| — | `DdUseVPC` | `dd_use_vpc` | Enables the Forwarder to be configured within a VPC. |
| — | `VPCSecurityGroupIds` | `vpc_security_group_ids` | Security groups attached to the Forwarder. |
| — | `VPCSubnetIds` | `vpc_subnet_ids` | Subnets the Forwarder is attached to. |

In addition to the Datadog PrivateLink endpoint, the Forwarder's own AWS API calls need to reach their respective AWS services from inside the VPC. Add a VPC endpoint for each AWS service the Forwarder uses based on your configuration:
- Amazon S3 is **always** required.
- AWS Secrets Manager, AWS Systems Manager or AWS Key Management Service based on how you supply the Datadog API key.
- Amazon SQS is required if you use SQS as an event source.

If your Datadog site doesn't support AWS PrivateLink, you can send logs through a proxy instead:

| Environment variable | Cloudformation parameter | Terraform input | Description |
|---|---|---|---|
| `HTTP_PROXY`<br>`HTTPS_PROXY` | `DdHttpProxyURL` | `dd_http_proxy_url` | Proxy endpoint to send logs and API requests through. |
| `NO_PROXY` | `DdNoProxy` | `dd_no_proxy` | Comma-separated list of domains to exclude from the proxy. |
| `DD_NO_SSL` | `DdNoSsl` | `dd_no_ssl` | Connects to the proxy using HTTP. |
| `DD_SKIP_SSL_VALIDATION` | `DdSkipSslValidation` | `dd_skip_ssl_validation` | Skips server certificate validation when connecting to the proxy over HTTPS with self-signed certificate. |

{{% /collapse-content %}}

{{% collapse-content title="Failed event storage" level="h3" expanded=false id="failed-event-storage" %}}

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

{{% /collapse-content %}}

## Troubleshooting

{{% collapse-content title="Service tag priority" level="h3" expanded=false id="failed-event-storage" %}}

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
