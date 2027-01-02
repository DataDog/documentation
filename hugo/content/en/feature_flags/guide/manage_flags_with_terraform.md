---
title: Manage Feature Flags with Terraform
description: Create, update, import, and archive Datadog feature flags with the Datadog Terraform provider.
further_reading:
- link: "https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/feature_flag"
  tag: "External Site"
  text: "datadog_feature_flag resource reference"
- link: "/feature_flags/guide/manage_environments_with_terraform/"
  tag: "Guide"
  text: "Manage Feature Flag Environments with Terraform"
- link: "/getting_started/integrations/terraform/"
  tag: "Documentation"
  text: "Getting Started with Terraform"
- link: "/feature_flags/concepts/variants_and_flag_types/"
  tag: "Documentation"
  text: "Variants and Flag Types"
- link: "/feature_flags/concepts/approvals/"
  tag: "Documentation"
  text: "Feature Flags Approvals"
---

## Overview

Use the [Datadog Terraform provider][1] to define feature flags as code. The provider includes one resource and two data sources for flags:

| Type | Name | Purpose |
|---|---|---|
| Resource | [`datadog_feature_flag`][2] | Create, update, and archive a flag and its variants. |
| Data source | [`datadog_feature_flag`][3] | Look up one flag by its key. |
| Data source | [`datadog_feature_flags`][4] | List flags. |

The `datadog_feature_flag` resource manages the definition of a flag: its key, name, description, tags, variants, [distribution channel][5], and approval requirement. The resource does not manage how the flag behaves in each environment. Use the Datadog UI for the following tasks:

- Enable or disable the flag in an environment.
- Set targeting rules and start rollouts.
- Change the default variant of an environment after you create the flag.

You can automate some of these tasks with the [Feature Flags API][12] or the [Feature Flags MCP Server][13].

To define the environments themselves as code, see [Manage Feature Flag Environments with Terraform][6].

## Prerequisites

- Version 4.35.0 or later of the Datadog Terraform provider. To install and authenticate the provider, see [Terraform][7].
- Credentials for a user or service account that has these [permissions][8]:
  - **Feature Flag Config Read**
  - **Feature Flag Config Write**
  - **Feature Flag Environment Read**
- Access to each flag and environment that Terraform changes, if your organization restricts them. See [Required environment access][9].

