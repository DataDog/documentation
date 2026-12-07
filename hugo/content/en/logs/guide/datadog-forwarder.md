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
This page documents the Datadog Forwarder v6. If you run the Forwarder v5, expand the <strong>Forwarder v5</strong> section under each heading, or see <a href="#migrate-from-v5-to-v6">Migrate from v5 to v6</a>. To check your version, open the Forwarder Lambda function in the AWS console and find the value of the <code>dd_forwarder_version</code> tag.
</div>

## Overview

The Datadog Forwarder is an AWS Lambda function that sends logs from AWS services to Datadog. It forwards logs from CloudWatch log groups, S3 buckets, SNS topics, EventBridge events, and Kinesis data streams.

To collect metrics, traces, and logs from your own Lambda functions, use the [Datadog Lambda Extension][1].

<!-- partial {{% collapse-content title="Forwarder v5" level="h3" expanded=false id="v5-overview" %}} partial -->

The Forwarder v5 also forwards Lambda enhanced metrics and traces. The Forwarder v6 forwards logs only. To keep collecting Lambda enhanced metrics and traces after you migrate, use the [Datadog Lambda Extension][1].

<!-- TODO: Take the remaining v5 overview content from the v5 README "Overview" section. -->

<!-- partial {{% /collapse-content %}} partial -->

## Prerequisites

### Permissions

To deploy the Forwarder with the default options, the IAM role or user you deploy with needs the following permissions:

<!--
TODO: Verify this list against what the v6 CloudFormation template and Terraform module
create. Your draft has a TODO for this too. Add a short reason for each permission, as your draft
suggests.
-->

```json
{
    "Effect": "Allow",
    "Action": [
        "cloudformation:*",
        "secretsmanager:CreateSecret",
        "secretsmanager:TagResource",
        "s3:CreateBucket",
        "s3:GetObject",
        "s3:PutEncryptionConfiguration",
        "s3:PutBucketPublicAccessBlock",
        "iam:CreateRole",
        "iam:GetRole",
        "iam:PassRole",
        "iam:PutRolePolicy",
        "iam:AttachRolePolicy",
        "lambda:CreateFunction",
        "lambda:GetFunction",
        "lambda:GetFunctionConfiguration",
        "lambda:GetLayerVersion",
        "lambda:InvokeFunction",
        "lambda:PutFunctionConcurrency",
        "lambda:AddPermission",
        "lambda:TagResource",
        "logs:CreateLogGroup",
        "logs:DescribeLogGroups",
        "logs:PutRetentionPolicy"
    ],
    "Resource": "*"
}
```

<!-- partial {{% collapse-content title="Forwarder v5" level="h4" expanded=false id="v5-permissions" %}} partial -->

<!--
NOTE: This section is an h4 because it sits under the h3 "Permissions" heading.
TODO: Copy the v5 permissions, including the IAM statements, from the v5 README "Permissions"
section. Drop this section if the v5 and v6 permissions turn out to be identical.
-->

<!-- partial {{% /collapse-content %}} partial -->

## Installation

**Note**: The Datadog Forwarder supports the `arm64` architecture only.

