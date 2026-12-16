---
title: Getting Started with AWS
description: Integrate your Amazon Web Services account with Datadog using CloudFormation. Set up IAM roles, enable service integrations, and configure log forwarding.
further_reading:
    - link: 'https://www.datadoghq.com/architecture/a-guide-to-integrating-100-aws-accounts-with-datadog/'
      tag: 'Architecture Center'
      text: 'A Guide to Integrating 100+ AWS Accounts with Datadog'
    - link: 'https://www.datadoghq.com/blog/aws-monitoring/'
      tag: 'Blog'
      text: 'Key metrics for AWS monitoring'
    - link: 'https://www.datadoghq.com/blog/aws-1-click-integration/'
      tag: 'Blog'
      text: 'Introducing our AWS 1-click integration'
    - link: 'https://www.datadoghq.com/blog/deploying-datadog-with-cloudformation/'
      tag: 'Blog'
      text: 'Deploying and configuring Datadog with CloudFormation'
    - link: 'https://www.datadoghq.com/blog/monitoring-as-code-with-datadog-and-cloudformation/'
      tag: 'Blog'
      text: 'Implement monitoring as code with Datadog and CloudFormation Registry'
    - link: 'https://www.datadoghq.com/blog/datadog-serverless-view/'
      tag: 'Blog'
      text: 'Monitor your entire serverless stack in the Serverless view'
    - link: 'https://www.datadoghq.com/blog/monitor-aws-fargate/'
      tag: 'Blog'
      text: 'Monitor ECS applications on AWS Fargate with Datadog'
    - link: 'https://www.datadoghq.com/blog/amazon-ecs-anywhere-monitoring/'
      tag: 'Blog'
      text: 'Monitor Amazon ECS Anywhere with Datadog'
    - link: '/integrations/guide/aws-cloudwatch-metric-streams-with-kinesis-data-firehose/?tab=cloudformation'
      tag: 'Documentation'
      text: 'AWS CloudWatch Metric Streams with Amazon Data Firehose'
    - link: 'https://www.datadoghq.com/blog/monitor-aws-graviton3-with-datadog/'
      tag: 'Blog'
      text: 'Monitor your Graviton3-powered EC2 instances with Datadog'
    - link: 'https://learn.datadoghq.com/courses/getting-started-with-the-datadog-aws-integration'
      tag: 'Learning Center'
      text: 'Getting Started with the Datadog AWS Integration'
---

## Overview

This guide walks you through integrating an Amazon Web Services (AWS) account with Datadog using Datadog's CloudFormation template. After completing setup, you can enable individual AWS service integrations and configure log forwarding. You can also instrument EC2 instances, Lambda functions, and EKS clusters for deeper visibility.

## Prerequisites

Before you begin, ensure that you have an [AWS][7] account. The CloudFormation template creates an IAM role and associated policy, allowing Datadog's AWS account to make API calls to your AWS account to collect and push data. Your AWS user must have the following IAM permissions to run the template:

{{% collapse-content title="Required IAM permissions" level="h3" expanded=false id="iam-permissions" %}}
- cloudformation:CreateStack
- cloudformation:CreateUploadBucket
- cloudformation:DeleteStack
- cloudformation:DescribeStacks
- cloudformation:DescribeStackEvents
- cloudformation:GetStackPolicy
- cloudformation:GetTemplateSummary
- cloudformation:ListStacks
- cloudformation:ListStackResources
- ec2:DescribeSecurityGroups
- ec2:DescribeSubnets
- ec2:DescribeVpcs
- iam:AttachRolePolicy
- iam:CreatePolicy
- iam:CreateRole
- iam:DeleteRole
- iam:DeleteRolePolicy
- iam:DetachRolePolicy
- iam:GetRole
- iam:GetRolePolicy
- iam:PassRole
- iam:PutRolePolicy
- iam:TagRole
- iam:UpdateAssumeRolePolicy
- kms:Decrypt
- lambda:AddPermission
- lambda:CreateFunction
- lambda:DeleteFunction
- lambda:GetCodeSigningConfig
- lambda:GetFunction
- lambda:GetFunctionCodeSigningConfig
- lambda:GetLayerVersion
- lambda:InvokeFunction
- lambda:PutFunctionConcurrency
- lambda:RemovePermission
- lambda:TagResource
- logs:CreateLogGroup
- logs:DeleteLogGroup
- logs:DescribeLogGroups
- logs:PutRetentionPolicy
- oam:ListSinks
- oam:ListAttachedLinks
- s3:CreateBucket
- s3:DeleteBucket
- s3:DeleteBucketPolicy
- s3:GetEncryptionConfiguration
- s3:GetObject
- s3:GetObjectVersion
- s3:PutBucketPolicy
- s3:PutBucketPublicAccessBlock
- s3:PutEncryptionConfiguration
- s3:PutLifecycleConfiguration
- secretsmanager:CreateSecret
- secretsmanager:DeleteSecret
- secretsmanager:GetSecretValue
- secretsmanager:PutSecretValue
- serverlessrepo:CreateCloudFormationTemplate
{{% /collapse-content %}}

