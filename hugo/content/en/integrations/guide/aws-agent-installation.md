---
title: Install Datadog Instrumentation through the AWS Integration
description: "Instrument your Amazon EC2 instances, AWS Lambda functions, and Amazon EKS clusters directly from the AWS integration."
further_reading:
- link: "https://docs.datadoghq.com/integrations/guide/aws-agent-installation-technical-reference/"
  tag: "Documentation"
  text: "How Datadog instrumentation through the AWS integration works"
- link: "/containers/guide/operator-eks-addon/"
  tag: "Documentation"
  text: "Install the Datadog Operator as an Amazon EKS add-on"
- link: "https://docs.datadoghq.com/integrations/amazon_web_services/"
  tag: "Documentation"
  text: "AWS Integration"
- link: "https://docs.datadoghq.com/integrations/guide/aws-manual-setup/"
  tag: "Documentation"
  text: "AWS Manual Setup Guide"
- link: "https://docs.datadoghq.com/agent/guide/why-should-i-install-the-agent-on-my-cloud-instances/"
  tag: "Documentation"
  text: "Why install the Datadog Agent on your cloud instances?"
- link: "https://docs.datadoghq.com/agent/fleet_automation/"
  tag: "Documentation"
  text: "Fleet Automation"
- link: "https://docs.datadoghq.com/agent/configuration/"
  tag: "Documentation"
  text: "Agent Configuration"
- link: "https://docs.datadoghq.com/serverless/aws_lambda/"
  tag: "Documentation"
  text: "Serverless Monitoring for AWS Lambda"
- link: "https://docs.datadoghq.com/serverless/aws_lambda/configuration/"
  tag: "Documentation"
  text: "Configure Serverless Monitoring for AWS Lambda"
- link: "https://docs.datadoghq.com/serverless/aws_lambda/instrumentation/"
  tag: "Documentation"
  text: "Instrumenting AWS Lambda"
- link: "https://docs.datadoghq.com/serverless/aws_lambda/troubleshooting/"
  tag: "Documentation"
  text: "Troubleshoot AWS Lambda Monitoring"
- link: "https://docs.datadoghq.com/account_management/workload_identity_federation/"
  tag: "Documentation"
  text: "Workload Identity Federation"
---

## Overview

The [AWS integration][1] collects metrics, events, and logs from Amazon CloudWatch without installing anything on your resources. Datadog instrumentation collects telemetry data from inside your AWS workloads that CloudWatch alone can't provide, including host-level metrics, distributed traces (APM), live processes, and detailed logs.

You can instrument your AWS workloads directly from Datadog, without connecting to each host or redeploying each function. Enable instrumentation while you set up the AWS integration, or at any time afterward.

## Supported workloads

| Workload | What Datadog installs |
|---|---|
| Amazon EC2 instances | The Datadog Agent |
| AWS Lambda functions | The Datadog Lambda extension and, for supported runtimes, the Datadog tracing layer that matches the function's runtime |
| Amazon EKS clusters | The Datadog Operator EKS add-on and the Datadog Agent |

For Lambda functions, Datadog also offers remote instrumentation, a separate product. To decide which to use, see the following section.

<div class="alert alert-warning">A Lambda function can be managed by only one Datadog instrumentation product. Datadog skips any function that remote instrumentation already manages, and skips any function you instrumented yourself.</div>

## Choose between the AWS integration and remote instrumentation

Datadog offers two ways to add instrumentation to Lambda functions without redeploying them yourself:

- **Instrumentation through the AWS integration**, covered by this guide, is managed entirely from Datadog. Datadog updates your functions with the AWS integration IAM role created by the CloudFormation stack, and deploys no compute into your account.
- **[Remote instrumentation][9]** deploys a Datadog instrumenter function, `datadog-remote-instrumenter`, into your own account. That function applies the instrumentation and keeps it in place.

Both add the same Datadog Lambda extension and tracing layers, and both restore instrumentation that is changed outside of Datadog. They differ in where the work runs, how functions are selected, and what you install.

| Aspect | Instrumentation through the AWS integration | Remote instrumentation |
|---|---|---|
| Workloads | Amazon EC2 instances, AWS Lambda functions, and Amazon EKS clusters | AWS Lambda functions |
| What runs in your account for Lambda instrumentation | No Datadog compute. Datadog calls the AWS APIs with the AWS integration IAM role created by the CloudFormation stack | The instrumenter Lambda function |
| Scope of setup | One CloudFormation stack per AWS account | One CloudFormation stack per account and region |
| Selecting functions | You write a query on function attributes, select specific functions, or add all eligible functions. Datadog shows the matched set before you save | You write targeting rules on function names and tags, with logical operators |
| Functions that match later | Instrumented automatically, whether they were created after you saved the rule or started matching it after a tag change | Instrumented automatically when they match your targeting rules |
| How instrumented functions authenticate | [Workload Identity Federation][16], with no Datadog API key on the function | A Datadog API key with Remote Configuration enabled |
| Datadog permissions | Hosts Read and Agent Install | Serverless AWS Instrumentation Read and Write |
| Removing instrumentation | Remove from Datadog, before you delete the CloudFormation stack. Deleting the stack does not remove instrumentation | Delete the CloudFormation stack in that region |

<div class="alert alert-warning">Instrumentation through the AWS integration is not remote instrumentation, and you remove it differently. Don't follow the remote instrumentation removal steps for functions instrumented through the AWS integration: deleting the CloudFormation stack leaves the instrumentation in place and takes away the permissions Datadog needs to remove it. See <a href="#remove-datadog-instrumentation">Remove Datadog instrumentation</a>.</div>

