---
title: Permissions and Access Control for Feature Flags
description: Control who can read and write feature flags and environments in Datadog.
further_reading:
- link: "/feature_flags/concepts/approvals"
  tag: "Documentation"
  text: "Approvals"
- link: "/account_management/rbac/"
  tag: "Documentation"
  text: "Role Based Access Control"
- link: "/feature_flags/concepts/environments"
  tag: "Documentation"
  text: "Environments"
---

## Overview

Datadog Feature Flags supports organization-level permissions, granular per-flag access controls, and environment permissions. Use these controls to limit who can view or change flag configuration and environments.

## Organization-level permissions

Control access at the organization level with the following permissions:

| Permission | Description |
|------------|-------------|
| **Feature Flag Config Read** | View feature flag configuration |
| **Feature Flag Config Write** | Create, clone, and modify feature flag configuration |
| **Feature Flag Environment Config Read** | View environment configuration |
| **Feature Flag Environment Config Write** | Create and modify environments |
| **Feature Flag Approvals Override** | Disable approvals on existing flags and override the approvals workflow |

Assign these permissions through [Datadog roles][1].

## Granular access on individual flags

Restrict access on a specific flag by selecting **Settings > Permissions** on the flag details page:

{{< img src="feature_flags/concepts/flag-grace-modal-2.png" alt="Permissions settings panel on a feature flag showing granular access controls for users, service accounts, roles, and teams." style="width:65%;" >}}

Grant one of the following access levels to individual users, service accounts, roles, or teams:

| Access level | Description |
|--------------|-------------|
| **Viewer** | View the flag. |
| **Contributor** | View the flag and [submit change suggestions][2] for review. Cannot approve or reject suggestions, or manage permissions on the flag. |
| **Editor** | View the flag, submit change suggestions for review, and [approve or reject][3] suggested changes. Can also manage permissions on the flag. |

Users without granular access can still view the flag if they have read permissions at the organization level.

## Environment permissions

Environment permissions control who can change feature flags in a specific environment, such as Production. They apply in addition to organization-level permissions and granular access on individual flags. To make a change, you need all of the following:

- The organization-level permission for the change, such as **Feature Flag Config Write**.
- The required access to the flag.
- The required access to each environment that the change affects.

An environment without environment permissions adds no restrictions. Any user with the required organization-level permissions and flag access can change flags in it.

### Environment access levels

Grant one of the following access levels on an environment:

| Access level | Description |
|--------------|-------------|
| **Viewer** | View the environment. Environment permissions do not hide an environment: everyone in your organization keeps Viewer access. |
| **Contributor** | Change flags in the environment, such as their status, targeting rules, and rollouts. Submit [change suggestions][2] for review and withdraw your own. |
| **Editor** | Everything a Contributor can do. Also edit or delete the environment, [approve or reject][3] change suggestions, withdraw other users' change suggestions, and manage the environment's permissions. |

Viewing environments is controlled by the **Feature Flag Environment Config Read** organization permission.

### Set environment permissions

To manage an environment's permissions, you need **Feature Flag Environment Config Write** and Editor access to the environment.

1. Navigate to [**Feature Flags > Settings > Environments**][6]. The **Access** column shows whether each environment is restricted.

   {{< img src="feature_flags/concepts/environment-permissions-access-column.png" alt="Environments list in Feature Flags settings, with an Access column that shows whether each environment is Unrestricted or Restricted." style="width:100%;" >}}

2. Click the environment you want to restrict.
3. In the **Environment access** section, click **Edit Access**.

   {{< img src="feature_flags/concepts/environment-permissions-side-panel.png" alt="Edit Environment side panel with the Environment access section, showing a restricted environment and the Edit Access button." style="width:60%;" >}}

4. Add the users, service accounts, roles, or teams that need access, and choose an access level for each.

   {{< img src="feature_flags/concepts/environment-permissions-access-modal.png" alt="Who has access? modal for an environment, with a role as Editor, a team as Contributor, and Viewer access for the organization." style="width:65%;" >}}

5. Save your changes.