## Setup

1. Go to the [AWS integration configuration page][8] in Datadog and click {{< ui >}}Add AWS Account{{< /ui >}}.
1. Configure the integration's settings under the {{< ui >}}Automatically using CloudFormation{{< /ui >}} option.
   1. Select the AWS regions to integrate with.
   1. Add your Datadog [API key][9].
   1. Optionally, send logs and other data to Datadog with the [Datadog Forwarder Lambda][1].
   1. Optionally, enable [Cloud Security Misconfigurations][54] to scan your cloud environment, hosts, and containers for misconfigurations and security risks.
   1. Optionally, choose whether Datadog can install [instrumentation][64] on your Amazon EC2 instances, AWS Lambda functions, and Amazon EKS clusters. This option appears in the {{< ui >}}Install Datadog on your AWS resources{{< /ui >}} section when it is available for your account:
      - The {{< ui >}}Grant Datadog permission to manage installations{{< /ui >}} toggle is on by default. It adds the instrumentation permissions to the stack. To leave them out, turn the toggle off.
      - {{< ui >}}Select resources later{{< /ui >}} is selected by default. Nothing is installed until you choose resources in [Fleet Automation][65].
      - {{< ui >}}Install on all resources{{< /ui >}} instruments every eligible resource for the platforms you select, which changes running workloads. Lambda functions with less than 256 MB of memory are excluded.
1. Click {{< ui >}}Launch CloudFormation Template{{< /ui >}}. This opens the AWS Console and loads the CloudFormation stack. All the parameters are filled in based on your selections in the prior Datadog form, so you do not need to edit those unless desired.
**Note:** The `DatadogAppKey` parameter enables the CloudFormation stack to make API calls to Datadog to add and edit the Datadog configuration for this AWS account. The key is automatically generated and tied to your Datadog account.
1. Check the required boxes from AWS and click {{< ui >}}Create stack{{< /ui >}}. This launches the creation process for the Datadog stack along with three nested stacks. This could take several minutes. Ensure that the stack is successfully created before proceeding.
1. After the stack is created, go back to the AWS integration tile in Datadog and click {{< ui >}}Ready!{{< /ui >}}
1. Wait up to 10 minutes for data to start being collected, and then view the out-of-the-box [AWS overview dashboard][12] to see metrics sent by your AWS services and infrastructure:
{{< img src="getting_started/integrations/aws-dashboard.png" alt="The AWS overview dashboard in the Datadog account. On the left is the AWS logo and an AWS events graph showing 'No matching entries found'. In the center are graphs related to EBS volumes with numerical data displayed and a heatmap showing consistent data. Along the right are graphs related to ELBs showing numerical data as well as a timeseries graph showing spiky data from three sources.">}}

To set up multiple accounts at once, use the [API][3], [AWS CLI][4], or [Terraform][5]. For more information, see the [Datadog-Amazon CloudFormation guide][6].

**Note**: Datadog's CloudFormation template only supports creation and deletion of its defined resources. See [Update your stack template][59] for guidance on applying updates to your stack.

### What to expect after setup

After the integration is successfully configured, data begins appearing in Datadog on the following timeline:

