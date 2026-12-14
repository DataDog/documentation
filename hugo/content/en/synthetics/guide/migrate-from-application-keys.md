---
title: Migrate Synthetic Monitoring Automation from Application Keys to Access Tokens
description: "Replace application keys with Service Access Tokens, Personal Access Tokens, or Workload Identity Federation to create, edit, and run Synthetic tests with the API, Terraform, and datadog-ci."
algolia:
  tags: ['synthetics application key', 'synthetics access token', 'access_token_required', 'service access token', 'personal access token']
further_reading:
- link: "/account_management/service-access-tokens/"
  tag: "Documentation"
  text: "Service Access Tokens"
- link: "/account_management/personal-access-tokens/"
  tag: "Documentation"
  text: "Personal Access Tokens"
- link: "/account_management/org_settings/service_accounts/"
  tag: "Documentation"
  text: "Service Accounts"
- link: "/account_management/workload_identity_federation/"
  tag: "Documentation"
  text: "Workload Identity Federation"
- link: "/continuous_testing/cicd_integrations/configuration"
  tag: "Documentation"
  text: "Continuous Testing and CI/CD Configuration"
---

## Overview

<div class="alert alert-warning">Starting <strong>January 18, 2027</strong>, Datadog only accepts access tokens or Workload Identity Federation (WIF) for creating, editing, or running Synthetic tests and test suites with the API. Requests that use application keys for these operations fail with a <code>403 access_token_required</code> error.</div>