Both products deploy a CloudFormation stack in your account. The stack for remote instrumentation also creates a CloudTrail trail and supporting resources. For what the stack in this guide creates, including the EventBridge resources that send change events to Datadog, see [How Datadog instrumentation through the AWS integration works][6].

Use instrumentation through the AWS integration when you want to instrument EC2 instances, Lambda functions, and EKS clusters from one place, or when you want to narrow the function list by region, runtime, and memory size.

Use remote instrumentation when you want to match on the tags in `DD_TAGS`. Both products can match on AWS resource tags.

## Prerequisites

For all workloads, confirm the following:

- **CloudFormation access**: You can approve a CloudFormation stack in the target AWS account. Instrumentation deploys a stack in your account, so you (or a teammate) need permission to review and create it. For the required permissions and why they're needed, see the [Required AWS permissions](#required-aws-permissions) section.
- **Datadog permissions**: Viewing instrumentation rules requires the **Hosts Read** permission. Creating, editing, or deleting rules requires the **Agent Install** permission.

### Amazon EC2 instances

- **SSM Agent**: The [AWS Systems Manager (SSM) Agent][2] must already be present on the target instances. Datadog installs the Agent through SSM and can't install the SSM Agent for you, so instances built from custom AMIs without the SSM Agent are not eligible. Datadog flags these instances so you can address them.
- **Supported platforms**: Linux (x86_64 and arm64) and Windows (x86_64). macOS and Windows on arm64 are not supported.
- **AWS partition**: The instance must be in the commercial `aws` partition. Instances in AWS GovCloud or the AWS China partitions are not supported.
- **Access to AWS Secrets Manager**: Each instance reads its Datadog API key from Secrets Manager using its own IAM role. Datadog grants the role this access, but a permissions boundary, service control policy (SCP), or VPC endpoint policy can still block it. Any of these that apply must allow `secretsmanager:GetSecretValue` on `arn:aws:secretsmanager:*:<ACCOUNT_ID>:secret:/datadog/ec2-instrumenter/*`. Instances without internet access need a [Secrets Manager VPC endpoint][19].

### AWS Lambda functions

- **Resource collection**: [Resource collection][10] must be enabled on the AWS integration. Datadog uses it to list your functions and preview which ones a rule matches.
- **AWS partition**: The function must be in the commercial `aws` partition. Functions in AWS GovCloud or the AWS China partitions are not supported, because Lambda instrumentation authenticates through [Workload Identity Federation][16], which does not support those partitions.
- **Package type**: The function must use the Zip package type. Container image functions are not supported, because Datadog instrumentation is distributed as Lambda layers, which container image functions can't use.
- **Architecture**: The function must use a single architecture, either `x86_64` or `arm64`.
- **Lambda@Edge**: The function must not be a Lambda@Edge function. Datadog excludes both the replicas and the functions they replicate.
- **Layer count**: AWS limits a function to five layers. Datadog adds two layers, or one for OS-only runtimes, so the function must have room for them after its existing layers.
- **Supported runtimes**:

  | Runtime | Versions |
  |---|---|
  | Node.js | 16.x, 18.x, 20.x, 22.x, 24.x, 26.x |
  | Python | 3.8, 3.9, 3.10, 3.11, 3.12, 3.13, 3.14 |
  | Ruby | 3.2, 3.3, 3.4, 4.0 |
  | Java | 8 (`java8` and `java8.al2`), 11, 17, 21, 25 |
  | .NET | 6, 8, 10 |
  | OS-only | `provided.al2` and `provided.al2023` (extension layer only, no tracing layer) |

Datadog marks any function that doesn't meet these conditions as ineligible in the rule preview, so you can see what is excluded before you apply a rule.

### Amazon EKS clusters

- **AWS partition**: The cluster must be in the commercial `aws` partition. Clusters in AWS GovCloud or the AWS China partitions are not supported.
- **Kubernetes version**: The cluster must run Amazon EKS Kubernetes 1.27 or later.
- **AWS Marketplace access**: The AWS account must be able to accept the agreement for the Datadog Operator EKS add-on. The CloudFormation setup handles this one-time, account-level agreement.
- **Supported add-on version**: Datadog Operator EKS add-on version `v0.1.31-eksbuild.1` or later must be available for the cluster's AWS region, Kubernetes version, and EKS platform version.
- **Existing Datadog Operator add-on**: The cluster must not have a `datadog_operator` add-on that Datadog did not install.
- **Existing AWS Secrets Store CSI Driver Provider add-on**: If the `aws-secrets-store-csi-driver-provider` add-on is already installed, its configuration must set `secrets-store-csi-driver.syncSecret.enabled` to `true`. Datadog doesn't modify the configuration of an existing add-on.
- **Existing Pod Identity association**: The `datadog-agent/datadog-ascp-sync` service account must not have an existing Pod Identity association unless it matches an association Datadog previously created.
- **Supported clusters**: The cluster must be in the `ACTIVE` state, all workloads must run on Amazon EC2-backed nodes, and at least one node must run Linux. Other EC2 nodes can run Linux or Windows. Clusters with EKS Fargate profiles are not supported.

Datadog marks clusters in an unsupported AWS partition, clusters with EKS Fargate profiles, and clusters running Kubernetes versions earlier than 1.27 as ineligible in the rule preview. Datadog verifies the remaining prerequisites during instrumentation.

## Required AWS permissions

{{% aws-agent-installation %}}

The following sections list the permissions that all workloads share, followed by the permissions specific to each workload.

### Change notification permissions

These permissions let Datadog react to changes to your AWS resources. They apply to every workload:

| Permission | Why Datadog needs it |
|---|---|
| `events:PutRule`, `events:PutTargets`, `events:DescribeRule`, `events:ListTargetsByRule`, `events:RemoveTargets`, `events:DeleteRule` | Set up the change notifications that let Datadog react to resource changes |
| `iam:GetRole`, `iam:PassRole` | Read and pass the EventBridge cross-region role. Both are restricted to the `datadog-eventbridge-cross-region-role` role, and `iam:PassRole` is further restricted to the EventBridge service |

