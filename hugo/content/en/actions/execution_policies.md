---
title: Execution Policies
description: Control who can run which actions, and where, using Execution Policies for private, Slack, AWS, and Azure actions.
disable_toc: false
aliases:
- /actions/private_actions/execution_policies/
further_reading:
- link: "/actions/private_actions/"
  tag: "Documentation"
  text: "Private Actions Overview"
- link: "/actions/private_actions/authorize_private_actions/"
  tag: "Documentation"
  text: "Authorize private actions"
- link: "/actions/connections/"
  tag: "Documentation"
  text: "Connections"
- link: "/actions/connections/integration/"
  tag: "Documentation"
  text: "Integration Connections"
---

{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Execution Policies are not supported for your <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## Overview

Execution Policies let you control who can run which actions, and where. Each Execution Policy is a single allow or deny rule for a set of actions, together with the targets it applies to. Execution Policies store no credentials. They control authorization, not authentication.

Execution Policies authorize the following types of actions:

Private actions
: Actions that run on a [private action runner][1] inside the Datadog Agent. Policies target Agents, which you select by Agent tags. Execution Policies apply only to runners enrolled as *ownerless*. An ownerless runner is enrolled with an API key that has the Private Action Runner capability, rather than tied to a specific user. See [Enrollment and ownership][2].

Slack actions
: Slack actions that run in the Datadog cloud. Policies target Slack workspaces and private channels. Public channels don't require a policy.

AWS actions
: AWS actions (read and write) that run in the Datadog cloud using an AWS integration connection. Policies target AWS integration accounts, with optional AWS region filtering. AWS enforces the AWS integration's default IAM role alongside your Execution Policies. See the [AWS integration connections][10] section of the Integration Connections page.

Azure actions
: Azure actions (read and write) that run in the Datadog cloud using an Azure integration connection in Public Azure. Policies target Azure App Registrations configured in the Datadog Azure integration, with optional Azure subscription filtering. Azure enforces the App Registration's Azure RBAC roles and Microsoft Entra ID permissions alongside your Execution Policies. See the [Azure integration connections][11] section of the Integration Connections page.

Execution Policies give you two main advantages:

- **Manage access at scale**: With connections attached to runners, you create one [connection][3] per integration on each private action runner. That approach becomes hard to manage across a large fleet. An Execution Policy controls access to many targets at once. A single policy can also list more than one target, so the same rule can cover several teams or environments without being duplicated.
- **Fine-grained control**: Allow or deny specific actions or sets of actions. Limit a policy to specific targets, such as Kubernetes namespaces, Slack channels, AWS regions, or Azure subscriptions.

## Prerequisites

- The **Execution Groups Write** (`execution_groups_write`) permission. See the [Permissions](#permissions) section.
- For private actions: a private action runner running in the Datadog Agent, enrolled as ownerless.
- For Slack actions: the [Slack integration][4] installed for your Slack workspace.
- For AWS actions: an active [Datadog AWS integration][12] configured with [Role Delegation][13] (IAM access keys are not supported).
- For Azure actions: an active [Datadog Azure integration][14] with an App Registration in Public Azure (Azure Government and sovereign clouds are not supported).

## Permissions

Creating, updating, and deleting Execution Policies requires the **Execution Groups Write** (`execution_groups_write`) permission. Viewing Execution Policies requires the **Execution Groups Read** (`execution_groups_read`) permission.

- The default **Datadog Admin** role includes **Execution Groups Write** (`execution_groups_write`), and all default managed roles include **Execution Groups Read** (`execution_groups_read`).
- To grant **Execution Groups Write** to other users, add it to a [custom role][5] and assign that role to the users or teams who manage Execution Policies.

These permissions control who can manage Execution Policies. To control who can use a specific Execution Policy, see the [Access](#access) section. For AWS and Azure actions, integration configuration permissions (**AWS Configuration Read**, **AWS Configuration Edit**, **AWS Configurations Manage**, **Azure Configuration Read**, **Azure Configuration Edit**, and **Azure Configurations Manage**) control only who can view or modify the integration configuration in Datadog, not who can run actions.

## Policy structure

An Execution Policy is a single allow or deny rule made up of the following components:

Effect
: **Allow** or **Deny**. New policies default to **Allow**.

Actions
: The actions the policy covers, from a single integration. You can select specific actions, select whole bundles, or use the selectors that cover all actions or all read-only actions.

Targets
: Where the policy applies. Targets depend on the type of action. See the [Targets](#targets) section.

Access
: Who can view and edit the policy, and who the policy applies to. See the [Access](#access) section.

### Targets

Targets choose where an Execution Policy applies. A policy can define more than one target, so the same rule can cover more than one set of resources without duplicating the policy.

{{% collapse-content title="Private actions: Agents" level="h4" id="targets-private-actions" %}}

For private actions, a target is a set of Agent tags that selects which Agents (running a private action runner) the policy applies to. For example, you can define one target per team or per environment.

- Tags are matched with AND semantics. An Agent must carry all of the tags in a target to match it.
- To match every Agent that has a private action runner enabled, use a wildcard `*` by itself as a target.
- Partial or patterned wildcards such as `env:*` or `*:prod`, and combining `*` with other tags, are not supported.
- Optionally, name a target to help distinguish multiple targets on the same policy.

As you edit a target's tags, Datadog shows a live count of how many Agents match it.

Some integrations also support a scope that limits the policy further. For example, for Kubernetes, set **Target Namespaces** to limit the policy to specific namespaces.

An Execution Policy with no targets is valid, but has no effect. It never matches an Agent, so it never authorizes anything. Datadog labels these policies as "targets nothing" so you know to complete or remove them.

{{% /collapse-content %}}

{{% collapse-content title="Slack actions: Workspaces and channels" level="h4" id="targets-slack" %}}

For Slack actions, a policy targets Slack workspaces and private channels:

Workspaces
: The Slack workspaces the policy applies to. Select one or more workspaces, or **All workspaces**. A policy with no workspaces is inactive.

Channels
: The private channels the policy applies to, matched by channel name. Enter an exact channel name, such as `incident-response`, or use `*` to match any sequence of characters, such as `incident-*`. Leave **Channels** empty to match all private channels in the selected workspaces.

A policy can cover only Slack actions that target a channel.

{{% /collapse-content %}}

{{% collapse-content title="AWS actions: Accounts and regions" level="h4" id="targets-aws" %}}

For AWS actions, a policy targets AWS integration accounts and optionally scopes execution to specific AWS regions:

Target Accounts
: The AWS accounts configured in the Datadog AWS integration that the policy applies to. Search by account name, 12-digit AWS account ID, or integration ID. Selecting an account matches its Datadog AWS integration UUID (`aws_integration_id:<uuid>`). A policy can include up to 100 targets. Optionally, add a target name to distinguish multiple targets on the same policy.

Target Regions
: Optional. Limit the policy to specific AWS regions. Select from the list of AWS regions or enter a pattern using `*` as a wildcard (for example, `us-east-*`). Leave **Target Regions** empty to apply the policy to all regions. AWS actions that do not take a `region` input are not restricted by a region filter.

An Execution Policy with no targets is valid, but has no effect and never authorizes actions.

{{% /collapse-content %}}

{{% collapse-content title="Azure actions: App Registrations and subscriptions" level="h4" id="targets-azure" %}}

For Azure actions, a policy targets Azure App Registrations configured in the Datadog Azure integration (Public Azure only) and optionally scopes execution to specific Azure subscriptions:

App Registration
: The Azure App Registrations configured in the Datadog Azure integration that the policy applies to, identified by tenant ID and client ID (`Tenant: <tenant_id>, Account: <client_id>`). A policy can include up to 100 targets. Optionally, add a target name to distinguish multiple targets on the same policy.

Target Subscriptions
: Optional. Limit the policy to specific Azure subscriptions. Select from subscriptions belonging to the selected App Registrations, or enter a subscription ID or pattern using `*` as a wildcard. Leave **Target Subscriptions** empty to apply the policy to all subscriptions. Azure actions that do not take a `subscriptionId` input are not restricted by a subscription filter.

An Execution Policy with no targets is valid, but has no effect and never authorizes actions.

{{% /collapse-content %}}

### Access

Execution Policies have **Access** settings that control who can view and manage them, and who a policy applies to. Access works alongside the **Execution Groups Write** (`execution_groups_write`) permission (see the [Permissions](#permissions) section). The permission decides who can manage Execution Policies at all, while Access decides which specific policies each user can view, edit, or be governed by.

| Access level | Can view | Can edit | Policy applies to them |
|---|:---:|:---:|:---:|
| **Viewer** | Yes | No | No |
| **Resolver** | Yes | No | Yes |
| **Editor** | Yes | Yes | Yes |

Whether a policy "applies to" a user is what connects Access to authorization. An **Allow** policy grants its actions only to the users it applies to, and a **Deny** policy restricts only the users it applies to. A **Viewer** can see the policy but is never granted or restricted by it.

When you create an Execution Policy, you become its Editor. To apply the policy to others, click **Edit access** and grant **Resolver** or **Editor** access to users, teams, or your organization.

## Create an Execution Policy

1. Go to [**Actions > Execution Policies**][6] (or, for AWS or Azure, open the **Amazon Web Services** or **Azure** integration tile, select an account or App Registration, and click **Execution Policies**), then click **Create Execution Policy**.
2. Enter a **Name** (for example, `read-only-kubernetes`) or use the auto-generated one.
3. Set the **Effect** to **Allow** or **Deny**.
4. Under **Actions**, select the **Integration**, then select the actions to include.
5. Set the targets for the integration:
    - **Private actions**: Optionally, set a scope, such as **Target Namespaces** for Kubernetes. Under **Targets**, add one or more tags to select the Agents this policy applies to. See the [Private actions: Agents](#targets-private-actions) section.
    - **Slack actions**: Under **Workspaces**, select one or more Slack workspaces, or **All workspaces**. Under **Channels**, enter channel names or patterns, or leave the field empty. See the [Slack actions: Workspaces and channels](#targets-slack) section.
    - **AWS actions**: Under **Targets**, select an account under **Target Accounts** (click **Add target** to add more accounts). Optionally, under **Target Regions**, select AWS regions or enter wildcard patterns, or leave the field empty for all regions. See the [AWS actions: Accounts and regions](#targets-aws) section.
    - **Azure actions**: Under **Targets**, select an **App Registration** (click **Add target** to add more App Registrations). Optionally, under **Target Subscriptions**, select Azure subscriptions or enter wildcard patterns, or leave the field empty for all subscriptions. See the [Azure actions: App Registrations and subscriptions](#targets-azure) section.
6. Under **Access**, click **Edit access** and set who can view and edit the policy, and who it applies to. See the [Access](#access) section.
7. Click **Create**.

To see policies for one integration on the Execution Policies page, select it in the **Integration** facet.

## Use an Execution Policy in a workflow

Only the workflow owner can turn on Execution Policies for a workflow.

1. Open a workflow that you own.
1. Click the cog (**Settings**) icon, then click **Edit permissions**.
1. Under **Execution Policies**, turn on **Enable actions to run using Execution Policies**.
1. Click **Save**.

<div class="alert alert-warning">If a workflow runs as its owner, its editors can run any action that the owner's policies allow. To limit this, set the workflow's <a href="/actions/workflows/access_and_auth/#workflow-identity">Run as</a> identity to <strong>Initiator</strong> or <strong>Service Account</strong>.</div>

### Target an Agent from a private action step

When you configure a private action step in a workflow, you can target an Agent directly:

1. In the step's connection picker, choose **Target** instead of **Connection**.
2. Select how to identify the Agent:
    - **Hostname**: Use for a private action runner on a specific Datadog Agent host.
    - **Orch Cluster ID**: Use for a private action runner in a Kubernetes Cluster Agent.
3. Enter the hostname or orchestration cluster ID of the target Agent.
4. If the action requires authentication, under **Credentials**, select a [credential-only connection][9].

Targeting an Agent creates a virtual connection for the step, identified by the target Agent only. The virtual connection carries no credentials. If you select a credential-only connection, it supplies the credentials. When the workflow runs, the action executes only if an Execution Policy authorizes it for that target and the requesting user.

For credential configuration instructions, see [Handling private action credentials][8].

### Target a private Slack channel from a Slack step

In a Slack step, select the workspace and enter a private channel that an Execution Policy allows you to use.

When Execution Policies are off for the workflow, Slack steps that target a private channel show **Enable Execution Policies to target private Slack channels**. If you're the workflow owner, click **Enable**. Otherwise, contact the workflow owner.

### Target an AWS account from an AWS step

In an AWS step, open the **Connection** dropdown, scroll to **Existing AWS Integrations**, and select an AWS account that an Execution Policy allows you to use.

When Execution Policies are off for the workflow, the workflow editor shows **Enable Execution Policies to save this workflow**. If you're the workflow owner, click **Enable**. Otherwise, contact the workflow owner.

When the workflow runs, Datadog checks Execution Policies for the workflow's [**Run as**][15] identity, and AWS enforces the permissions attached to the AWS integration's default IAM role. To assume a different IAM role in the same AWS account, create a dedicated [AWS Assume Role connection][3].

### Target an Azure App Registration from an Azure step

In an Azure step, open the **Connection** dropdown, scroll to **Existing Azure Integrations**, and select an App Registration that an Execution Policy allows you to use.

When Execution Policies are off for the workflow, the workflow editor shows **Enable Execution Policies to save this workflow**. If you're the workflow owner, click **Enable**. Otherwise, contact the workflow owner.

When the workflow runs, Datadog checks Execution Policies for the workflow's [**Run as**][15] identity, and Azure enforces the Azure RBAC roles and Microsoft Entra ID permissions assigned to the App Registration.

## Supported integrations

Execution Policies authorize actions for the following integrations:

| Integration | Type | Targets |
|---|---|---|
| **Kubernetes** (`com.datadoghq.kubernetes.*`) | Private actions | Agents, with optional Target Namespaces |
| **Remote Action** (`com.datadoghq.remoteaction.*`), including the rshell bundle (the `runCommand` action) and network path actions | Private actions | Agents |
| **Script** (`com.datadoghq.script.*`) | Private actions | Agents |
| **HTTP** (`com.datadoghq.http.*`) | Private actions | Agents |
| **MongoDB** (`com.datadoghq.mongodb.*`) | Private actions | Agents |
| **Slack** | Slack actions | Workspaces and private channels |
| **AWS** (`com.datadoghq.aws.*`) | AWS actions | AWS integration accounts, with optional Target Regions |
| **Azure** (`com.datadoghq.azure.*`) | Azure actions | Azure App Registrations (Public Azure), with optional Target Subscriptions |

The [Private Action Runner Reference][7] shows which private actions each runner type supports. If your integration isn't authorizable through Execution Policies, use [Connections][3] instead.

## Default Execution Policies

For private actions, Datadog provisions default Execution Policies in your organization so that read-only actions work as soon as a runner enrolls. No setup of your own is required. They:

- Target every Agent that runs a private action runner (target selector `*`).
- Grant read-only Kubernetes and read-only Remote Action actions.
- Let everyone in your organization run those read-only actions. Users who have the `execution_groups_write` permission, which the Datadog Admin role includes by default, can also edit them.

The default Execution Policies cover read-only private actions only. To run write-capable actions, or to scope access to specific Agents, namespaces, teams, or users, see the [Create an Execution Policy](#create-an-execution-policy) section.

AWS and Azure actions do not have automatic default Execution Policies. Before running actions that use an AWS or Azure integration connection, a user with the **Execution Groups Write** (`execution_groups_write`) permission must create an **Allow** Execution Policy for the target account or App Registration. See the [Create an Execution Policy](#create-an-execution-policy) section.

## Authorization workflow

Authorization happens in Datadog before an action runs. Every evaluation follows two rules:

- **Default deny**: If no policy explicitly allows the action, it is denied.
- **Deny overrides allow**: If any matching policy denies the action, it is denied, even if another policy allows it.

### Private actions

Because authorization happens before a task is dispatched, the runner executes only actions that have already been authorized. When a private action is requested against a runner in the Datadog Agent:

1. Datadog identifies the target Agent (by hostname or orchestration cluster ID) and its tags.
2. Datadog finds the Execution Policies whose **Targets** match those tags.
3. Datadog evaluates the matching policies for the requested action and the requesting user.
4. If a policy allows the action and no policy denies it, the task is dispatched to the Agent, which runs it. Otherwise, the action is denied and never reaches the Agent.

### Slack actions

When a Slack action runs:

1. Datadog resolves the target workspace and channel.
2. If the channel is public, the action runs. Datadog doesn't check policies.
3. If the channel is private, Datadog evaluates the Execution Policies for that action, workspace, and channel, and for the identity running the action.
4. If a policy allows the action and no policy denies it, the action runs. Otherwise, the action is denied.

### AWS actions

Running an AWS action with an AWS integration connection requires authorization in both Datadog and AWS. Execution Policies do not grant missing AWS IAM permissions, and AWS IAM permissions do not bypass Datadog authorization.

When an AWS action runs using an AWS integration connection:

1. Datadog identifies the target AWS integration account (`aws_integration_id:<uuid>`) and, if the action includes a `region` input, the target AWS region.
2. Datadog evaluates the Execution Policies that match the action, target account, optional region scope, and the identity running the action (the workflow's [**Run as**][15] identity in a workflow, or the executing user elsewhere).
3. If no matching **Allow** policy applies to that identity (**Resolver** or **Editor** access), or if any matching **Deny** policy applies, Datadog denies the action before calling AWS.
4. If Datadog authorizes the action, Datadog assumes the AWS integration's default IAM role and sends the request to AWS. AWS independently checks the IAM role's permissions and runs the operation only if the role permits it.

### Azure actions

Running an Azure action with an Azure integration connection requires authorization in both Datadog and Azure. Execution Policies do not grant missing Azure RBAC or Microsoft Entra ID permissions, and Azure permissions do not bypass Datadog authorization.

When an Azure action runs using an Azure integration connection:

1. Datadog identifies the target Azure App Registration (by tenant ID and client ID) and, if the action includes a `subscriptionId` input, the target Azure subscription.
2. Datadog evaluates the Execution Policies that match the action, target App Registration, optional subscription scope, and the identity running the action (the workflow's [**Run as**][15] identity in a workflow, or the executing user elsewhere).
3. If no matching **Allow** policy applies to that identity (**Resolver** or **Editor** access), or if any matching **Deny** policy applies, Datadog denies the action before calling Azure.
4. If Datadog authorizes the action, Datadog authenticates with the App Registration in Public Azure and sends the request to Azure. Azure independently checks the App Registration's applicable Azure RBAC roles and Microsoft Entra ID permissions. Azure runs the operation only if those permissions permit it.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /actions/private_actions/
[2]: /actions/private_actions/enroll_runner/
[3]: /actions/connections/
[4]: /integrations/slack/
[5]: /account_management/rbac/
[6]: https://app.datadoghq.com/actions/execution-policies
[7]: /actions/private_actions/reference/
[8]: /actions/connections/private_action_credentials/
[9]: /actions/private_actions/authorize_private_actions/#connections
[10]: /actions/connections/integration/#aws-integration-connections
[11]: /actions/connections/integration/#azure-integration-connections
[12]: /integrations/amazon_web_services/
[13]: /integrations/guide/aws-manual-setup/?tab=roledelegation
[14]: /integrations/azure/
[15]: /actions/workflows/access_and_auth/#workflow-identity
