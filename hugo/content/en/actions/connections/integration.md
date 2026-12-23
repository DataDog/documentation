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

Integration connections allow Datadog Workflow Automation, Actions, and [Bits Guardrails][11] (for supported remediation actions) to use credentials that are already configured in a Datadog integration, without creating a separate connection. Depending on the integration, Datadog controls action execution permissions either through [Execution Policies][1] (for AWS and Azure) or through the {{< ui >}}Executor{{< /ui >}} permission on the integration instance (for ServiceNow).

## Supported use cases

Integration connections are supported for:

- **ServiceNow**: Use the credentials from an existing ServiceNow integration instance to run ServiceNow actions. Permissions are controlled by the {{< ui >}}Executor{{< /ui >}} permission on the integration instance. See the [Configuration](#configuration) section.
- **AWS**: Use the credentials from an existing AWS integration account to run AWS actions (read and write), authorized through [Execution Policies][1]. See the [AWS and Azure integration connections](#aws-and-azure-integration-connections) section.
- **Azure**: Use the credentials from an existing Azure integration App Registration to run Azure actions (read and write), authorized through [Execution Policies][1]. See the [AWS and Azure integration connections](#aws-and-azure-integration-connections) section.

For other integrations or operations, [create a connection][2].

## Configuration

The setup process depends on how the integration authorizes actions:

- **ServiceNow**: Grant the {{< ui >}}Executor{{< /ui >}} permission on the integration instance, as described below.
- **AWS** and **Azure**: Create an {{< ui >}}Allow{{< /ui >}} [Execution Policy][1] for the target AWS account or Azure App Registration. See the [AWS and Azure integration connections](#aws-and-azure-integration-connections) section.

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

<a id="aws-integration-connections"></a>
<a id="azure-integration-connections"></a>

## AWS and Azure integration connections

AWS and Azure integration connections use credentials from an existing Datadog AWS or Azure integration to run read and write actions in workflows and the Action Catalog:

- **AWS**: Assumes the Datadog AWS integration's default IAM role.
- **Azure**: Authenticates with an App Registration configured in the Datadog Azure integration.

Datadog authorizes AWS and Azure integration connection actions through [Execution Policies][1], rather than integration-level permissions. Integration-level view and edit permissions (such as {{< ui >}}Viewer{{< /ui >}} and {{< ui >}}Editor{{< /ui >}} access on the AWS account or Azure configuration, or AWS and Azure Configuration RBAC permissions) control only who can view or modify the integration setup, not who can run actions.

<a id="aws-requirements"></a>

### Requirements

To run an action with an AWS or Azure integration connection, both Datadog and the cloud provider must authorize the operation. Execution Policies do not grant missing cloud permissions, and cloud permissions do not bypass Datadog authorization. Meet the Execution Policy requirement and the authentication and permission requirements for your cloud provider:

- **Execution Policy authorization**: An {{< ui >}}Allow{{< /ui >}} [Execution Policy][1] grants the executing user or workflow identity ({{< ui >}}Resolver{{< /ui >}} or {{< ui >}}Editor{{< /ui >}} access) permission to run the action against the target AWS account and region, or Azure App Registration and subscription, with no matching {{< ui >}}Deny{{< /ui >}} policy.
- **AWS authentication and permissions**:
    - The Datadog AWS integration is active for the target AWS account and configured with [Role Delegation][5]. AWS integrations configured with IAM access keys are not supported. If you have not set up the AWS integration, see the [AWS integration documentation][6].
    - The AWS integration's default IAM role has the AWS IAM permissions required for the action (for example, `ecs:ListClusters` or `ec2:RebootInstances`). AWS independently enforces those IAM permissions when the action runs.
- **Azure authentication and permissions**:
    - The Datadog Azure integration is active with an App Registration in **Public Azure**. Azure Government and other sovereign Azure clouds are not supported. If you have not set up the Azure integration, see the [Azure integration documentation][9].
    - The App Registration has the Azure RBAC roles and Microsoft Entra ID permissions required for the action. Azure independently enforces those roles and permissions when the action runs.

### Use an AWS or Azure integration connection in a workflow

Before adding an AWS or Azure integration connection to a workflow, create an {{< ui >}}Allow{{< /ui >}} Execution Policy from [**Actions > Execution Policies** for AWS][7] or [**Actions > Execution Policies** for Azure][10]. You can also open [**Integrations**][3], select {{< ui >}}Amazon Web Services{{< /ui >}} or {{< ui >}}Azure{{< /ui >}}, select the AWS account or Azure App Registration, and click {{< ui >}}Execution Policies{{< /ui >}}. See the [Create an Execution Policy][8] section of the Execution Policies page.

Only the workflow owner can turn on Execution Policies for a workflow.

1. In [Workflow Automation][4], click the workflow you want to edit.
1. If Execution Policies are off for the workflow, click the cog ({{< ui >}}Settings{{< /ui >}}) icon, click {{< ui >}}Edit permissions{{< /ui >}}, turn on {{< ui >}}Enable actions to run using Execution Policies{{< /ui >}}, and click {{< ui >}}Save{{< /ui >}}.
1. Add an AWS or Azure action (for example, {{< ui >}}List ECS Clusters{{< /ui >}} or {{< ui >}}List VMs for subscription{{< /ui >}}).
1. In the configuration pane, click the {{< ui >}}Connection{{< /ui >}} dropdown and scroll to {{< ui >}}Existing AWS Integrations{{< /ui >}} or {{< ui >}}Existing Azure Integrations{{< /ui >}}.
1. Select the AWS account or Azure App Registration you want to target.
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
[11]: /bits_ai/bits_remediation/guardrails/