### Amazon EC2 permissions

| Permission | Why Datadog needs it |
|---|---|
| `ec2:DescribeInstances` | Find your instances and check which ones match your rule (state, tags, OS, architecture) |
| `ssm:DescribeInstanceInformation` | Confirm the SSM Agent is running before Datadog attempts anything |
| `ssm:GetDocument`, `ssm:CreateDocument`, `ssm:UpdateDocument`, `ssm:UpdateDocumentDefaultVersion` | Publish the install script in your account and keep it up to date |
| `ssm:SendCommand`, `ssm:ListCommandInvocations` | Run the install and confirm when it finishes |
| `secretsmanager:DescribeSecret`, `secretsmanager:CreateSecret` | Store the API key so it is never passed in a command |
| `iam:CreateRole`, `iam:CreateInstanceProfile`, `iam:AddRoleToInstanceProfile`, `iam:AttachRolePolicy`, `iam:PutRolePolicy`, `iam:PassRole`, `ec2:AssociateIamInstanceProfile`, and the matching `Get` and `List` reads | Give an instance the minimum access it needs in case it does not have an IAM role: reachable by Systems Manager, and able to read its own API key secret |
| `iam:Detach*`, `iam:Delete*`, `iam:RemoveRoleFromInstanceProfile`, `ec2:Disassociate*`, `ec2:DescribeIamInstanceProfileAssociations` | Cleanly undo the resources above when you uninstall |
| `ecs:ListClusters`, `ecs:ListContainerInstances` | Recognize Amazon Elastic Container Service (ECS) container instances so Datadog skips them (they are handled at the cluster level) |

`iam:CreateRole` and `iam:PassRole` are the most sensitive grants. `iam:CreateRole` is restricted to role names matching `datadog-ec2-instrumenter/datadog-ssm-*` in your account, and `iam:PassRole` is further restricted to the Amazon EC2 service.

### AWS Lambda permissions

| Permission | Why Datadog needs it |
|---|---|
| `lambda:ListFunctions` | Find the functions in your account and region |
| `cloudfront:ListDistributions` | Identify Lambda@Edge functions so Datadog skips them |
| `lambda:GetFunctionConfiguration`, `lambda:ListTags` | Read a function's configuration and tags to check which functions match your rule |
| `lambda:UpdateFunctionConfiguration` | Add the Datadog layers and environment variables, and remove them on uninstall |
| `lambda:GetLayerVersion` | Satisfy the AWS requirement that every layer submitted during a function update be authorized, including your own unchanged layers |

Lambda instrumentation needs no Secrets Manager, Systems Manager, or IAM write permissions. Function reads and updates are restricted to Lambda functions in your own account.

### Amazon EKS permissions

Datadog uses the following permissions for EKS instrumentation:

| Permission | Why Datadog needs it |
|---|---|
| `eks:DescribeCluster`, `eks:ListFargateProfiles` | Read the selected cluster's status and exclude clusters with Fargate profiles |
| `eks:DescribeAddonVersions` | Select a Datadog Operator add-on version that supports the cluster's Kubernetes and EKS platform versions |
| `eks:CreateAddon`, `eks:DescribeAddon`, `eks:UpdateAddon`, `eks:DescribeUpdate`, `eks:DeleteAddon`, `eks:TagResource` | Install and manage the Datadog Operator, AWS Secrets Store CSI Driver Provider, and EKS Pod Identity Agent add-ons |
| `eks:CreatePodIdentityAssociation`, `eks:DescribePodIdentityAssociation`, `eks:ListPodIdentityAssociations`, `eks:DeletePodIdentityAssociation` | Give the credential synchronization service account access to its scoped IAM role |
| `secretsmanager:DescribeSecret`, `secretsmanager:CreateSecret`, `secretsmanager:TagResource`, `secretsmanager:DeleteSecret` | Create the cluster-specific API key and Service Access Token secrets, reuse existing ones that Datadog created, and delete Datadog-owned copies during uninstall |
| `secretsmanager:PutSecretValue`, `secretsmanager:UpdateSecretVersionStage` | Store and activate a replacement Service Access Token in its secret |
| `iam:GetRole`, `iam:CreateRole`, `iam:PutRolePolicy`, `iam:PassRole`, `iam:TagRole`, `iam:DeleteRolePolicy`, `iam:DeleteRole` | Create the credential synchronization role, scope it to the cluster's API key and Service Access Token secrets, pass it to EKS Pod Identity, and remove the role during uninstall |
| `iam:SimulatePrincipalPolicy` | Confirm that the AWS integration role has the required EKS instrumentation permissions before installation |

Datadog creates the credential synchronization role with a permissions boundary. Its inline policy can read only the API key and Service Access Token secrets for the selected cluster. `iam:CreateRole` is restricted to role names matching `dd-eks-ascp-sync-*` in your account, and `iam:PassRole` is restricted to EKS Pod Identity (`pods.eks.amazonaws.com`).

## How it works

An **instrumentation rule** is the saved **Scope to** selection for an AWS account. It determines which resources Datadog automatically instruments, including resources that match the selection later. Datadog evaluates the selection, instruments each covered resource inside your own account, and keeps it instrumented:

1. You write a query describing the resources to cover, select specific resources, or add all eligible resources.
1. Datadog evaluates the rule against your account and records which resources it covers.
1. Datadog instruments each covered resource: on EC2, by installing the Agent through AWS Systems Manager; on Lambda, by adding the Datadog layers and environment variables to the function; on EKS, by installing the Datadog Operator and Agent.

   For EKS, Datadog also adds any missing prerequisite EKS add-ons and IAM configuration, and stores the API key and a cluster-specific Service Access Token in AWS Secrets Manager.