Before you install the Forwarder, confirm that you have the [required permissions](#permissions).

<!--
NOTE: The first tab must be titled exactly "CloudFormation" so existing ?tab=cloudformation links
keep working. The tab titles here must match the tab titles in the v5 section below.
-->

<!-- xxx tabs xxx -->
<!-- xxx tab "CloudFormation" xxx -->

<!--
TODO: Launch Stack buttons for the commercial and GovCloud v6 templates. Wrap the
GovCloud button in a site-region shortcode (gov, gov2) inside partial comments, as the v5 README
does. Confirm the v6 template URLs. The publish script suggests aws/forwarder/v6/latest.yaml.
-->

1. Log in to your AWS account, and deploy the CloudFormation stack with the **Launch Stack** button above.
2. Enter your API key in `DdApiKeySecretArn` or `DdApiKeySsmParameterName`, and select your `DdSite`.
3. Click **Create stack**, and wait for the creation to complete.
4. [Set up triggers][2] for the Forwarder.

<!-- TODO: Confirm the steps above for v6. -->

<!-- xxz tab xxx -->
<!-- xxx tab "CloudFormation StackSets" xxx -->

<!-- TODO: Is there a v6 StackSets template? Add the StackSets steps for v6. -->

<!-- xxz tab xxx -->
<!-- xxx tab "Terraform" xxx -->

Install the Forwarder with the [Datadog Forwarder Terraform module][3], version 2.1.0 or later, and set `use_v6` to `true`:

```hcl
module "datadog_forwarder" {
  source  = "DataDog/log-lambda-forwarder-datadog/aws"
  version = "~> 2.1"

  use_v6 = true
  # TODO: Add the minimum required variables for v6.
}
```

After the Forwarder is deployed, [set up triggers][2].

<!-- xxz tab xxx -->
<!-- xxx tab "Manual" xxx -->

<!-- TODO: Add the v6 manual installation steps (function runtime, handler, artifact location). -->

After the Forwarder is deployed, [set up triggers][2].

<!-- xxz tab xxx -->
<!-- xxx tab "AWS CLI" xxx -->

<!--
TODO: Add the v6 AWS CLI installation steps, including an `aws cloudformation create-stack`
example with the v6 template URL, and `aws cloudformation create-stack-set` and
`create-stack-instances` examples for multi-account installs.
-->

After the Forwarder is deployed, [set up triggers][2].

<!-- xxz tab xxx -->
<!-- xxz tabs xxx -->

<!-- partial {{% collapse-content title="Forwarder v5" level="h3" expanded=false id="v5-installation" %}} partial -->

<!--
NOTE: Tabs inside a collapsed section are supported. Use the same tab titles as the v6 tabs above.
The v5 README calls the second tab "Multi-Region & Multi-Account (AWS Organizations)". Rename it
to "CloudFormation StackSets" here so the tab groups stay in sync.
TODO: Copy the v5 install tabs, including the commercial and GovCloud template URLs, from the v5
README "Installation" section.
-->

<!-- xxx tabs xxx -->
<!-- xxx tab "CloudFormation" xxx -->

<!-- TODO: v5 CloudFormation steps. -->

<!-- xxz tab xxx -->
<!-- xxx tab "CloudFormation StackSets" xxx -->

<!-- TODO: v5 StackSets steps. -->

<!-- xxz tab xxx -->
<!-- xxx tab "Terraform" xxx -->

<!-- TODO: v5 Terraform steps (module without use_v6). -->

<!-- xxz tab xxx -->
<!-- xxx tab "Manual" xxx -->

<!-- TODO: v5 manual steps. -->

<!-- xxz tab xxx -->
<!-- xxx tab "AWS CLI" xxx -->

<!-- TODO: v5 AWS CLI steps. -->

<!-- xxz tab xxx -->
<!-- xxz tabs xxx -->

<!-- partial {{% /collapse-content %}} partial -->

## Upgrade

### Upgrade to a new version

<!--
NOTE: Keep this heading text. Three docs pages link to #upgrade-to-a-new-version.
TODO: Steps for upgrading within v6, for each install method. Keep the v5 step that has
customers note the dd_forwarder_version tag before upgrading, in case they need to roll back.
-->

### Migrate from v5 to v6

Before you migrate, review these breaking changes:

<!--
TODO: Confirm each item, and add the action customers need to take for each.
-->

- **Logs only**: The Forwarder v6 doesn't forward Lambda enhanced metrics or traces. Use the [Datadog Lambda Extension][1] instead.
- **Regular expressions**: The Forwarder v6 uses RE2 syntax for `INCLUDE_AT_MATCH`, `EXCLUDE_AT_MATCH`, `DD_SCRUBBING_RULE`, and `DD_MULTILINE_LOG_REGEX_PATTERN`. Patterns that use lookaheads, lookbehinds, or backreferences prevent the Forwarder from starting.
- **Error reporting**: Invocations that fail to send logs, or that receive unsupported events, are reported as errors in AWS Lambda. Expect a higher error rate than with v5.
- **Failed event storage**: Failed events are stored under a new S3 key path.
- **SQS sources**: Event source mappings must specify `ReportBatchItemFailures` in `FunctionResponseTypes`.
- **Removed environment variables and parameters**: <!-- TODO: List the removed environment variables and parameters, based on the v6 template. Confirm whether DdOrgUuid is intentionally removed. -->
- **Removed metrics**: The `aws.dd_forwarder.*` metrics are no longer emitted. <!-- TODO: Replacement for aws.dd_forwarder.logs_forwarded? -->

<!-- xxx tabs xxx -->
<!-- xxx tab "CloudFormation" xxx -->

<!--
TODO: Migration steps from the v5 stack to the v6 template. Does updating the stack in
place keep the same Lambda function and its triggers?
-->

<!-- xxz tab xxx -->
<!-- xxx tab "CloudFormation StackSets" xxx -->

<!-- TODO: StackSets migration steps. -->

<!-- xxz tab xxx -->
<!-- xxx tab "Terraform" xxx -->

1. Update the module to version 2.1.0 or later, and set `use_v6` to `true`.
2. Run `terraform plan`, and review the plan. The function's runtime, handler, and code source change in place, and the function isn't replaced. Terraform also adds an `aws_lambda_function_event_invoke_config` resource.
3. Run `terraform apply`.

<!-- xxz tab xxx -->
<!-- xxx tab "Manual" xxx -->

<!-- TODO: Manual migration steps. -->

<!-- xxz tab xxx -->
<!-- xxx tab "AWS CLI" xxx -->

<!-- TODO: AWS CLI migration steps. -->

<!-- xxz tab xxx -->
<!-- xxz tabs xxx -->

After you migrate:

<!-- TODO: Add the remaining post-migration checks. -->

- If you configured failed event storage, confirm that it's empty before you migrate, or reprocess the stored events.
- Remove deprecated environment variables from the function. The Forwarder logs a warning at startup for each deprecated variable it finds.

<!-- partial {{% collapse-content title="Forwarder v5" level="h3" expanded=false id="v5-upgrade" %}} partial -->

<!--
TODO: Copy the general v5 upgrade steps from the v5 README "Upgrade to a new version" section.
Keep only the version notes for real breaking changes (v5.0.0 and the v3.0.0 migration), and link
to CHANGELOG.md for the rest.
-->

<!-- partial {{% /collapse-content %}} partial -->

## Configuration

<!--
NOTE: Datadog recommends changing settings through CloudFormation or Terraform, not by editing
the Lambda function directly. Keep that guidance from the v5 README "Adjusting forwarder settings"
section.
TODO: One table per group. Each row maps the CloudFormation parameter to its environment variable
and Terraform variable, which replaces the separate CloudFormation and Manual tabs in the v5 README.
Take values from the v6 template.yaml.
-->

### Required

| CloudFormation parameter | Environment variable | Terraform variable | Description |
|---|---|---|---|
| `DdApiKeySecretArn` | `DD_API_KEY_SECRET_ARN` | `dd_api_key_secret_arn` | <!-- TODO --> |
| `DdSite` | `DD_SITE` | `dd_site` | <!-- TODO --> |

### Lambda function (optional)

<!-- TODO: Table. -->

### Log forwarding (optional)

<!-- TODO: Table. -->

### Log scrubbing (optional)

<!-- TODO: Table. -->

### Log filtering (optional)

<!-- NOTE: Keep this heading text. A docs page links to #log-filtering-optional. -->
<!-- TODO: Table. Mention RE2 syntax and link to the RE2 syntax reference. -->

### Advanced (optional)

<!-- TODO: Table, including the new Fips, AdditionalLayerArns, and FailedEventsRetentionInDays parameters. -->

### Service tag setting

<!--
TODO: How does v6 set the service tag? v5 uses the tags cache (DdFetchLambdaTags,
DdFetchLogGroupTags), which v6 removes.
-->

<!-- partial {{% collapse-content title="Forwarder v5" level="h3" expanded=false id="v5-configuration" %}} partial -->

<!--
NOTE: This section is an h3 because it sits at the end of the h2 "Configuration" section, after
the v6 h3 subsections. Headings inside it are h4. They repeat the v6 heading text, so their slugs
get a -1 suffix and the v6 headings keep the original anchors.
TODO: Copy the v5 parameter reference (CloudFormation, Terraform, and Manual tabs) and the v5
"Service Tag Setting" section from the v5 README "Parameters" section.
-->

<!-- partial {{% /collapse-content %}} partial -->

## Advanced

### Send logs to multiple destinations

<!-- TODO: Does AdditionalTargetLambdaArns still work the same way in v6? -->

### AWS PrivateLink support

<!-- TODO -->

### Amazon VPC and proxy support

<!-- TODO: v6 removes DdUseVPC. Describe the v6 behavior. -->

### Scheduled retry

<!-- TODO: v6 failed event storage (S3 or SQS), retry behavior, and the new S3 key path. -->

<!-- partial {{% collapse-content title="Forwarder v5" level="h3" expanded=false id="v5-advanced" %}} partial -->

<!-- TODO: Copy the v5 content from the v5 README "Advanced" section, including DdUseVPC. -->

<!-- partial {{% /collapse-content %}} partial -->

## Troubleshooting

<!--
TODO: v6 topics, such as startup failures from invalid regular expressions, higher Lambda
error rates, and SQS event source mapping configuration.
-->

<!-- partial {{% collapse-content title="Forwarder v5" level="h3" expanded=false id="v5-troubleshooting" %}} partial -->

<!-- TODO: Copy the v5 content from the v5 README "Troubleshooting" section. -->

<!-- partial {{% /collapse-content %}} partial -->

## FIPS

<!-- NOTE: v6 only, so this section has no Forwarder v5 collapsed section. -->

The Datadog Forwarder v6 is also available as a FIPS 140-3 compiled binary, validated under [Cryptographic Module Certificate #5581][4]. To deploy it, set the `Fips` parameter to `true`. The FIPS binary is available in the AWS GovCloud regions and in `us-east-1`, `us-east-2`, `us-west-1`, and `us-west-2`.

<div class="alert alert-warning">
Running the FIPS binary in a region that doesn't support FIPS endpoints for every AWS service the Forwarder calls can cause runtime errors. See <a href="https://aws.amazon.com/compliance/fips/">FIPS endpoints by service</a>.
</div>

<!-- TODO: Confirm the Fips parameter name and values, and the Terraform variable for FIPS. -->

[1]: https://docs.datadoghq.com/serverless/libraries_integrations/extension/
[2]: https://docs.datadoghq.com/logs/guide/send-aws-services-logs-with-the-datadog-lambda-function/#set-up-triggers
[3]: https://registry.terraform.io/modules/DataDog/log-lambda-forwarder-datadog/aws/latest
[4]: https://csrc.nist.gov/projects/cryptographic-module-validation-program/certificate/5581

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
