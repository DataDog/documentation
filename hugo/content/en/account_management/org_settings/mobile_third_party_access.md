---
title: OAuth Clients
aliases:
- /account_management/org_settings/oauth_apps/
description: Manage and monitor OAuth applications in your organization, including permissions, Application Scope Management, user access, and application status controls.
further_reading:
- link: "/account_management/org_settings/"
  tag: "Documentation"
  text: "Learn more about organization settings"
- link: "/account_management/rbac/permissions/"
  tag: "Documentation"
  text: "Datadog Role Permissions"
- link: "/account_management/rbac/mcp_access/"
  tag: "Documentation"
  text: "Access Control for MCP"
---
## Overview

Use the {{< ui >}}OAuth Clients{{< /ui >}} page under [Organization Settings][1] to manage and gain visibility into your organization's OAuth applications, such as the scopes and permissions granted to an application and the users that have authorized access for it.

If your organization uses [Custom OAuth Clients][5], this page has two tabs. The {{< ui >}}Mobile and Third-Party Access{{< /ui >}} tab lists the applications this page describes, and the {{< ui >}}Custom Clients{{< /ui >}} tab lists your organization's own clients.

{{< img src="account_management/mobile_third_party_access/org-management-page.png" alt="OAuth Clients management page in Datadog" style="width:100%;">}}

## Setup
### Permissions

By default, users with the [Datadog Admin role][2] can access the OAuth Clients page. If your organization has [custom roles][3] defined, add your user to any custom role with the `org_authorized_apps_read` and `org_authorized_apps_write` permissions.

Only users with the Datadog Admin role or the `org_authorized_apps_read` and `org_authorized_apps_write` permissions can manage OAuth applications on this page, such as disabling applications or revoking OAuth access for a user.

### Enable

Enabled OAuth applications allow users with necessary permissions to authorize access on their behalf. OAuth applications include the Datadog Mobile App.

### Disable

Disabling OAuth access for an application revokes access to this application for all users in your organization. While the application remains installed, users are no longer able to use the application and are prompted with an error if they attempt to authorize it.

To disable an application from the OAuth Clients page:
1. Hover over your application in the apps table to reveal the {{< ui >}}Disable{{< /ui >}} button on the right side of the row.
{{< img src="account_management/mobile_third_party_access/disable-app-table.png" alt="Apps table showing the Disable button on hover" style="width:100%;">}}

2. Click on your application to open the detailed view of the application and click the {{< ui >}}Disable Application{{< /ui >}} button.
{{< img src="account_management/mobile_third_party_access/app-detail-scopes.png" alt="Application detail view showing scopes and Disable Application button" style="width:100%;">}}

**Note**: When re-enabled, users that previously authorized the application are required to re-authorize the application to regain access.

### Revoke access

Revoking a user's OAuth access to an application removes all access to that application. If the user has the required permissions to authorize the application, they can regain access by re-authorizing it.

{{< img src="account_management/mobile_third_party_access/revoke-user.png" alt="Application detail view showing the Users tab with the option to revoke a user's access" style="width:100%;">}}

### Application Scope Management

Enable Application Scope Management to modify the allowed scopes for an application.

Adding or removing a scope affects access to the application for all users in your organization. Disabling a scope revokes existing authorizations that include that scope. Affected users must re-authorize the application to regain access with the remaining allowed scopes. Enabling a scope does not add it to existing authorizations. Users must re-authorize the application to grant the newly allowed scope.

Use {{< ui >}}Automatically allow new scopes{{< /ui >}} to choose how Datadog handles scopes that the application starts requesting after you save the configuration:

- When selected, Datadog allows newly requested scopes automatically. Scopes that you explicitly disable remain blocked.
- When cleared, Datadog blocks newly requested scopes until an administrator allows them.

For the Datadog Mobile App, required scopes are always allowed and cannot be disabled.

Each AI client that connects to the Datadog MCP Server through OAuth, such as Claude Code, appears as its own application. Removing a scope from an AI client blocks that action through the client, even if the user has permission to perform it elsewhere in Datadog. See [Access Control for MCP][4].

1. On the {{< ui >}}OAuth Clients{{< /ui >}} page, click an application to open its detail view.

2. Select the {{< ui >}}Scopes{{< /ui >}} tab and use the {{< ui >}}Allowed{{< /ui >}} checkbox for each scope to control whether to grant the application that scope.

3. Select or clear {{< ui >}}Automatically allow new scopes{{< /ui >}} to choose whether Datadog automatically allows new scopes that the application requests after you save.

4. Click {{< ui >}}Enable{{< /ui >}} or {{< ui >}}Save{{< /ui >}} to save the scope configuration.

{{< img src="account_management/mobile_third_party_access/scope-restrictions-enable-2.png" alt="Application Scope Management view showing Automatically allow new scopes and allowed scope controls" style="width:100%;">}}

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/
[2]: /account_management/rbac/permissions/#general-permissions
[3]: /account_management/rbac/?tab=datadogapplication#custom-role
[4]: /account_management/rbac/mcp_access/#restrict-actions-for-a-specific-ai-client
[5]: /account_management/custom_oauth_clients/