1. Datadog checks each resource's health after it installs or upgrades instrumentation. If a Lambda function starts failing after the change, Datadog can roll it back automatically. See [Health checks and automatic rollback](#health-checks-and-automatic-rollback).
1. Datadog maintains instrumentation on covered resources. For EC2 and Lambda, it restores instrumentation that goes missing. For EKS, the Datadog Operator maintains the Agent resources inside each covered cluster.

You approve one CloudFormation stack, one time, during initial setup. For EKS, the stack also handles the one-time Datadog Operator AWS Marketplace agreement. After that, instrumentation runs automatically from Datadog, with no new CloudFormation template to launch.

For the full technical and security details, including the AWS resources Datadog creates, the instrumentation mechanism, and how Datadog keeps instrumentation in place, see [How Datadog instrumentation through the AWS integration works][6].

### Choose how your rule matches resources

Because Datadog re-evaluates the rule over time, the query you write determines how coverage behaves as your infrastructure changes.

**To cover resources as they appear**, match tags and attributes already present in your infrastructure, such as `env:prod`. Any resource that matches is instrumented, including resources created or retagged after you save the rule. Use this when you want new matching resources monitored automatically without updating the rule.

**To cover a fixed set**, select the resources individually from the resource list. The rule matches only the resources you selected, so resources that appear later are not added.

**When a fixed set is too large to select individually**, match a tag you control, such as `datadog:true`. Apply that tag only to the resources you want instrumented. Coverage then changes only when you change the tags, so your infrastructure-as-code determines which resources are covered.

<div class="alert alert-warning">
Coverage works in both directions. When a resource stops matching the rule, Datadog removes instrumentation from it. A tag change made in AWS can therefore remove monitoring from a resource without anyone editing the rule in Datadog.
</div>

### Best practices for rules and tags

**Match tags your team owns.** When a rule matches a tag that another team controls, that team can add or remove monitoring by retagging, without opening Datadog. Keeping the tag and the rule under the same ownership keeps that decision with the people who made it.

**Avoid tags that change during normal operations.** Tags that change with an environment promotion, a deployment, or an autoscaling template can move resources in and out of coverage. Match on attributes that stay stable for the life of the resource.

**Treat the rule as the complete configuration for the account.** Each AWS account has one rule per resource type. Every edit re-scopes all coverage for that resource type rather than adding to the existing coverage. Review the matching resources before you save.

**Carve out exceptions with exclusions.** When a broad rule covers resources you want to skip, exclude them from the same rule instead of switching to an individually selected list. Exclusions keep the rule readable and preserve automatic coverage for everything else.

## What Datadog changes on a Lambda function

<div class="alert alert-warning">Lambda instrumentation writes to your functions. Datadog updates the configuration of every function the rule covers: it adds layers, sets environment variables, and, depending on the runtime, changes the handler or sets an execution wrapper. The Datadog extension, and the tracing layer where the runtime has one, run inside your function, so they add memory use and CPU time to every invocation, and add to cold start duration. Datadog does not change a function's memory size or timeout, so a function that has little headroom can run out of memory or time out after it is instrumented.</div>

### Functions with low memory

New Lambda rules exclude functions with less than 256 MB of memory. The **Exclude low-memory functions** option is selected by default and adds `@memory_size:>=256` to the rule's query. Choosing **Install on all resources** during AWS integration setup creates a Lambda rule with the same filter. Rules saved without the filter cover functions of any memory size.

Before you cover a function that is near its memory or duration limit, raise its memory size or timeout, or exclude it from the rule. The Datadog layers also count toward the AWS quota on the total unzipped size of a function and its layers, so a function close to that quota can't take them. For production accounts, try a rule on a small set of functions first, and check their memory use and duration before you widen it.

### Configuration changes

Datadog preserves your existing layers and environment variables. The exceptions are `DD_TRACE_ENABLED` and `DD_SERVERLESS_LOGS_ENABLED`, which Datadog sets to match the rule's APM and Logs settings. For Node.js and Python functions, Datadog redirects the handler to the Datadog handler and keeps your original handler in an environment variable. Datadog records exactly what it changed, so uninstalling restores your original configuration. For the specific layers, environment variables, and handler changes Datadog makes, see [What Datadog changes on a function][17] in the technical reference.

**No Datadog API key is written into your function.** The extension authenticates with the function's own execution role through [Workload Identity Federation][16], so no Datadog credential is stored in your account for Lambda instrumentation. Datadog sets up this authentication for you, so there is nothing to configure.

To tune what the extension collects, set the standard Datadog environment variables on the function. For the full list, see [Configure Serverless Monitoring for AWS Lambda][14]. For what instrumentation collects and the Lambda monitoring features it enables, see [Serverless Monitoring for AWS Lambda][13].

## Install Datadog instrumentation

<div class="alert alert-info">This feature is available only to trial customers and customers who enabled it during their trial. This applies to both AWS integration setup and Fleet Automation.</div>

You can start instrumentation from two entry points, depending on how much control you want over which resources are instrumented:

