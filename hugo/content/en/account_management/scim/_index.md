---
title: User Provisioning with SCIM
description: Automate user provisioning and deprovisioning in Datadog using SCIM integration with Microsoft Entra ID and Okta identity providers.
further_reading:
    - link: '/account_management/scim/azure/'
      tag: 'Documentation'
      text: 'Configure SCIM with Azure Active Directory'
    - link: 'account_management/scim/okta'
      tag: 'Documentation'
      text: 'Configure SCIM with Okta'
algolia:
  tags: ["scim", "identity provider", "IdP"]
---

<div class="alert alert-info">
SCIM is available with the Infrastructure Pro, Infrastructure Enterprise, and Startup plans.
</div>

## Overview

The System for Cross-domain Identity Management, or [SCIM][9], is an open standard that allows for the automation of user provisioning. Using SCIM, you can automatically provision and deprovision users in your Datadog organization in-sync with your organization's identity provider (IdP).

### Supported capabilities

- Create users in Datadog
- Remove users in Datadog when they no longer require access
- Single sign-on to Datadog (recommended)
- Managed Teams: Create Datadog Teams from identity provider groups and keep membership of the Datadog Teams synchronized with group membership in the identity provider.
- Role provisioning: Provision a user's Datadog role (built-in or custom) from an identity provider attribute, and keep it synchronized. When the attribute changes in your identity provider, the user's Datadog role updates in real time.

Datadog implements the SCIM server protocol. Datadog supports using SCIM with the Microsoft Entra ID and Okta identity providers. Other identity providers may work, but are not explicitly supported.

To configure SCIM for supported identity providers, see the documentation for your IdP:
- [Microsoft Entra ID][2]
- [Okta][3]

### Prerequisites

SCIM in Datadog is an advanced feature available with the Infrastructure Pro, Infrastructure Enterprise, and Startup plans.

This documentation assumes your organization manages user identities using an identity provider.

Datadog strongly recommends that you authenticate SCIM with a [Service Access Token][14] (SAT) on a service account to avoid any disruption in access. For further details, see [using a service account with SCIM][4].

When using SAML and SCIM together, Datadog strongly recommends disabling SAML just-in-time (JIT) provisioning to avoid discrepancies in access. Manage user provisioning through SCIM only.

### Role provisioning behavior

When a SCIM request includes one or more roles, Datadog provisions only the roles that match a role in your organization. If none of the roles match, the user falls back to your organization's default role (Standard). Unmatched roles are logged to [Audit Trail][11].

SCIM is the source of truth for role assignment and takes precedence over [SAML role mappings][12]. SCIM role provisioning events are recorded in Audit Trail and as StatsD metrics.

Roles follow the SCIM multi-valued attribute convention defined in [RFC 7643][13]. Both Okta and Microsoft Entra ID support this mapping natively, with no custom scripting required. For setup instructions, see the documentation for your identity provider.

## Using a service account with SCIM

To enable SCIM, your identity provider needs a Datadog credential to secure the connection to your Datadog account. Datadog recommends a [Service Access Token][14] (SAT). A SAT belongs to a [service account][6], so it remains valid when team members join or leave your organization.

If you use a credential tied to a user, such as a user's [application key][5], and that user leaves your organization, their Datadog account becomes deprovisioned. Their credential gets revoked, and you permanently break your SCIM integration, preventing users in your organization from accessing Datadog.

To avoid losing access to your data, create a service account dedicated to SCIM. Within that service account, create a SAT to use in the SCIM integration. Grant the SAT at minimum the `user_access_invite` and `user_access_manage` scopes. For the full list of required permissions, see the [SCIM API documentation][10]. An application key on a service account also works, but a SAT always has scopes and doesn't need an API key.

Microsoft Entra ID can also authenticate with Workload Identity Federation, which needs no stored credential. See [Configure SCIM with Microsoft Entra ID][2].

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /account_management/scim/#email-verification
[2]: /account_management/scim/azure
[3]: /account_management/scim/okta
[4]: /account_management/scim/#using-a-service-account-with-scim
[5]: /account_management/api-app-keys
[6]: /account_management/org_settings/service_accounts
[7]: https://app.datadoghq.com/organization-settings/users
[8]: /help/
[9]: https://scim.cloud/
[10]: /api/latest/scim/
[11]: /account_management/audit_trail/
[12]: /account_management/saml/mapping/#map-saml-attributes-to-datadog-roles
[13]: https://www.rfc-editor.org/rfc/rfc7643.html#section-4.1.2
[14]: /account_management/service-access-tokens/