Starting January 18, 2027, Datadog only accepts [access tokens](#choose-a-credential) or [Workload Identity Federation][1] (WIF) for creating, editing, or running Synthetic tests and test suites with the API, including through [Terraform](#terraform), [datadog-ci](#datadog-ci) (`synthetics run-tests`, `synthetics deploy-tests`), and other API clients. On that date, Datadog stops accepting application keys for these operations, and requests that use them fail with a `403 access_token_required` error.

Interactive login to the Datadog web app and OAuth-based clients are not affected by this change.

Switch to the credential that best fits your setup:

- **Automation running on a cloud platform supported by Workload Identity Federation**: Use [WIF][1]. Datadog trusts your platform's identity directly, so there is no secret to store or rotate.
- **Service automation (CI/CD pipelines, Terraform, scheduled jobs)**: Use a [Service Access Token][2] (SAT). It belongs to a service account rather than a person, so it keeps working when people change teams or leave.
- **Personal scripts and one-off API calls**: Use a [Personal Access Token][3] (PAT) or the [Datadog Pup CLI][4].

### Are you affected?

This change affects you if you use application keys to create, modify, or run Synthetic tests or test suites through automation, including:

- Terraform (the `datadog_synthetics_test` resource)
- `datadog-ci` and the CI integrations built on it, such as the [GitHub Action][5] and the [Azure DevOps extension][6]
- [Datadog API clients][7]
- Custom scripts that call the [Synthetics API][8]

### Why this change

Application keys are long-lived by default and do not require authorization scopes, which makes them attractive targets for attackers. Because Synthetic tests can reference sensitive credentials, Datadog requires access tokens with explicit permission scopes to create, modify, and run them. This enforces the principle of least privilege and reduces the risk of unauthorized access to sensitive information.

## Choose a credential

| Use case | Recommended credential | Why |
|---|---|---|
| CI/CD pipelines on a platform supported by WIF, such as GitHub Actions or AWS | [Workload Identity Federation][1] | No stored secret to rotate or leak |
| CI/CD pipelines, Terraform, scheduled jobs | [Service Access Token][2] | Owned by a [service account][9], not tied to an individual user; optional expiration |
| Personal scripts and one-off API calls | [Personal Access Token][3] | Tied to your user; requires an expiration between 24 hours and one year |
| Interactive command-line use | [Datadog Pup CLI][4] | Uses OAuth through a browser sign-in; not suited for unattended automation |

Datadog recommends service accounts for automation. A PAT stops working if its owner changes roles or leaves the organization.

Service Access Tokens and Personal Access Tokens are standalone credentials: they do not need to be paired with an API key.

## Migrate to a Service Access Token

1. In [**Organization Settings** > **Service Accounts**][10], select the service account your automation uses. If you don't have one, [create a service account][11].
2. [Create a Service Access Token][12] with the Synthetics scopes your automation requires, such as `synthetics_read` and `synthetics_write`. If your automation also manages global variables or private locations, add the matching scopes, such as `synthetics_global_variable_write` or `synthetics_private_location_write`.
3. Replace the application key with the new token wherever the key is configured, such as the `DD_APP_KEY` environment variable or your CI secret store. See [Update your tools](#update-your-tools) for tool-specific settings.
4. After you verify that your automation works with the new token, [revoke the application key][13] if it is not used elsewhere in your Datadog organization. If an API key was paired with the application key, you can also [revoke the API key][14] if no other workflow requires it.

To use a Personal Access Token instead, create one from [**Personal Settings** > **Access Tokens**][15] and follow the same steps. For details, see [Create a Personal Access Token][16].

## Update your tools

### Terraform

Access tokens work with all versions of the [Datadog Terraform provider][17]: set the token in place of the application key, in the `app_key` provider argument or the `DD_APP_KEY` environment variable.

Starting with version 4.11.0, the provider also supports native bearer token authentication through the `bearer_token` argument or the `DD_BEARER_TOKEN` environment variable:

```hcl
provider "datadog" {
  bearer_token = var.datadog_access_token
}
```

To run Terraform without a stored credential, see [Workload Identity Federation][18].

### datadog-ci

Access tokens work with all versions of [`datadog-ci`][19]: set the token in place of the application key (`DD_APP_KEY` or `DATADOG_APP_KEY`).

Starting with version 5.29.0, you can also set the token with the `DD_ACCESS_TOKEN` environment variable or the `--accessToken` flag. With this option, `datadog-ci` doesn't require an API key or an application key:

```shell
export DD_ACCESS_TOKEN="<ACCESS_TOKEN>"
datadog-ci synthetics run-tests --public-id abc-def-ghi
```

For CI integrations that wrap `datadog-ci`, such as the [GitHub Action][5] and the [Azure DevOps extension][6], set the access token in place of the application key.

### API and API clients

Pass the access token as a Bearer token in the `Authorization` header. This method does not require an API key:

```shell
curl -X POST "https://api.{{< region-param key="dd_site" >}}/api/v1/synthetics/tests/trigger/ci" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"tests": [{"public_id": "abc-def-ghi"}]}'
```

If your scripts or API clients already send the `DD-APPLICATION-KEY` header, you can pass the access token in that header instead. When a valid access token is in the `DD-APPLICATION-KEY` header, Datadog authenticates with the token only and does not evaluate the `DD-API-KEY` header.

## Timeline

- **Before January 18, 2027**: Service Access Tokens and Personal Access Tokens are supported for all Synthetics API operations. Complete your migration to access tokens or, where supported, Workload Identity Federation before the enforcement date.
- **January 18, 2027**: Datadog stops accepting application keys for creating, editing, or running Synthetic tests and test suites. Requests that rely on application keys for these operations fail with a `403 access_token_required` error.

## Troubleshooting

`403 access_token_required`
: The request authenticated with an application key. Replace the application key with an access token, as described in [Migrate to a Service Access Token](#migrate-to-a-service-access-token).

`403 Forbidden` with an access token
: The token is missing a scope required by the operation. Edit the token to add the missing Synthetics scopes. You can update the scopes of an existing token without creating a new one.

For help with this migration, contact [Datadog Support][20].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /account_management/workload_identity_federation/
[2]: /account_management/service-access-tokens/
[3]: /account_management/personal-access-tokens/
[4]: https://github.com/DataDog/pup
[5]: /continuous_testing/cicd_integrations/github_actions
[6]: /continuous_testing/cicd_integrations/azure_devops_extension
[7]: /extend/community/libraries/#api-and-dogstatsd-client-libraries
[8]: /api/latest/synthetics/
[9]: /account_management/org_settings/service_accounts/
[10]: https://app.datadoghq.com/organization-settings/service-accounts
[11]: /account_management/org_settings/service_accounts/#create-service-account
[12]: /account_management/service-access-tokens/#create-a-service-access-token
[13]: /account_management/api-app-keys/#remove-application-keys
[14]: /account_management/api-app-keys/#revoke-api-keys-or-remove-client-tokens
[15]: https://app.datadoghq.com/personal-settings/access-tokens
[16]: /account_management/personal-access-tokens/#create-a-personal-access-token
[17]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs
[18]: /account_management/workload_identity_federation/#run-the-datadog-terraform-provider-from-github-actions
[19]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-synthetics
[20]: /help/