- **AWS integration setup**: When you [set up the AWS integration][5], turn on **Grant Datadog permission to manage installations** on the [AWS integration page][7], next to log and resource collection. Then choose how to install:
  - **Select resources later** (the default): The CloudFormation stack grants the permissions Datadog needs for EC2, Lambda, and EKS, but Datadog installs nothing. Select resources later on the AWS Install Agents page.
  - **Install on all resources**: Select the workloads you want. Datadog instruments all eligible resources for those workloads and keeps instrumenting eligible resources as they appear. For Lambda, this covers functions with at least 256 MB of memory. See [Functions with low memory](#functions-with-low-memory).
- **Fleet Automation (instrument specific resources)**: Open the [AWS Install Agents page][8] at any time to select the specific resources you want.

When you choose **Install on all resources**, under **Select platforms to instrument**, select one or more of **EC2 Instances**, **EKS Clusters**, or **Lambda Functions**:

{{< img src="integrations/amazon_web_services/aws-agent-installation-setup-platforms.png" alt="The Add resource-level observability step in AWS setup, with telemetry installation enabled for EC2, EKS, and Lambda." style="width:80%;" >}}

To install from the AWS Install Agents page:

1. Select the workload you want to instrument: **EC2 Instances**, **Lambda Functions**, or **EKS Clusters**.
1. Write a query describing the resources to cover, select specific resources from the list, or add all eligible resources. For Lambda, you can narrow the list by region, runtime, and memory size. New Lambda rules exclude functions with less than 256 MB of memory unless you clear **Exclude low-memory functions**.
1. Review the preview of matching resources. Resources Datadog can't instrument appear as ineligible, with the reason.
1. For Lambda, set the layer versions and turn APM and Logs on or off. These settings apply to every function the rule covers and remain until you edit the rule.
1. Review the generated CloudFormation stack, then continue to AWS and create it. Datadog prompts you for this only once.
1. Return to Datadog. Instrumentation proceeds automatically, one AWS region at a time, and Datadog reports progress as resources are instrumented. See [Staged rollouts](#staged-rollouts).

For EKS, the CloudFormation setup configures the required permissions, the EventBridge rule that sends cluster change events to Datadog, and the AWS Marketplace agreement. You don't need to apply Kubernetes manifests or run Helm commands for this workflow.

## Staged rollouts

When you save a rule, Datadog rolls out the change one AWS region at a time. Only a small share of the rule's resources are in progress at once. A resource that Datadog installs on or upgrades counts as done when its health check finishes. A rollout therefore takes at least as long as those checks. Removing instrumentation never waits for a rollout, including a rollback after a failed health check.

On the [AWS Install Agents page][8], the **Rollout** section of each rule shows:

- The rollout's state: **Pending**, **In progress**, **Stopped**, or **Completed**.
- The region in progress.
- For each region, how many resources succeeded, failed, or were skipped.

A rollout stops when too many installations fail, either in a row or across the rollout. Failed installations and failed health checks both count. When a rollout stops, the page shows **Datadog installation rollout stopped** with the reason. Installations already in progress finish, and Datadog instruments nothing else for that rule. Resources that already have Datadog instrumentation keep it, unless Datadog rolls back a Lambda function that failed its health check.

To start a new rollout, fix what made the installations fail, then save the rule again. You can save it without editing it.

A resource that starts matching the rule after its rollout completes doesn't wait for a rollout. Datadog instruments it when it detects the match, then checks its health in the same way.

## Verify instrumentation

An instrumented status doesn't confirm that telemetry is arriving. After the Agent is healthy or the Lambda configuration is applied, telemetry appears within minutes in the following places:

- **EC2**: The newly installed Agents appear in the [Infrastructure List][3] and on the host map. Fleet Automation lists the same Agents in the Fleet View.
- **Lambda**: The instrumented functions appear on the [Serverless][11] page, and their traces appear in [APM][12]. If a function is instrumented but its telemetry doesn't arrive, see [Troubleshoot AWS Lambda Monitoring][15].

### Verify EKS instrumentation

An active instrumentation status on the [AWS Install Agents page][8] confirms that the Datadog Operator completed the installation workflow. Verify Agent workload health and telemetry separately:

- Confirm that the `datadog_operator`, `aws-secrets-store-csi-driver-provider`, and `eks-pod-identity-agent` add-ons are in the `ACTIVE` state in Amazon EKS.
- Open [Fleet View][20], switch to the Kubernetes view, and find the cluster.
- Open [Kubernetes Explorer][21] and confirm that the expected cluster, nodes, and workloads appear.

If you have Kubernetes API access, confirm that the `DatadogAgent` resource and Agent pods exist:

```shell
kubectl get datadogagent datadog-agent -n datadog-agent
kubectl get pods -n datadog-agent
```

## Health checks and automatic rollback

After Datadog installs or upgrades instrumentation on a resource, it checks whether the resource still works. When a Lambda function starts failing because of the change, Datadog rolls the change back. Automatic rollback is on by default, for both first installations and upgrades. Datadog doesn't roll back EC2 instances or EKS clusters.

The check reads only metrics that are already in your Datadog organization:

- The metrics the AWS integration collects from CloudWatch.
- The metrics from the Agent or Lambda extension that Datadog installed.

Datadog makes no extra calls to CloudWatch for these checks.

Datadog checks each resource 5, 15, and 30 minutes after the change is applied. A resource passes or fails at the first check that gives a clear result. After 30 minutes, Datadog stops checking it. Where AWS integration metrics are available, Datadog compares them with the metrics from before the change. This separates problems the change caused from problems the resource already had. For a Lambda function's error rate, the comparison covers the 3 days before the change. For everything else, it covers the hour before.

A failed check counts as a failed installation in the rule's [staged rollout](#staged-rollouts). For Lambda functions, the most serious failures also roll back the change.

These checks cover only the changes Datadog makes to apply a rule. They don't cover Agent upgrades you make through [Fleet Automation][4]. For EKS clusters, they cover only the installation.

### What Datadog checks

| Workload | Metrics read | The check fails when |
|---|---|---|
| AWS Lambda functions | From the AWS integration: `aws.lambda.*` invocations, errors, throttles, duration, timeout, and memory size.<br>From the extension: [enhanced Lambda metrics][27] for invocations, errors, timeouts, out-of-memory errors, and maximum memory used. | **Rolled back**: any of the following, compared with the function's AWS integration metrics from before the change:<ul><li>A large share of invocations fail, well above the earlier error rate.</li><li>The function is invoked only a few times and nearly every invocation fails, many times the earlier error rate.</li><li>The extension sends no metrics and a large share of invocations fail, well above the earlier error rate. This applies only when the extension reports from another function in the account.</li></ul>**Counted as a failure only**: any of the following:<ul><li>The error rate rises noticeably, but not enough for a rollback.</li><li>A large share of invocations fail, but Datadog has no AWS integration metrics for the function from before the change.</li><li>The p99 duration comes close to the function's timeout, and wasn't close to it before the change, or Datadog has no earlier duration data.</li></ul> |
| Amazon EC2 instances | From the AWS integration: `aws.ec2.cpuutilization` and `aws.ec2.status_check_failed`.<br>From the Agent: `datadog.agent.running`. | **Counted as a failure only**: the instance's status checks start failing, or its average CPU utilization over the 30 minutes is far above its level before the change. The CPU comparison waits for the full 30 minutes. |
| Amazon EKS clusters | From the Agents: `datadog.agent.running`, `datadog.cluster_agent.running`, `kubernetes_state.daemonset.desired`, and `kubernetes_state.daemonset.ready`. | **Counted as a failure only**: after 30 minutes, more than a small share of the cluster's Agent pods still aren't ready. |

A Lambda function's errors include timeouts and out-of-memory crashes. Datadog checks only invocations of `$LATEST`, the version it instruments. New throttling and high memory use don't fail the check, because the function's own load often causes them.

On EC2 and EKS, Datadog waits up to 30 minutes for the installed Agent to report before it passes a resource. If the Agent doesn't report within 30 minutes, the resource still passes. For EKS, this also applies when only the Cluster Agent doesn't report. An EC2 instance with no CPU data from before the change isn't judged on CPU, such as one launched for the installation.

A resource with too little data by the end of the 30 minutes passes the check. For example, one or two failed invocations of a Lambda function in that window aren't enough to fail its check. Datadog can't tell a quiet function from a broken one.

### What happens when a check fails

Every failed check counts toward stopping the rule's rollout. Only the Lambda failures marked **Rolled back** in the [table above](#what-datadog-checks) also undo the change. After any other failure, the instrumentation stays in place, and the resource still appears as installed on the [AWS Install Agents page][8].

Datadog decides whether to roll back at the 30-minute check, even when a function fails an earlier check. To remove the instrumentation sooner, exclude the function from the rule.

**Lambda function, first installation**: When Datadog rolls back a first installation, it [removes the instrumentation](#remove-datadog-instrumentation) and restores the function's original configuration. Datadog then holds the function: it doesn't instrument the function again, even though the rule still covers it. On the [AWS Install Agents page][8], the function appears as **Removed after a health check**.

**Lambda function, upgrade**: An upgrade changes the instrumentation of a function that is already instrumented. Examples are new layer versions or a change to the rule's APM or Logs settings. When Datadog rolls back an upgrade, it restores the instrumentation the function had before. The function keeps its previous configuration, and Datadog doesn't apply the failed configuration to it again. On the AWS Install Agents page, the function appears as installed. Saving the rule without changes doesn't retry the upgrade. Datadog tries again, and checks the function again, after either of these changes: the rule's Lambda settings or layer versions, or the function itself.

**EC2 instances and EKS clusters**: Datadog doesn't roll back installations or upgrades on EC2 instances or EKS clusters. A failed EC2 check leaves the Agent installed. Removing the Agent wouldn't remove the APM tracer from processes that single-step APM already instrumented, until those processes restart.

Datadog rolls back a Lambda function only when the change most likely caused the failure. In any of the following cases, Datadog keeps the instrumentation and counts the failure toward the rollout:

- The function was updated after Datadog's change, for example by a deployment.
- The Lambda functions in the same account and region that Datadog doesn't instrument through the AWS integration also failed over the same period. This points to a cause across the region rather than to the instrumentation.
- Datadog couldn't read the metrics to compare the function with those other functions.

### Retry a function that Datadog removed

Datadog holds a function it removed after a health check until you save the rule again. To retry:

1. Find out what made the function fail with Datadog instrumentation. The most common cause is a function close to its memory size or timeout. See [Functions with low memory](#functions-with-low-memory).
1. Increase the function's memory size or timeout, or exclude the function from the rule.
1. On the [AWS Install Agents page][8], select the account and **Lambda Functions**, and save the rule. If you didn't edit the rule, click **Apply changes** to save it unchanged.

Saving the rule releases every function in the account that Datadog removed after a health check. Datadog then tries to instrument each one the rule still covers, and checks it again. Fix or exclude each removed function before you save.

### Requirements for health checks

Health checks work only with the data Datadog can read for the resource:

- **AWS integration metric collection**: On the [AWS integration][7], keep metric collection enabled for AWS Lambda and Amazon EC2. Don't exclude covered resources with the integration's metric filters. These metrics give each check its comparison with the time before the change. EKS checks don't need them.
- **Agent and extension metrics**: The Agent or Lambda extension that Datadog installed must report to Datadog. For Lambda, keep enhanced metrics enabled, which is the default.

Before Datadog instruments a Lambda function for the first time, it needs invocation metrics for the function from the last 3 days. Without them, Datadog waits until they arrive. All of those invocations must have run `$LATEST`. See [A Lambda function is waiting for invocations](#a-lambda-function-is-waiting-for-invocations).

When an instrumented resource's AWS integration metrics are missing, Datadog judges it only on what the Agent or extension reports:

- **Lambda**: Datadog checks only the timeouts and out-of-memory errors that the extension reports. These can count as a failure, but Datadog doesn't roll back a function without AWS integration metrics from before the change. Datadog can't detect other errors or slower invocations.
- **EC2**: Datadog can't check the instance's health, and the instance passes after 30 minutes.

Metrics that [data access controls][28] hide from these checks count as missing data.

## Manage instrumented resources

Use the [AWS Install Agents page][8] in Fleet Automation to manage the resources you've instrumented through the AWS integration.

From this page, you can:

- View the instrumented resources and their status.
- Instrument new resources in your AWS environment.
- Remove instrumentation from resources you no longer want to monitor.

The rule is the source of truth. To stop coverage, update the rule. On EC2 and Lambda, if you remove instrumentation from a covered resource yourself, Datadog restores it. Datadog doesn't restore instrumentation it removed [after a failed health check](#what-happens-when-a-check-fails). For EC2, manage Agent configuration and version upgrades through [Fleet Automation][4]. For Lambda, edit the rule to change layer versions or to turn APM and Logs on or off.

For EKS, keep the Datadog Operator add-on installed while the cluster is covered by a rule. The Operator maintains the Agent resources inside the cluster, but Datadog does not automatically recreate a manually deleted Operator add-on after installation completes.

## Remove Datadog instrumentation

To remove instrumentation, remove resources from a rule, edit the rule's query, or delete the rule. Deleting a rule removes instrumentation from everything the rule covered.

- **EC2**: Datadog removes the Datadog Agent and any IAM role or instance profile it created for each instance.
- **Lambda**: Datadog removes the layers it added and restores the environment variables and handler the function had beforehand. Layers and environment variables you added yourself are left in place.
- **EKS**: Datadog removes the managed Agent resources and Operator add-on, revokes the Service Access Token, removes the Pod Identity association and scoped IAM role it created, and deletes the Datadog-owned credential secrets. For the removal order and the resources Datadog retains, see [Remove Datadog instrumentation][23] in the technical reference.

<div class="alert alert-danger">Remove instrumentation in Datadog before you delete the CloudFormation stack or remove the AWS integration. Unlike remote instrumentation, deleting the stack does not remove instrumentation. It removes the permissions Datadog uses to uninstall, so the instrumentation stays on your resources and Datadog can no longer remove it.</div>

To remove all instrumentation from an AWS account:

1. Open the [AWS Install Agents page][8] and select the account.
1. Select **Lambda Functions** and click **Remove all**. Repeat for **EC2 Instances** and **EKS Clusters**.
1. Review the summary and click **Uninstall Datadog**.
1. Wait for Datadog to report that the resources are uninstrumented. Only then delete the CloudFormation stack or remove the AWS integration, if you still want to.

If the stack is already deleted, Datadog can't clean up. On the AWS Install Agents page, click **Remove all** and **Uninstall Datadog** anyway, so that Datadog does not instrument the resources again if the stack is recreated. Then remove the instrumentation yourself:

- **EC2**: [Uninstall the Agent][24] from each instance, then delete the AWS resources listed in [Created as needed, for EC2 instances][25]. Leave `AmazonSSMManagedInstanceCore` attached to an instance's existing role unless you know Datadog added it, because Systems Manager needs it to reach the instance.
- **Lambda**: Restore your functions from your infrastructure-as-code, or by hand. To clean up a function by hand, make these changes in a single update: restore the original handler from `DD_LAMBDA_HANDLER` (Node.js and Python), remove `AWS_LAMBDA_EXEC_WRAPPER` (Java and .NET), remove the Datadog layers, remove `DD_SITE`, `DD_ORG_UUID`, and `DD_LAMBDA_HANDLER`, and restore `DD_TRACE_ENABLED` and `DD_SERVERLESS_LOGS_ENABLED` to the values they had before, or remove them if the function didn't set them. A function whose handler or wrapper still points at a removed Datadog layer fails on every invocation. For the full list of changes, see [What Datadog changes on a function][17].
- **EKS**: Restore the CloudFormation stack with the EKS instrumentation permissions, then repeat the removal workflow above. This lets Datadog remove the managed resources in the required order and revoke the Service Access Token. If you cannot restore the stack, contact [Datadog Support][26].

## Troubleshooting

### The SSM Agent is not present on an EC2 instance

Agent installation on EC2 relies on the AWS Systems Manager (SSM) Agent, which Datadog can't install for you. Datadog flags any instance that lacks it as ineligible, including those built from custom AMIs. Install the SSM Agent on the instance, then retry. See [Working with SSM Agent][2] in the AWS documentation.

### A permission or IAM error occurs

If instrumentation can't complete because of missing permissions, Datadog shows a notification linking to the CloudFormation resource that needs the new permission. Update your existing stack to grant the [required permissions](#required-aws-permissions). You don't need to create a new stack. This also applies to existing stacks that don't grant newly required permissions, such as `eks:DescribeAddonVersions`.

### An EC2 installation fails with AccessDeniedException from Secrets Manager

A permissions boundary, SCP, or VPC endpoint policy is blocking the instance from reading its Datadog API key. See the Secrets Manager requirement in the [EC2 prerequisites](#amazon-ec2-instances).

### A Lambda function is skipped as already instrumented

Datadog skips any function that carries Datadog layers, a Datadog handler, or Datadog environment variables that Datadog did not apply. Skipping these functions prevents layer and configuration conflicts. To manage the function from the AWS integration instead, remove your existing Datadog instrumentation from it. Datadog then instruments the function automatically.

Functions managed by [remote instrumentation][9] are also skipped, and Datadog tells you which of the two applies. A function can be managed by only one Datadog instrumentation product.

### A Lambda function exceeds the layer limit

AWS limits a function to five layers, and Datadog adds two layers, or one for OS-only runtimes. When a function already carries enough layers that instrumentation would exceed the limit, Datadog reports it and stops rather than retrying. Remove a layer from the function to make room. Datadog then instruments the function automatically.

### A Lambda function uses a non-Datadog execution wrapper

Java and .NET instrumentation sets `AWS_LAMBDA_EXEC_WRAPPER`. When a function already sets that variable to something other than the Datadog wrapper, Datadog skips the function rather than overwrite your wrapper. To instrument the function through the AWS integration, remove the custom wrapper from the function. If the function needs its own wrapper, instrument it yourself instead; see [Instrumenting AWS Lambda][18].

### A Lambda function with less than 256 MB of memory is not instrumented

New Lambda rules exclude these functions by default, so they appear as excluded rather than ineligible. To cover them, clear **Exclude low-memory functions** on the rule. See [Functions with low memory](#functions-with-low-memory) before you do.

### A Lambda function appears as Removed after a health check

The function failed its health check after Datadog instrumented it, so Datadog removed the instrumentation and holds the function. See [Retry a function that Datadog removed](#retry-a-function-that-datadog-removed).

### A Lambda function is waiting for invocations

Datadog instruments a Lambda function for the first time only when it can check the function's health afterward. On the [AWS Install Agents page][8], a function that Datadog is holding for this reason shows one of the following:

- **Waiting for invocations**: Datadog has no invocation metrics for the function from the last 3 days. If the function is invoked, check that the [AWS integration][7] collects its metrics, including any tag filters on Lambda metric collection.
- **Lambda metrics unavailable**: Datadog has no invocation metrics for any function in the account and region from the last 3 days. Check that Lambda metric collection is enabled for the region.
- **Invoked through a published version**: In the last 3 days, the function was invoked through a published version, either directly or through an alias. Datadog changes only `$LATEST`, so those invocations wouldn't use the instrumentation. To instrument the versions you publish, [instrument the function yourself][18].

Datadog checks the function again automatically, and instruments it when the reason no longer applies.

### A rollout stopped

Too many installations or health checks failed in the rule's rollout. On the [AWS Install Agents page][8], check the resources that failed to install or that Datadog removed after a health check. A resource that failed its health check without a rollback still appears as installed. To find those, look at the [metrics the health check reads](#what-datadog-checks) in the regions with failures. Fix the cause, then save the rule again to start a new rollout. See [Staged rollouts](#staged-rollouts).

### A Lambda function appears as ineligible

Datadog marks a function ineligible when it doesn't meet the [Lambda prerequisites](#aws-lambda-functions). The most common reasons are a container image package type, an unsupported runtime or architecture, a function outside the commercial `aws` partition, and Lambda@Edge functions. Lambda@Edge replicas and the functions they replicate are both excluded.

### A required EKS add-on is incompatible or unhealthy

Datadog installs the `datadog_operator` add-on and installs or reuses the `aws-secrets-store-csi-driver-provider` and `eks-pod-identity-agent` prerequisite add-ons. Each add-on must reach the `ACTIVE` state before instrumentation can complete.

If instrumentation reports an add-on error, open the cluster's **Add-ons** tab in the Amazon EKS console, select the affected add-on, and review its **Health issues**. Resolve the reported issue. If an existing `aws-secrets-store-csi-driver-provider` add-on is affected, set `secrets-store-csi-driver.syncSecret.enabled` to `true` in its configuration. Datadog retries instrumentation during the next reconciliation. For more information, see [FAQs: Amazon EKS add-ons][22] in the AWS re:Post Knowledge Center.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/integrations/amazon_web_services/
[2]: https://docs.aws.amazon.com/systems-manager/latest/userguide/ssm-agent.html
[3]: https://app.datadoghq.com/infrastructure
[4]: https://docs.datadoghq.com/agent/fleet_automation/
[5]: https://docs.datadoghq.com/getting_started/integrations/aws/
[6]: https://docs.datadoghq.com/integrations/guide/aws-agent-installation-technical-reference/
[7]: https://app.datadoghq.com/integrations/amazon-web-services
[8]: https://app.datadoghq.com/fleet/install-agent/latest?platform=aws
[9]: https://docs.datadoghq.com/serverless/aws_lambda/remote_instrumentation/
[10]: https://docs.datadoghq.com/integrations/amazon_web_services/#resource-collection
[11]: https://app.datadoghq.com/functions
[12]: https://app.datadoghq.com/apm/traces
[13]: https://docs.datadoghq.com/serverless/aws_lambda/
[14]: https://docs.datadoghq.com/serverless/aws_lambda/configuration/
[15]: https://docs.datadoghq.com/serverless/aws_lambda/troubleshooting/
[16]: https://docs.datadoghq.com/account_management/workload_identity_federation/
[17]: https://docs.datadoghq.com/integrations/guide/aws-agent-installation-technical-reference/#what-datadog-changes-on-a-function
[18]: https://docs.datadoghq.com/serverless/aws_lambda/instrumentation/
[19]: https://docs.aws.amazon.com/secretsmanager/latest/userguide/vpc-endpoint-overview.html
[20]: https://app.datadoghq.com/fleet?view_by=clusters
[21]: https://app.datadoghq.com/orchestration/overview/pod
[22]: https://repost.aws/knowledge-center/eks-managed-add-on
[23]: /integrations/guide/aws-agent-installation-technical-reference/#remove-datadog-instrumentation
[24]: /agent/guide/how-do-i-uninstall-the-agent/
[25]: /integrations/guide/aws-agent-installation-technical-reference/#created-as-needed-for-ec2-instances
[26]: /help/
[27]: /serverless/aws_lambda/metrics/#enhanced-lambda-metrics
[28]: /account_management/rbac/data_access/