On a flag's **Settings > Permissions** panel, the **Environment restrictions** section lists the restricted environments that limit who can change the flag.

{{< img src="feature_flags/concepts/environment-permissions-flag-restrictions.png" alt="Permissions panel on a feature flag, with an Environment restrictions section that lists a restricted environment and who can edit it." style="width:65%;" >}}

To manage environment permissions programmatically, use the [Restriction Policies API][7] with the resource ID `feature-flag-environment:<ENVIRONMENT_ID>`. The supported relations are `viewer`, `contributor`, and `editor`. The `viewer` relation can only be granted to your organization.

Deleting an environment also deletes its environment permissions.

### Required environment access

The following table lists the environment access that each change requires:

| Change | Required environment access |
|--------|-----------------------------|
| Enable or disable a flag in an environment | Contributor on the environment |
| Change targeting rules, allocations, the default variant, or variant overrides in an environment | Contributor on the environment |
| Start, pause, resume, or stop a rollout | Contributor on the rollout's environment |
| Start, conclude, or cancel an experiment or bandit, or another action that changes its allocations | Contributor on each environment of the affected allocations |
| Move a draft experiment or draft allocation to another environment | Contributor on both the current and the new environment |
| Create, edit, or delete a variant | Contributor on every environment |
| Archive or unarchive a flag | Contributor on every environment |
| Change a flag's [distribution channels][8] | Contributor on every environment |
| Change a flag's name, description, or tags | None |
| Submit a change suggestion, or apply an approved change | Contributor on each environment that the change affects |
| Withdraw your own change suggestion | Contributor on each environment that the change affects |
| Approve or reject a change suggestion, or withdraw another user's change suggestion | Editor on each environment that the change affects |
| Edit or delete an environment | Editor on the environment |
| Manage an environment's permissions | Editor on the environment |
| Edit the conditions of a [saved filter][9] | Editor on every flag and every environment that uses the filter |

Variants, archiving, and distribution channels apply to a flag in every environment. These changes require Contributor access to every environment in your organization.

### Approvals and environment permissions

Approving or rejecting a change suggestion requires Editor access to the flag and to each environment that the change affects.

**Feature Flag Approvals Override** lets you approve, reject, or approve and apply a flag change suggestion without Editor access to the flag or its environments. Applying an approved change as a separate step still requires Contributor access to each affected environment. Applying an experiment or bandit request also requires Contributor access to each affected environment.

### When you don't have the required access

- In Datadog, controls for changes that you don't have access to are disabled. Hover over a disabled control to see the access level and environments it requires.
- If a change is denied, the error message names the environments that you don't have access to.
- The API returns a `403 Permission Denied` error. When a saved filter update is denied, the response lists the flags and environments that you don't have access to in the `denied_flags` and `denied_environments` attributes.

{{< img src="feature_flags/concepts/environment-permissions-disabled-control.png" alt="Disabled Add Targeting Rule button on a flag, with a tooltip that says Contributor access to the Production EU environment is required to make the change." style="width:100%;" >}}

## Cloning permissions

To clone a flag, you need **Feature Flag Config Write** and access to view the source flag. See [Cloning Feature Flags][5] for the full permission requirements and how the clone copies granular access controls.

## Experiment approval permissions

Experiment approvals also require access to the experiment. Submitting or applying an experiment action requires `product_analytics_experiments_write` and Editor access to the experiment. Approving a request without applying it, or rejecting a request, requires flag Editor access or **Feature Flag Approvals Override**. Neither action requires permission to edit the experiment. See [Experiment Approvals][4] for the full permission matrix and a role configuration that allows submission without approval.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /account_management/rbac/
[2]: /feature_flags/concepts/approvals/#submit-changes-for-review
[3]: /feature_flags/concepts/approvals/#approve-reject-or-apply
[4]: /experiments/approvals/#permissions
[5]: /feature_flags/concepts/cloning/#permissions
[6]: https://app.datadoghq.com/feature-flags/settings/environments
[7]: /api/latest/restriction-policies/
[8]: /feature_flags/concepts/distribution_channels/
[9]: /feature_flags/concepts/saved_filters/#permissions-and-approvals