- **Metrics**: Appear within approximately 10 minutes with API polling, or 2-3 minutes with [CloudWatch Metric Streams][60]. Not all services report at the same cadence, so a partially populated dashboard during the first hour is normal.
- **Tags**: AWS resource tags may take additional time to propagate. Changes to tags in AWS can take anywhere from 15 minutes to several hours to reflect in Datadog.
- **Resources**: Discovered during the next resource crawl cycle after setup.
- **Logs**: Require separate configuration. See [Send logs](#send-logs) for setup instructions.

<div class="alert alert-info">
Datadog does not backfill historical metric data from before the integration was enabled. Metrics begin flowing from the time the integration is successfully configured.
</div>

## Configuration

### Enable integrations for individual AWS services

See the [Integrations page][13] for a full listing of the available sub-integrations. Many of these integrations are installed by default when Datadog recognizes data coming in from your AWS account.

Use the {{< ui >}}Metric Collection{{< /ui >}} tab on the [AWS integration page][8] to configure which services the Datadog integration collects metrics from.

### Filter metrics by metric name

Use the {{< ui >}}Metric Collection{{< /ui >}} tab on the [AWS integration page][8] to filter CloudWatch metrics by namespace. Expand a namespace in the CloudWatch metric collection table and choose an **Include** or **Exclude** filter:

- **Include**: Collect only Datadog metric names that match the configured patterns for that namespace.
- **Exclude**: Collect all Datadog metric names for that namespace except those that match the configured patterns.

Each namespace can use one filter mode at a time. Filter patterns support lowercase letters, numbers, `.`, `_`, and `*`. For example, `aws.ec2.network_*` matches EC2 network metrics. The table previews how many metrics match each pattern before you save changes.

Metric name filters apply per namespace and are evaluated after the namespace is enabled for metric collection.

<div class="alert alert-info">
Metric name filters cannot remove <code>aws.ec2.cpuutilization</code> or <code>aws.lambda.invocations</code>. Datadog always collects these required metrics.
</div>

To manage metric name filters programmatically, see [Configure AWS metric name filters with the API][61].

### Add regions

Under the {{< ui >}}General{{< /ui >}} tab on the [AWS integration page][8], you can control the AWS regions where Datadog collects metrics, CloudWatch events, and resources.

### Monitor service quotas

[AWS service quotas][62] cap how much of a service an account can use in a region. Service quota monitoring reports how much of each quota an account is consuming in the metric `aws.servicequota.percentage_used`, so you can alert before a quota is reached instead of after a request is throttled or rejected.

On the [AWS integration page][8], on the {{< ui >}}General{{< /ui >}} tab, select an account and turn on {{< ui >}}Enable service quota tracking{{< /ui >}}. The toggle is only available if resource collection is enabled for that account.

<div class="alert alert-info">
Service quota monitoring calls the CloudWatch <code>GetMetricData</code> API every 30 minutes in each enabled region. AWS bills these calls to your account.
</div>

For the services covered, the tags available, and how to query the applied quota limits, see [Monitor AWS service quotas][63].

## Send logs

There are two ways to send AWS service logs to Datadog:

- [Amazon Data Firehose destination][10]: Recommended for high-volume CloudWatch logs.
- [Forwarder Lambda function][11]: Required for traces, enhanced metrics, or custom metrics from Lambda functions. Also recommended for logs from S3 or other resources that cannot stream directly to Amazon Data Firehose.

See [Enable logging for your AWS service][14] for setup instructions.

### Validation

Once you have enabled logs, find them in the [Log Explorer][15] using either the `source` or `service` facets from the facet panel, such as this example from S3:
{{< img src="getting_started/integrations/logs-explorer.png" alt="The Log Explorer page of the Datadog account. Along the left the image displays the Source and Service facets, both checked with 's3'. Along the right, some log entries are displayed in a list format.">}}

## Get more from the Datadog platform

### Deeper visibility with Datadog instrumentation

You can instrument eligible Amazon EC2 instances, AWS Lambda functions, and Amazon EKS clusters directly through the AWS integration. See [Install Datadog Instrumentation through the AWS Integration][64].

#### Install the Agent manually on EC2

By default the Datadog AWS integration crawls the CloudWatch API for AWS-provided metrics, but you can gain even deeper visibility into your EC2 instances with the [Datadog Agent][16]. The Agent is a lightweight daemon that reports metrics and events, and can also be configured for logs and traces. The [Agent Installation][17] section of the Datadog application provides instructions for installing the Agent on a wide variety of operating systems. Many operating systems (for example, Amazon Linux) have one-step installation commands that you can run from the instance terminal to install the Agent:
{{< img src="getting_started/integrations/integrations-agent-installation.png" alt="The 'Agent' section of the 'Integrations' tab in Datadog. Along the left are displayed a list of supported operating systems for the Datadog Agent. 'Amazon Linux' is highlighted from this list. On the right is displayed 'Use our easy one-step install'. The command for installing the Agent is displayed below this, with the DD_API_KEY section obfuscated.">}}

Once the Agent is installed, it's graphically represented within the [Infrastructure List][18] with a bone icon:
{{< img src="getting_started/integrations/infrastructure-list.png" alt="The infrastructure list showing two hosts in a list format. Both hosts show the AWS icon for the AWS integration and 'aws' shown in a blue box to show they are associated with the AWS integration. One host also shows a dog-bone icon and blue boxes for 'ntp' and 'system'.">}}

The screenshot above shows the host with the Datadog Agent reporting data from the [System][19] and [NTP][20] checks. The System check provides metrics around CPU, memory, filesystem, and I/O, providing additional insights into the host. You can enable additional [integrations][21] to suit the environment and use case, or additionally use [DogStatsD][22] to send custom metrics directly to Datadog.

See the [FAQ on why you should install the Datadog Agent on your cloud instances][23] for more information about the benefits of this approach.

### Using the Datadog Agent with Amazon Container Services

For containerized environments, you can use the Datadog Agent, whether you're managing your instances or using [Fargate][24] for a serverless environment.

#### ECS with EC2 launch type

Use the [Amazon ECS documentation][25] to run the [Datadog Docker Agent][26] on the EC2 instances in your ECS cluster. Review the [Amazon ECS Data Collection documentation][27] to see the metrics and events reported to your Datadog account.

#### ECS with Fargate launch type

Use the [Amazon ECS on AWS Fargate documentation][28] to run the Agent as a container in the same task definition as your application. **Note**: Datadog Agent version 6.1.1 or higher is needed to take full advantage of the Fargate integration.

#### AWS Batch with Fargate orchestration type

Use the [Amazon ECS on AWS Fargate for AWS Batch documentation][58] to run the Agent as a container in the same AWS Batch job definition as your application. **Note**: Datadog Agent version 6.1.1 or higher is needed to take full advantage of the Fargate integration.

#### EKS

For eligible EKS clusters, you can [install and manage the Agent automatically through the AWS integration][64]. To install the Agent manually, see the [EKS guidance in Kubernetes Distributions][29] and the [Kubernetes installation documentation][30].

#### EKS with Fargate

Because Fargate pods are managed by AWS, they exclude host-based system checks like CPU and memory. To collect data from your AWS Fargate pods, use the [Amazon EKS on AWS Fargate documentation][31] to run the Agent as a sidecar of your application pod with custom role-based access control (RBAC). **Note**: This requires Datadog Agent version 7.17 or higher.

#### EKS Anywhere

Use the [EKS Anywhere documentation][32] for on-premises Kubernetes clusters.

### Create additional Datadog resources
In addition to using the Datadog UI or [API][33], you can create many [Datadog resources][34] with the [CloudFormation Registry][35]. For visibility and troubleshooting, use [dashboards][36] to display key data, apply [Functions][37], and find [Metric Correlations][38].

To get notified of any unwanted or unexpected behavior in your account, create [monitors][39]. Monitors consistently evaluate the data reported to your account, and send [Notifications][40] to ensure that the right information gets to the right team members. Review the [List of Notification Integrations][41] for all the ways to notify your team.

## Explore related products

### Serverless

To monitor AWS Lambda functions with Datadog, see [Serverless][42] for instructions on instrumenting your application, installing [Serverless Libraries and Integrations][43], implementing [distributed tracing with serverless applications][44], or [troubleshooting serverless issues][45].

### APM

To collect distributed traces from your applications and AWS services, use the Datadog Agent with [APM][47]. For AWS Lambda functions, instrument with the [Datadog Lambda Extension][44].  See the [APM documentation][48] for details on analyzing application performance data.

You can also use [Watchdog][49], an algorithmic feature for APM performance and infrastructure metrics, to automatically detect and be notified about potential application issues.

### Security

#### Cloud SIEM

See [Getting Started with Cloud SIEM][50] to evaluate your logs against the out-of-the-box [Log Detection Rules][51]. These rules are customizable, and when threats are detected, they generate security signals accessible in the [Security Signals Explorer][52]. Use [Notification Rules][53] to configure notification preferences across multiple rules.

#### Cloud Security Misconfigurations

Use the [Setting Up Cloud Security Misconfigurations][54] guide to detect and assess misconfigurations in your cloud environment. Resource configuration data is evaluated against the out-of-the-box [Cloud][55] and [Infrastructure][56] compliance rules to flag attacker techniques and potential misconfigurations.

### Troubleshooting

If you encounter the error `Datadog is not authorized to perform sts:AssumeRole`, see its dedicated [troubleshooting page][2]. For any other issues, see the [AWS integration troubleshooting guide][57].

## Remove the integration

If you installed [Datadog instrumentation][64] through the AWS integration, remove it before you delete the CloudFormation stack or remove the AWS account from Datadog. Datadog removes instrumentation with the integration IAM role. After the stack or the account is gone, Datadog can't reach your resources, and the Agent, Lambda layers, and function configuration that Datadog added stay in place.

1. Open the [AWS Install Agents page][65] in Fleet Automation and select the AWS account.
1. For each instrumented workload type ({{< ui >}}EC2 Instances{{< /ui >}}, {{< ui >}}Lambda Functions{{< /ui >}}, and {{< ui >}}EKS Clusters{{< /ui >}}), click {{< ui >}}Remove all{{< /ui >}}.
1. Review the summary and click {{< ui >}}Uninstall Datadog{{< /ui >}}.
1. After the removal completes, delete the CloudFormation stack or remove the account.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /logs/guide/forwarder/
[2]: /integrations/guide/error-datadog-not-authorized-sts-assume-role/
[3]: /api/latest/aws-integration/#create-an-aws-integration
[4]: https://awscli.amazonaws.com/v2/documentation/api/latest/reference/cloudformation/index.html
[5]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/integration_aws_account
[6]: /integrations/guide/amazon_cloudformation/
[7]: https://aws.amazon.com/getting-started/?nc1=f_cc
[8]: https://app.datadoghq.com/integrations/amazon-web-services
[9]: https://app.datadoghq.com/organization-settings/api-keys
[10]: https://docs.datadoghq.com/logs/guide/send-aws-services-logs-with-the-datadog-kinesis-firehose-destination/
[11]: https://docs.datadoghq.com/logs/guide/send-aws-services-logs-with-the-datadog-lambda-function/
[12]: https://app.datadoghq.com/dash/integration/7/aws-overview
[13]: /integrations/#cat-aws
[14]: /logs/guide/send-aws-services-logs-with-the-datadog-lambda-function/?tab=awsconsole#enable-logging-for-your-aws-service
[15]: https://app.datadoghq.com/logs
[16]: /getting_started/agent/
[17]: https://app.datadoghq.com/account/settings/agent/latest
[18]: https://app.datadoghq.com/infrastructure
[19]: /integrations/system/
[20]: /integrations/ntp/
[21]: /integrations/
[22]: /extend/dogstatsd/?tab=hostagent
[23]: /agent/faq/why-should-i-install-the-agent-on-my-cloud-instances/
[24]: https://aws.amazon.com/fargate/
[25]: /agent/amazon_ecs/?tab=awscli
[26]: /agent/docker/?tab=standard
[27]: /agent/amazon_ecs/data_collected/
[28]: /integrations/ecs_fargate/?tab=fluentbitandfirelens
[29]: /agent/kubernetes/distributions/?tab=helm#EKS
[30]: /agent/kubernetes/?tab=helm
[31]: /integrations/eks_fargate/#setup
[32]: /integrations/eks_anywhere/
[33]: /api/latest/using-the-api/
[34]: /integrations/guide/amazon_cloudformation/#resources-available
[35]: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/registry.html
[36]: /dashboards/#overview
[37]: /dashboards/functions/
[38]: /dashboards/correlations/
[39]: /monitors/types
[40]: /monitors/notify/
[41]: /integrations/#cat-notification
[42]: /serverless
[43]: /serverless/libraries_integrations
[44]: /serverless/distributed_tracing
[45]: /serverless/aws_lambda/troubleshooting/
[46]: /integrations/amazon_xray/
[47]: /tracing/trace_collection/
[48]: /tracing/
[49]: /watchdog/
[50]: /getting_started/cloud_siem/
[51]: /security/default_rules/#cat-log-detection
[52]: /security/cloud_siem/triage_and_investigate/investigate_security_signals
[53]: /security/notifications/rules/
[54]: /security/cloud_security_management/setup/
[55]: /security/default_rules/#cat-posture-management-cloud
[56]: /security/default_rules/#cat-posture-management-infra
[57]: /integrations/guide/aws-integration-troubleshooting/
[58]: /integrations/ecs_fargate/?tab=webui#installation-for-aws-batch
[59]: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-get-template.html
[60]: /integrations/guide/aws-cloudwatch-metric-streams-with-kinesis-data-firehose/
[61]: /integrations/guide/aws-metric-name-filters/
[62]: https://docs.aws.amazon.com/general/latest/gr/aws_service_limits.html
[63]: /integrations/guide/aws-service-quotas/
[64]: /integrations/guide/aws-agent-installation/
[65]: https://app.datadoghq.com/fleet/install-agent/latest?platform=aws
