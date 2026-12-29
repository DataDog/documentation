---
title: API and Application Keys
description: Manage API keys, application keys, and client tokens for browser applications with security features.
aliases:
    - /account_management/faq/how-do-i-reset-my-application-keys/
    - /agent/faq/how-do-i-reset-my-datadog-api-keys/
    - /account_management/faq/api-app-key-management/
algolia:
  tags: ['api key']
---

## API keys

API keys are unique to your organization. An [API key][1] is required by the Datadog Agent to submit metrics and events to Datadog.

## Application keys

[Application keys][2], in conjunction with your organization's API key, give users access to Datadog's programmatic API. Application keys are associated with the user account that created them and by default have the permissions of the user who created them. Some APIs require additional access on the application key before you can use it. See [Actions API access](#actions-api-access).

Application keys are unique to the organization where they are created. A user who belongs to more than one organization, such as a parent organization and its child organizations, needs a separate application key in each.

<div class="alert alert-info">For new integrations, including AI agents and MCP clients, use a <a href="/account_management/personal-access-tokens/">Personal Access Token</a> or <a href="/account_management/service-access-tokens/">Service Access Token</a> instead of an application key. Access tokens do not need an API key, require scopes, and can expire. To connect the Datadog MCP Server, see <a href="/mcp_server/setup/#authentication">MCP Server authentication</a>.</div>

### One-Time Read mode

One-Time Read (OTR) mode is a security feature that limits the visibility of application key secrets to creation time only. When OTR mode is enabled, application key secrets are only displayed once during creation and cannot be retrieved later for security purposes.

#### For new organizations

All application keys for new parent organizations (and their child organizations) created after August 20th, 2025 have OTR mode enabled by default. This setting is permanent and cannot be changed.

#### For existing organizations

Organization administrators can enable or disable OTR mode from [**Organization Settings** > **Application Keys**][2]. After enabling OTR mode:

- Application key secrets are visible only once, at the time of creation
- They are no longer retrievable through the UI or API
- The setting can be toggled on or off by organization administrators for 3 months after enabling
- After 3 months of being continuously enabled, OTR mode becomes permanent and the toggle is removed

**Permissions**: Users must have both the `org_app_keys_write` and `org_management` permissions to enable or disable OTR mode for their organization.

### Scopes

To better protect and secure your applications, you can specify authorization scopes for your application keys to define more granular permissions and minimize the access that applications have to your Datadog data. This gives you fine-grained access control over your applications and minimizes security vulnerabilities by limiting extraneous access. For example, an application that only reads dashboards does not need admin rights to manage users or delete any of your organization's data.

The recommended best practice for scoping application keys is to grant your keys the minimal privileges and least permissions necessary for an application to function as intended. Scoped application keys are granted only the scopes specified by the user, and no other additional permissions. While you can modify the authorization scopes of your application keys anytime, consider how those changes may impact the existing functionality or access of your application.

**Notes:**

- Users or service accounts with [permissions][3] to create or edit application keys can scope application keys. A user must have the `user_app_keys` permission to scope their own application keys, or the `org_app_keys_write` permission to scope application keys owned by any user in their organization. A user must have the `service_account_write` permission to scope application keys for service accounts.
- Application owners cannot authorize an application if they are missing any required permissions, even if they scope an application key with authorization scopes that they do not have.
- Errors due to missing permissions when writing application keys or authorizing applications display a `403 Forbidden` error. More information about various error responses can be found in the [Datadog API][4] documentation.
- If a user's role or permissions change, authorization scopes specified for their application keys remain unchanged.

### Actions API access

Action APIs include:
- [App Builder][5]
- [Actions Connections][6]
- [Workflow Automation][7]

In order to use application keys with these APIs, you must enable Actions API access on the application key. This can be done [through the UI][2] or [API][21]. By default, application keys cannot be used with these APIs.

{{< img src="account_management/click-enable-actions-api-access.png" alt="Click Enable for Actions API Access" style="width:80%;" >}}

## Client tokens

For security reasons, API keys cannot be used to send data from a browser, mobile, or TV app, as they would be exposed client-side. Instead, end user facing applications use client tokens to send data to Datadog.

 Several types of clients submit data that requires a client token, including the following examples:
- The log collectors for [web browser][8], [Android][9], [iOS][10], [React Native][11], [Flutter][12], and [Roku][13] submit logs.
- [Real User Monitoring][14] applications submit events and logs.

Client tokens are unique to your organization. To manage your client tokens, go to {{< ui >}}Organization Settings{{< /ui >}}, then click the {{< ui >}}Client Tokens{{< /ui >}} tab.

**Note**: When a user who created a client token is deactivated, the client token remains active.

## Add an API key or client token

To add a Datadog API key or client token:

1. Navigate to Organization settings, then click the [**API keys**][1] or [**Client Tokens**][15] tab.
2. Click the {{< ui >}}New Key{{< /ui >}} or {{< ui >}}New Client Token{{< /ui >}} button, depending on which you're creating.
3. Enter a name for your key or token.
4. Click {{< ui >}}Create API key{{< /ui >}} or {{< ui >}}Create Client Token{{< /ui >}}.

{{< img src="account_management/api-key.png" alt="Navigate to the API Keys page for your organization in Datadog" style="width:80%;" >}}

**Notes:**

- Your org must have at least one API key, and up to 50 API keys by default. If you need more, [contact Support][19] to request a higher limit. Managed API keys, marked with a {{< ui >}}Managed{{< /ui >}} label in the Name column, are created and controlled by a Datadog integration or service rather than by you, and don't count toward this limit. You can view that a managed API key exists and revoke it, but you can't see its value or edit its name.
- Key names must be unique across your organization.

## Revoke API keys or remove client tokens

To revoke a Datadog API key, navigate to the list of keys, and click the {{< ui >}}Revoke{{< /ui >}} {{< img src="icons/delete.png" inline="true" style="width:14px;">}} icon next to the key. To remove a client token, navigate to the list of tokens, and click the {{< ui >}}Delete{{< /ui >}} {{< img src="icons/delete.png" inline="true" style="width:14px;">}} icon next to the token.

A revoked API key stays in the list with a {{< ui >}}Revoked{{< /ui >}} status for 7 days, during which you can restore it. See [Unrevoke an API key](#unrevoke-an-api-key). A revoked API key doesn't count toward your organization's API key limit, even during those 7 days. Client tokens don't support this restoration window; after you remove a client token, it can't be recovered.

## Unrevoke an API key

If you revoke an API key by mistake, you can restore it within 7 days of revocation. After 7 days, a revoked API key is permanently removed and can't be recovered.

To unrevoke an API key:

1. Navigate to Organization settings, then click the [**API keys**][1] tab.
2. In the {{< ui >}}Status{{< /ui >}} filter, select {{< ui >}}Revoked{{< /ui >}}.
3. Locate the key you want to restore.
4. Click the {{< ui >}}Unrevoke{{< /ui >}} icon next to the key.

{{< img src="account_management/unrevoke-api-key.png" alt="The API Keys page filtered to Revoked status, with the Unrevoke icon highlighted next to a revoked key" style="width:80%;" >}}

The key returns to {{< ui >}}Active{{< /ui >}} status with its original name, ID, and value unchanged.

Unrevoking an API key is available in the UI only; there is no public API endpoint for it.

## Check when a key was last used

The {{< ui >}}Last used{{< /ui >}} timestamp for an API or application key shows when the key was last used in the past 30 days. If your organization has [Audit Trail][22] enabled, the timestamp covers the past 90 days.

If a key wasn't used during that period, {{< ui >}}Last used{{< /ui >}} is empty. An empty value doesn't distinguish a key that was never used from a key that was last used before that period.

To see which requests used a specific API key, filter Audit Trail events by the key's ID. See [API key auditing][25].

## Add application keys

To add a Datadog application key, navigate to [**Organization Settings** > **Application Keys**][2]. If you have the [permission][3] to create application keys, click {{< ui >}}New Key{{< /ui >}}.

{{< img src="account_management/app-key.png" alt="Navigate to the Application Keys page for your organization in Datadog" style="width:80%;" >}}

{{< site-region region="ap2,gov,gov2" >}}
<div class="alert alert-danger">Make sure to securely store your application key immediately after creation. The key secret cannot be retrieved later.</div>
{{< /site-region >}}

{{< site-region region="us,us3,us5,eu,ap1" >}}
<div class="alert alert-info">If your organization has One-Time Read (OTR) mode enabled, make sure to securely store your application key immediately after creation. The key secret cannot be retrieved later.</div>
{{< /site-region >}}

Because API keys and application keys are long-lived and have no built-in expiration, store them in a secrets manager, such as AWS Secrets Manager, HashiCorp Vault, or Azure Key Vault, instead of in source code or environment files. AWS Secrets Manager supports [managed rotation for Datadog API keys and application keys][24].

**Notes:**

- Application key names cannot be blank.

## Remove application keys

To remove a Datadog application key, navigate to [**Organization Settings** > **Application Keys**][2]. If you have the [permission][3] to create and manage application keys, you can see your own keys and click {{< ui >}}Revoke{{< /ui >}} next to the key you want to revoke. If you have the permission to manage all org application keys, you can search for the key you want to revoke and click {{< ui >}}Revoke{{< /ui >}} next to it.

**Note**: You can't restore a revoked application key yourself. The 7-day restoration window described in [Unrevoke an API key](#unrevoke-an-api-key) applies only to API keys.

## Key propagation delay and eventual consistency

Datadog's API and application keys follow an eventual consistency model. Due to the distributed nature of Datadog's systems, updates to keys, such as creation and revocation, may take a few seconds to fully propagate.

As a result:

- Do not use new API or application keys immediately in critical workflows. Allow a brief period (a few seconds) for propagation. You can implement a retry strategy with short exponential backoff to handle transient errors during the propagation window.
- To validate whether an API key is active and usable, call the [/api/v1/validate][16] endpoint.
- To verify that an application key is active, use the `/api/v2/validate_keys` endpoint with the appropriate key pair.

Attempting to use a newly created key before it is fully propagated may result in temporary authentication errors such as 403 Forbidden or 401 Unauthorized.

## Scope application keys

To specify authorization scopes for application keys, [make a request to the Datadog API][4] or the UI to create or edit an application key. Scopes can be specified for application keys owned by [the current user][17] or a [service account][18]. If this field is unspecified, application keys by default have all the same scopes and permissions as the user who created them.

**Notes:**

- Scope names are case-sensitive.

## Using multiple API keys

Consider setting up multiple API keys for your organization. For example, use different API keys for each of your various deployment methods: one for deploying an Agent on Kubernetes in AWS, one for deploying it on prem with Chef, one for Terraform scripts that automate your dashboards or monitors, and one for developers deploying locally.

Using multiple API keys lets you rotate keys as part of your security practice, or revoke a specific key if it's inadvertently exposed or if you want to stop using the service it's associated with.

If your organization needs more than the built-in limit of 50 API keys, contact [Support][19] to ask about increasing your limit.

## Disabling a user account

If a user's account is disabled, any application keys that the user created are revoked. Any API keys that were created by the disabled account are not deleted, and are still valid.

## Disabling an organization

If an organization is disabled, all of its API keys, application keys, and client tokens are revoked.

If the organization is re-enabled, you can restore its API keys within 7 days of revocation. See [Unrevoke an API key](#unrevoke-an-api-key). To request that application keys or client tokens be restored, contact [Datadog support][19]. Support reviews these requests case by case.

## Transferring keys

Due to security reasons, Datadog does not transfer application keys from one user to another. If you need to share an application key, use a [service account][20].

## What to do if an API or Application key was exposed

If a private key has been compromised or publicly exposed, steps should be taken as quickly as possible to ensure the security of your account. Removing the file containing the key from a public site such as GitHub **does not** guarantee it was not already accessed by another party.

Follow these steps to help safeguard your account:

**Note:** Revoking an active key may cause an impact to your services. If the scope of usage is large or undetermined, consider steps 2-5 **before** revoking the affected key.

1. Revoke the affected key.
2. Remove code containing the private key from any publicly accessible files:
    - Publish the sanitized file to your public repository.
    - Remove the sensitive data from your commit history.
3. Create a new key.
4. Update affected services with the new key.
5. Review your account for any unapproved access:
    - Users that have been recently added
    - New resources
    - Roles or permission changes
    - Requests made with the affected key. See [Check when a key was last used](#check-when-a-key-was-last-used).
    - Leaked key alerts in [Safety Center][26]

If any unusual activity is identified, or you need additional help securing your account, contact [Datadog support][19].

## Automatic revocation of leaked application keys

If Datadog detects a publicly exposed application key that hasn't been used in the past 30 days, Datadog revokes the key automatically. Datadog doesn't send a separate email notification when it revokes the key.

Each automatic revocation is recorded in [Audit Trail][22] as an application key `deleted` event with a System actor and the reason `leaked_and_unused`. To see this event, you need access to Audit Trail.

If a key was revoked in error, contact [Datadog support][19].

## Troubleshooting

Need help? Contact [Datadog support][19].

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: https://app.datadoghq.com/organization-settings/application-keys
[3]: /account_management/rbac/permissions
[4]: /api/latest/key-management/
[5]: /api/latest/app-builder/
[6]: /api/latest/action-connection/
[7]: /api/latest/workflow-automation/
[8]: /logs/log_collection/javascript/
[9]: /logs/log_collection/android/
[10]: /logs/log_collection/ios/
[11]: /logs/log_collection/reactnative/
[12]: /logs/log_collection/flutter/
[13]: /logs/log_collection/roku/
[14]: /real_user_monitoring/
[15]: https://app.datadoghq.com/organization-settings/client-tokens
[16]: /api/latest/authentication/#validate-api-key
[17]: /api/latest/key-management/#create-an-application-key-for-current-user
[18]: /api/latest/service-accounts/
[19]: /help/
[20]: /account_management/org_settings/service_accounts/
[21]: /api/latest/action-connection/#register-a-new-app-key
[22]: /account_management/audit_trail/#setup
[23]: /account_management/rbac/permissions/#compliance
[24]: https://aws.amazon.com/about-aws/whats-new/2026/05/secrets-manager-managed-external-secrets-datadog-snowflake/
[25]: /account_management/audit_trail/#api-key-auditing
[26]: /account_management/safety_center/#security-alerts