Flags that require approval need one more permission. See [Update a flag that requires approval](#update-a-flag-that-requires-approval).

## Create a flag

1. Add a `datadog_feature_flag` resource to your configuration. This example defines a Boolean flag:

   ```hcl
   resource "datadog_feature_flag" "checkout_redesign" {
     key                 = "checkout-redesign"
     name                = "Checkout redesign"
     description         = "Shows the redesigned checkout page."
     value_type          = "BOOLEAN"
     tags                = ["team:checkout"]
     default_variant_key = "disabled"

     variants = {
       enabled = {
         name  = "Enabled"
         value = jsonencode(true)
       }
       disabled = {
         name  = "Disabled"
         value = jsonencode(false)
       }
     }
   }
   ```

2. Run `terraform plan` and review the changes.
3. Run `terraform apply`. Datadog creates the flag, which starts disabled in every environment.
4. In the Datadog UI, enable the flag in the environments where your application evaluates it. Until then, SDKs return the [default value from your application code][10].

You cannot change `key` or `value_type` after you create the flag.

### Set variant values

Each key in the `variants` map identifies a variant. Encode each `value` with `jsonencode`, and match the `value_type` of the flag:

| `value_type` | Example value |
|---|---|
| `BOOLEAN` | `jsonencode(true)` |
| `STRING` | `jsonencode("blue")` |
| `INTEGER` | `jsonencode(50)` |
| `NUMERIC` | `jsonencode(0.25)` |
| `JSON` | `jsonencode({ max_items = 50 })` |

A Boolean flag must have exactly two variants: one `true` and one `false`. The value of a JSON variant must be an object.

To validate the variants of a JSON flag, set `json_schema`. Datadog rejects the apply if a variant does not match the schema:

```hcl
resource "datadog_feature_flag" "checkout_limits" {
  key        = "checkout-limits"
  name       = "Checkout limits"
  value_type = "JSON"

  json_schema = jsonencode({
    type       = "object"
    properties = { max_items = { type = "integer" } }
    required   = ["max_items"]
  })

  variants = {
    standard = {
      name  = "Standard"
      value = jsonencode({ max_items = 50 })
    }
    extended = {
      name  = "Extended"
      value = jsonencode({ max_items = 200 })
    }
  }
}
```

### Set the initial default variant

Use `default_variant_key` to choose the default variant for every environment that exists when Terraform creates the flag. If you omit `default_variant_key`, Datadog uses the `true` variant for Boolean flags. For other types, Datadog uses the variant whose key is first in alphabetical order.

`default_variant_key` applies only when Terraform creates the flag:

- To change a default variant later, use the Datadog UI. If you change `default_variant_key` on an existing flag, `terraform plan` fails. If you remove it, nothing changes.
- Environments that you create after the flag ignore `default_variant_key`. In a new environment, a Boolean flag defaults to its `true` variant. Check the default variant before you enable the flag there.
- If the same configuration creates environments and flags, add `depends_on` to the flag so that Terraform creates the environments first.

## Update a flag

To update a flag, edit its configuration, then run `terraform plan` and `terraform apply`. Datadog applies all of the changes to a flag together. If one change fails, the flag does not change.

If you remove an optional argument from the configuration, the result depends on the argument:

| Removed argument | Result |
|---|---|
| `description`, `tags`, or `json_schema` | Datadog clears the value. Clearing `tags` also removes the `team` tag that sets the owner of the flag. |
| `distribution_channel` or `require_approval` | The flag keeps its current value. |

### Change variants

The `variants` map is the complete set of variants for the flag. When Terraform updates the flag, Datadog deletes each variant that is not in the map, including variants that someone added outside Terraform.

- **Rename a variant or change its value**: Edit `name` or `value`. The variant keeps its ID. You cannot change the values of a Boolean flag.
- **Change the key of a variant**: Datadog deletes the variant and creates another one with a new ID. You cannot change the variant keys of a Boolean flag.
- **Swap the names of two variants**: Use three applies. Rename the first variant to an unused name, rename the second variant, then give the first variant its final name.

Before you remove a variant from the map, use the Datadog UI to stop serving it:

1. In each environment that uses the variant as its default or override, choose another variant. Otherwise, the apply fails.
2. Remove the variant from all targeting rules.

<div class="alert alert-danger">Terraform does not check targeting rules. If a targeting rule serves a variant that you remove from the configuration, the apply still deletes the variant.</div>

### Update a flag that requires approval

A flag requires [approval][11] in either of these cases:

- `require_approval` is `true` for the flag.
- At least one production environment in your organization requires approval.

Terraform does not submit changes for review. To update or archive a flag that requires approval, Terraform credentials must have the **Feature Flag Approvals Override** permission. With this permission, the changes apply immediately. Without it, the apply fails and the flag does not change.

You also need this permission to change `require_approval` from `true` to `false`. You do not need it to create a flag or to change `require_approval` to `true`.

**Feature Flag Approvals Override** bypasses in-app review for every flag that the account can edit. Grant it to a dedicated service account, and review flag changes in your Terraform workflow instead.

## Look up flags

Use a data source to read flags without managing them. Both data sources match keys exactly, including case, and exclude archived flags. They return the ID, name, description, value type, and tags of each flag, but not its variants.

To look up one flag, use `datadog_feature_flag`. The lookup fails if no flag has the key:

```hcl
data "datadog_feature_flag" "checkout_redesign" {
  key = "checkout-redesign"
}

output "checkout_redesign_id" {
  value = data.datadog_feature_flag.checkout_redesign.id
}
```

To list flags, use `datadog_feature_flags`. You can set `key` to filter the list. If no flags match, the list is empty:

```hcl
data "datadog_feature_flags" "all" {}

output "flag_ids_by_key" {
  value = { for flag in data.datadog_feature_flags.all.flags : flag.key => flag.id }
}
```

## Import an existing flag

Terraform imports a flag by its ID. The following steps use the data source to find the ID from the flag key, which requires Terraform 1.6 or later.

1. Add a `datadog_feature_flag` resource that matches the existing flag, including all of its variants. Omit `default_variant_key`.
2. Add a data source and an `import` block:

   ```hcl
   data "datadog_feature_flag" "checkout_redesign" {
     key = "checkout-redesign"
   }

   import {
     to = datadog_feature_flag.checkout_redesign
     id = data.datadog_feature_flag.checkout_redesign.id
   }
   ```

3. Run `terraform plan`. If the only change is `terraform_managed = false -> true`, your configuration matches the flag. Any other change updates the flag when you apply.
4. Edit the configuration until the plan shows only the changes that you want, then run `terraform apply`.
5. Remove the data source and the `import` block. If you keep the data source, plans fail after the flag is archived.

If you already know the flag ID, you can run `terraform import` instead of steps 2 and 5:

```shell
terraform import datadog_feature_flag.checkout_redesign <FLAG_ID>
```

## Archive a flag

Terraform archives a flag when you run `terraform destroy` or remove the `datadog_feature_flag` resource from your configuration. Terraform does not delete the flag from Datadog.

<div class="alert alert-danger">Archiving a flag disables it in every environment, pauses its rollouts, and cancels its linked experiments. Remove the flag from your application code before you archive it.</div>

To make Terraform reject a plan that archives the flag, add `prevent_destroy` to the resource:

```hcl
resource "datadog_feature_flag" "checkout_redesign" {
  # ...

  lifecycle {
    prevent_destroy = true
  }
}
```

`prevent_destroy` has no effect if you remove the whole `resource` block.

### Stop managing a flag without archiving it

With Terraform 1.7 or later, replace the `resource` block with a `removed` block, then run `terraform apply`:

```hcl
removed {
  from = datadog_feature_flag.checkout_redesign

  lifecycle {
    destroy = false
  }
}
```

Terraform removes the flag from its state. The flag itself does not change.

## Changes made outside Terraform

The Datadog UI shows a warning when someone edits a flag that Terraform manages, but it does not block the edit. The next apply replaces any edit that conflicts with your configuration. To keep an edit, add it to your configuration.

If someone archives the flag outside Terraform, Terraform does not unarchive it. The flag stays in the Terraform state with `archived` set to `true`. An apply that changes the flag fails until you unarchive the flag in the Datadog UI.

## Troubleshooting

| Error message | Solution |
|---|---|
| `a feature flag with this key already exists` | [Import the flag](#import-an-existing-flag), or use a different key. |
| `Feature flag lookup requires exactly one match` | Check the spelling and case of the key, and check that the flag is not archived. |
| `Default variant key only applies at creation` | Remove `default_variant_key`. If several flags share a module, add `ignore_changes = [default_variant_key]` to the `lifecycle` block instead. |
| `this flag requires approval` | Use credentials that have **Feature Flag Approvals Override**. See [Update a flag that requires approval](#update-a-flag-that-requires-approval). |
| `pending suggestions exist for properties` | Approve or reject the pending change suggestions for the flag in the Datadog UI, then apply again. |
| `cannot delete a variant that is the default or override variant of environments` | In the Datadog UI, choose another variant for the environments in the message, then apply again. |
| `cannot take the name of surviving variant` | Rename the variants in separate applies. See [Change variants](#change-variants). |
| `cannot change an archived feature flag` | Unarchive the flag in the Datadog UI, then apply again. |

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs
[2]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/feature_flag
[3]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/data-sources/feature_flag
[4]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/data-sources/feature_flags
[5]: /feature_flags/concepts/distribution_channels/
[6]: /feature_flags/guide/manage_environments_with_terraform/
[7]: /integrations/terraform/
[8]: /feature_flags/concepts/permissions/#organization-level-permissions
[9]: /feature_flags/concepts/permissions/#required-environment-access
[10]: /feature_flags/concepts/evaluation_results/
[11]: /feature_flags/concepts/approvals/
[12]: /api/latest/feature-flags/
[13]: /feature_flags/feature_flag_mcp_server/
