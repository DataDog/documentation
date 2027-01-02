---
title: Manage Feature Flag Environments with Terraform
description: Create, update, import, and delete Datadog feature flag environments with the Datadog Terraform provider.
further_reading:
- link: "https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/feature_flag_environment"
  tag: "External Site"
  text: "datadog_feature_flag_environment resource reference"
- link: "/feature_flags/guide/manage_flags_with_terraform/"
  tag: "Guide"
  text: "Manage Feature Flags with Terraform"
- link: "/feature_flags/concepts/environments/"
  tag: "Documentation"
  text: "Environments"
- link: "/feature_flags/concepts/approvals/"
  tag: "Documentation"
  text: "Feature Flags Approvals"
---

## Overview

Use the [`datadog_feature_flag_environment`][1] resource of the [Datadog Terraform provider][2] to define [feature flag environments][3] as code. The resource manages the name of an environment, the `DD_ENV` values that map to it, and its settings.

The resource does not manage flags. To define flags as code, see [Manage Feature Flags with Terraform][4].

The provider does not include a data source for environments. To find the ID of an environment that Terraform does not manage, use the [List environments API][5]. For an example, see [Import an existing environment](#import-an-existing-environment).

## Prerequisites

- Version 4.35.0 or later of the Datadog Terraform provider. To install and authenticate the provider, see [Terraform][6].
- Credentials for a user or service account that has these [permissions][7]:
  - **Feature Flag Environment Read**
  - **Feature Flag Environment Write**
- Editor access to each environment that Terraform updates or deletes, if the environment has [environment permissions][8].

## Create an environment

Datadog creates **Development**, **Staging**, and **Production** environments for your organization by default. To manage one of them with Terraform, [import it](#import-an-existing-environment) instead of creating it.

1. Add a `datadog_feature_flag_environment` resource to your configuration. This example maps two `DD_ENV` values to one environment:

   ```hcl
   resource "datadog_feature_flag_environment" "qa" {
     name    = "QA"
     queries = ["qa-us", "qa-eu"]
   }
   ```

2. Run `terraform plan` and review the changes.
3. Run `terraform apply`. Datadog creates the environment. Every existing flag starts disabled in it.
4. Before you enable a flag in the new environment, check its default variant there. The new environment ignores the `default_variant_key` of existing flags. See [Set the initial default variant][9].

### Map DD_ENV values to the environment

`queries` is the list of `env` or `DD_ENV` values that your applications send. Each entry is an exact value, not a search query:

- The list must contain at least one value.
- A value can belong to only one environment in your organization.
- A value must start with a letter. It can contain letters, numbers, underscores, hyphens, colons, periods, and slashes.
- Wildcards are not supported.

`terraform plan` does not detect invalid or duplicate values. The apply fails instead, and the environment does not change.

### Configure environment settings

The following settings are optional. If you remove one from your configuration, the result depends on the argument:

| Argument | Effect when `true` | Default | Result of removing the argument |
|---|---|---|---|
| `is_production` | Marks the environment as a [production environment][10]. | `false` | Terraform sets it to `false`. |
| `require_feature_flag_approval` | Requires [approval](#require-approval-for-flag-changes) for changes to flags in the environment. | `false` | Terraform sets it to `false`. |
| `observe_full_evaluation_data` | Lets SDKs include original targeting keys and evaluation context in [flag evaluation events][11]. | `false` | The environment keeps its current value. |

To require signed tokens for assignment requests, see [Require subject authorization](#require-subject-authorization).

To manage environment permissions, use the [`datadog_restriction_policy`][12] resource. Set its `resource_id` to `feature-flag-environment:<ENVIRONMENT_ID>`.

### Require approval for flag changes

To require [approval][13] for changes to flags in an environment, set both `is_production` and `require_feature_flag_approval` to `true`:

```hcl
resource "datadog_feature_flag_environment" "production" {
  name                          = "Production"
  queries                       = ["production"]
  is_production                 = true
  require_feature_flag_approval = true
}
```

This setting also affects flags that Terraform manages. If any production environment requires approval, Terraform needs the **Feature Flag Approvals Override** permission to update or archive a flag. See [Update a flag that requires approval][14].

### Require subject authorization

[Subject authorization][15] requires a signed token for each request that downloads flag assignments. It is available by request. Before you enable it, register an OIDC provider and update your applications to send tokens. Otherwise, Datadog rejects their assignment requests.

Set the state and the provider ID together:

```hcl
resource "datadog_feature_flag_environment" "mobile" {
  name    = "Mobile"
  queries = ["mobile"]

  subject_authorization_state            = "enabled"
  subject_authorization_oidc_provider_id = "<OIDC_PROVIDER_ID>"
}
```

- To disable subject authorization, set `subject_authorization_state` to `disabled`. If you remove the argument, the environment keeps its current state.
- To clear the provider, disable subject authorization and remove `subject_authorization_oidc_provider_id`. If subject authorization is still enabled, the apply fails.

## Update an environment

To update an environment, edit its configuration, then run `terraform plan` and `terraform apply`. The environment keeps its ID and its flag configuration, even if you change its name.

An update affects every flag in the environment. For example, if you remove a value from `queries`, applications that send that value stop receiving flag configuration.

### Move a DD_ENV value to another environment

To move a value, Terraform must remove it from one environment before it adds it to the other. Add `depends_on` to the environment that receives the value. This example moves `staging-eu` from `Staging` to `Staging EU`:

```hcl
resource "datadog_feature_flag_environment" "staging" {
  name    = "Staging"
  queries = ["staging-us"]
}

resource "datadog_feature_flag_environment" "staging_eu" {
  name    = "Staging EU"
  queries = ["staging-eu"]

  depends_on = [datadog_feature_flag_environment.staging]
}
```

Without `depends_on`, Terraform can change the environments in either order, and the apply can fail.

After the apply, applications that send the value use the flag configuration of the environment that received it. If that environment is new, every flag starts disabled in it.

## Import an existing environment

Terraform imports an environment by its ID. The following steps use an `import` block, which requires Terraform 1.5 or later.

1. Find the environment ID. This request returns the environment that contains the `DD_ENV` value `production`. The ID is in `data[0].id`:

   ```shell
   curl "https://api.{{< region-param key="dd_site" >}}/api/v2/feature-flags/environments?dd_env=production" \
     -H "DD-API-KEY: ${DD_API_KEY}" \
     -H "DD-APPLICATION-KEY: ${DD_APP_KEY}"
   ```

2. Add a `datadog_feature_flag_environment` resource that matches the settings in the response.

   <div class="alert alert-danger">Include <code>is_production</code> and <code>require_feature_flag_approval</code> if they are <code>true</code>. If you omit them, the apply sets both to <code>false</code>, and changes to flags in the environment no longer require approval.</div>

3. Add an `import` block:

   ```hcl
   import {
     to = datadog_feature_flag_environment.production
     id = "<ENVIRONMENT_ID>"
   }
   ```

4. Run `terraform plan`. If your configuration matches the environment, the plan shows `1 to import, 0 to add, 0 to change, 0 to destroy`. Any change in the plan updates the environment when you apply.
5. Edit the configuration until the plan shows only the changes that you want, then run `terraform apply`.
6. Remove the `import` block.

You can run `terraform import` instead of steps 3 and 6:

```shell
terraform import datadog_feature_flag_environment.production <ENVIRONMENT_ID>
```

The `terraform_managed` attribute is `true` only for environments that Terraform created. It stays `false` after an import, and the Datadog UI does not label the environment as managed by Terraform.

## Delete an environment

Terraform deletes an environment when you run `terraform destroy` or remove the `datadog_feature_flag_environment` resource from your configuration. Flags are different: Terraform [archives them][16] instead.

<div class="alert alert-danger">After you delete an environment, applications that send its <code>DD_ENV</code> values stop receiving flag configuration. If you create the environment again, it has a new ID, and every flag starts disabled in it.</div>

To make Terraform reject a plan that deletes the environment, add `prevent_destroy` to the resource:

```hcl
resource "datadog_feature_flag_environment" "production" {
  # ...

  lifecycle {
    prevent_destroy = true
  }
}
```

`prevent_destroy` has no effect if you remove the whole `resource` block.

### Stop managing an environment without deleting it

With Terraform 1.7 or later, replace the `resource` block with a `removed` block, then run `terraform apply`:

```hcl
removed {
  from = datadog_feature_flag_environment.production

  lifecycle {
    destroy = false
  }
}
```

Terraform removes the environment from its state. The environment itself does not change.

## Changes made outside Terraform

The Datadog UI shows a warning when someone edits an environment that Terraform created, but it does not block the edit. The next apply replaces any edit that conflicts with your configuration. To keep an edit, add it to your configuration.

If someone deletes the environment outside Terraform, the next apply creates another environment with a new ID. Every flag starts disabled in it.

## Troubleshooting

| Error message | Solution |
|---|---|
| `dd_env values are already used in other environments` | [Import the environment](#import-an-existing-environment) that has the value, or [move the value](#move-a-dd_env-value-to-another-environment). |
| `an environment with name '<NAME>' already exists` | [Import the environment](#import-an-existing-environment), or use a different name. |
| `cannot contain wildcard characters` | List each `DD_ENV` value in `queries`. |
| `Enabling subject authorization requires subject_authorization_oidc_provider_id` | Set the provider ID, or set `subject_authorization_state` to `disabled`. |
| `Non-canonical UUID` | Write the OIDC provider ID in lowercase, with hyphens and without braces. |
| `an experiment approval request already reserves this configuration` | Resolve the pending request for the experiment, then apply again. See [Experiment Approvals][17]. |
| `running experiment traffic is locked` | Finish or cancel the experiments that run in the environment, then apply again. See [Experiment Approvals][17]. |

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/feature_flag_environment
[2]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs
[3]: /feature_flags/concepts/environments/
[4]: /feature_flags/guide/manage_flags_with_terraform/
[5]: /api/latest/feature-flags/list-environments/
[6]: /integrations/terraform/
[7]: /feature_flags/concepts/permissions/#organization-level-permissions
[8]: /feature_flags/concepts/permissions/#environment-permissions
[9]: /feature_flags/guide/manage_flags_with_terraform/#set-the-initial-default-variant
[10]: /feature_flags/concepts/environments/#production-environments
[11]: /feature_flags/guide/server_evaluation_events/#evaluation-event-privacy
[12]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/restriction_policy
[13]: /feature_flags/concepts/approvals/#require-approvals-on-an-environment
[14]: /feature_flags/guide/manage_flags_with_terraform/#update-a-flag-that-requires-approval
[15]: /feature_flags/concepts/subject_authorization/
[16]: /feature_flags/guide/manage_flags_with_terraform/#archive-a-flag
[17]: /experiments/approvals/
