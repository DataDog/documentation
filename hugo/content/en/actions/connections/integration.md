---
title: Integration Connections
description: Use credentials from existing Datadog integrations to authenticate actions in workflows and apps.
aliases:
- /actions/connections/aws_integration/
- /actions/connections/integration_connections/
disable_toc: false
further_reading:
- link: "/actions/connections/"
  tag: "Documentation"
  text: "Find out more about connection credentials"
- link: "/actions/execution_policies/"
  tag: "Documentation"
  text: "Control action access with Execution Policies"
---

## Overview

Integration connections allow Datadog Workflows and Actions to use credentials that are already configured in a Datadog integration, without creating a separate connection. Depending on the integration, Datadog controls action execution permissions either through [Execution Policies][1] (for AWS and Azure) or through the {{< ui >}}Executor{{< /ui >}} permission on the integration instance (for ServiceNow).

## Supported use cases

Integration connections are supported for:

- **ServiceNow**: Use the credentials from an existing ServiceNow integration instance to run ServiceNow actions. Permissions are controlled by the {{< ui >}}Executor{{< /ui >}} permission on the integration instance. See the [Configuration](#configuration) section.
- **AWS**: Use the credentials from an existing AWS integration account to run AWS actions (read and write), authorized through [Execution Policies][1]. See the [AWS integration connections](#aws-integration-connections) section.
- **Azure**: Use the credentials from an existing Azure integration App Registration to run Azure actions (read and write), authorized through [Execution Policies][1]. See the [Azure integration connections](#azure-integration-connections) section.

For other integrations or operations, [create a connection][2].

## Configuration

The setup process depends on how the integration authorizes actions:

- **ServiceNow**: Grant the {{< ui >}}Executor{{< /ui >}} permission on the integration instance, as described below.
- **AWS** and **Azure**: Create an {{< ui >}}Allow{{< /ui >}} [Execution Policy][1] for the target cloud account or App Registration. See the [AWS integration connections](#aws-integration-connections) and [Azure integration connections](#azure-integration-connections) sections.

Before you begin, confirm that the integration is active and that you have permission to manage access for it.

### 1. Configure ServiceNow integration permissions

To configure the {{< ui >}}Executor{{< /ui >}} permission for a ServiceNow integration instance:

1. In Datadog, navigate to [**Integrations**][3].
1. Click the {{< ui >}}ServiceNow{{< /ui >}} integration.
1. Select the ServiceNow instance that you want to use to run actions.
1. Click {{< ui >}}Set Permissions{{< /ui >}}.
    - If you see a {{< ui >}}Request Edit Access{{< /ui >}} button instead of a {{< ui >}}Set Permissions{{< /ui >}} button, ask your Datadog organization's admin to add you as an Editor for the instance.
1. Select a user, team, or organization and click {{< ui >}}Add{{< /ui >}}.
1. Under {{< ui >}}People with access{{< /ui >}}, select the {{< ui >}}Executor{{< /ui >}} permission.
1. Click {{< ui >}}Save{{< /ui >}}.

### 2. Add the ServiceNow integration to an action

1. In [Workflow Automation][4], click the workflow you want to edit.
1. Add a ServiceNow action.
1. In the configuration pane, click the {{< ui >}}Connection{{< /ui >}} dropdown and scroll to {{< ui >}}Existing ServiceNow Integrations{{< /ui >}}.
1. Select the ServiceNow instance you configured in the previous step.
1. Click {{< ui >}}Save{{< /ui >}}.

## AWS integration connections

AWS integration connections use your Datadog AWS integration's default IAM role to run AWS actions (read and write) in workflows, apps, and the Action Catalog. Datadog authorizes AWS integration connection actions through [Execution Policies][1], rather than integration-level permissions. Integration-level view and edit permissions on an AWS integration account (such as {{< ui >}}Viewer{{< /ui >}} and {{< ui >}}Editor{{< /ui >}} access on the account, or AWS Configuration RBAC permissions) control only who can view or modify the integration configuration, not who can run AWS actions.

### AWS requirements

To run actions with an AWS integration connection:

- The Datadog AWS integration is active for the target AWS account and configured with [Role Delegation][5]. AWS integrations configured with IAM access keys are not supported. If you have not set up the AWS integration, see the [AWS integration documentation][6].
- The AWS integration's default IAM role has the AWS IAM permissions required for the action (for example, `ecs:ListClusters` or `ec2:RebootInstances`). AWS enforces the IAM role's permissions at runtime alongside your Datadog Execution Policies.
- An {{< ui >}}Allow{{< /ui >}} [Execution Policy][1] grants the executing user or workflow identity ({{< ui >}}Resolver{{< /ui >}} or {{< ui >}}Editor{{< /ui >}} access) permission to run the action against the target AWS account and region, with no matching {{< ui >}}Deny{{< /ui >}} policy. AWS integration connections do not have an automatic default Execution Policy.

<div class="alert alert-info">
AWS integration connections assume the AWS integration's default IAM role. If you need to assume a different IAM role in the same AWS account (for example, to separate read-only and write permissions in AWS IAM), <a href="/actions/connections/#create-a-connection">create a dedicated AWS Assume Role connection</a> instead.
</div>

### Use an AWS integration connection in a workflow

Before adding an AWS integration connection to a workflow, create an {{< ui >}}Allow{{< /ui >}} Execution Policy for your target AWS account from [**Actions > Execution Policies**][7] (or open [**Integrations**][3], click {{< ui >}}Amazon Web Services{{< /ui >}}, select the AWS account, and click {{< ui >}}Execution Policies{{< /ui >}}). See the [Create an Execution Policy][8] section of the Execution Policies page.

Only the workflow owner can turn on Execution Policies for a workflow.

1. In [Workflow Automation][4], click the workflow you want to edit.
1. If Execution Policies are off for the workflow, click the cog ({{< ui >}}Settings{{< /ui >}}) icon, click {{< ui >}}Edit permissions{{< /ui >}}, turn on {{< ui >}}Enable actions to run using Execution Policies{{< /ui >}}, and click {{< ui >}}Save{{< /ui >}}.
1. Add an AWS action, such as {{< ui >}}List ECS Clusters{{< /ui >}}.
1. In the configuration pane, click the {{< ui >}}Connection{{< /ui >}} dropdown and scroll to {{< ui >}}Existing AWS Integrations{{< /ui >}}.
1. Select the AWS account you want to target.
1. Click {{< ui >}}Save{{< /ui >}}.

## Azure integration connections

Azure integration connections use an App Registration configured in the Datadog Azure integration to run Azure actions (read and write) in workflows, apps, and the Action Catalog. Datadog authorizes Azure integration connection actions through [Execution Policies][1], rather than integration-level permissions. Integration-level view and edit permissions on an Azure integration configuration (such as {{< ui >}}Viewer{{< /ui >}} and {{< ui >}}Editor{{< /ui >}} access on the configuration, or Azure Configuration RBAC permissions) control only who can view or modify the integration setup, not who can run Azure actions.

### Azure requirements

To run actions with an Azure integration connection:

- The Datadog Azure integration is active with an App Registration in **Public Azure**. Azure Government and other sovereign Azure clouds are not supported. If you have not set up the Azure integration, see the [Azure integration documentation][9].
- The App Registration has the Azure RBAC roles and Microsoft Entra ID permissions required for the action. Azure enforces the App Registration's roles and permissions at runtime alongside your Datadog Execution Policies.
- An {{< ui >}}Allow{{< /ui >}} [Execution Policy][1] grants the executing user or workflow identity ({{< ui >}}Resolver{{< /ui >}} or {{< ui >}}Editor{{< /ui >}} access) permission to run the action against the target App Registration and subscription, with no matching {{< ui >}}Deny{{< /ui >}} policy. Azure integration connections do not have an automatic default Execution Policy.

### Use an Azure integration connection in a workflow

Before adding an Azure integration connection to a workflow, create an {{< ui >}}Allow{{< /ui >}} Execution Policy for your target Azure App Registration from [**Actions > Execution Policies**][10] (or open [**Integrations**][3], click {{< ui >}}Azure{{< /ui >}}, select the App Registration, and click {{< ui >}}Execution Policies{{< /ui >}}). See the [Create an Execution Policy][8] section of the Execution Policies page.

Only the workflow owner can turn on Execution Policies for a workflow.

1. In [Workflow Automation][4], click the workflow you want to edit.
1. If Execution Policies are off for the workflow, click the cog ({{< ui >}}Settings{{< /ui >}}) icon, click {{< ui >}}Edit permissions{{< /ui >}}, turn on {{< ui >}}Enable actions to run using Execution Policies{{< /ui >}}, and click {{< ui >}}Save{{< /ui >}}.
1. Add an Azure action, such as {{< ui >}}List VMs for subscription{{< /ui >}}.
1. In the configuration pane, click the {{< ui >}}Connection{{< /ui >}} dropdown and scroll to {{< ui >}}Existing Azure Integrations{{< /ui >}}.
1. Select the App Registration you want to target.
1. Click {{< ui >}}Save{{< /ui >}}.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /actions/execution_policies/
[2]: /actions/connections/#create-a-connection
[3]: https://app.datadoghq.com/integrations
[4]: https://app.datadoghq.com/workflow
[5]: /integrations/guide/aws-manual-setup/?tab=roledelegation
[6]: /integrations/amazon_web_services/
[7]: https://app.datadoghq.com/actions/execution-policies?integration=aws
[8]: /actions/execution_policies/#create-an-execution-policy
[9]: /integrations/azure/
[10]: https://app.datadoghq.com/actions/execution-policies?integration=azure
