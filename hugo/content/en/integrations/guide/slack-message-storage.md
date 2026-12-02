---
title: Slack Message Storage
description: "Learn what Slack messages and reactions Datadog stores, why workspace notices appear, and how administrators configure retention and deletion."
further_reading:
- link: "/integrations/slack/?tab=datadogforslack"
  tag: "Documentation"
  text: "Slack Integration"
- link: "/account_management/rbac/granular_access/"
  tag: "Documentation"
  text: "Granular Access Control"
- link: "/data_security/"
  tag: "Documentation"
  text: "Data Security"
---

{{% site-region region="gov,gov2" %}}
<div class="alert alert-warning">
Slack message storage is not supported in the {{< region-param key="dd_site_name" >}} site.
</div>
{{% /site-region %}}

## Overview

Slack message storage captures messages and emoji reactions from channels where the Datadog Slack app is present.

If you are a Slack workspace member who received a notification stating that the Datadog app is storing messages from your workspace, read the sections below to see what Datadog stores, how it is protected, and what options you have. If you are a Datadog administrator setting up or managing this feature, see [Configure Slack message storage](#configure-slack-message-storage) and [Retention and data deletion](#retention-and-data-deletion).

## Why you received a notification

Your organization's administrator enabled Slack message storage for a Datadog organization connected to your Slack workspace.

To keep workspace members informed, Datadog sends notices in Slack when storage is active:

- **When the Datadog app joins a channel:** Datadog posts a message in the channel.
- **When you join a channel that includes the Datadog app:** Datadog sends you an ephemeral message visible only to you.
- **In the Slack App Home:** The Datadog app displays a notice banner under any connected Datadog organization with message storage enabled.
- **When an administrator enables storage:** The administrator can optionally notify existing workspace members through a single announcement channel or direct messages.

No action is required on your part. The notice is informational so you know messages sent in channels containing the Datadog app may be stored.

## What Datadog stores

When Slack message storage is enabled for a connected Datadog organization, Datadog captures activity forward-only from that point on.

### Stored data

- **Channels and conversations:** All messages and emoji reactions (not only `@Datadog` mentions) posted in public channels, private channels, and 1:1 direct messages with the Datadog app where the Datadog app is a member, including messages sent by bots.
- **Message details:** Message text, structured message blocks and legacy attachments, timestamps, thread relationships, and whether a message was edited.
- **Associated metadata:** Sender Slack user ID, display name, and bot status; channel ID, name, and type (public, private, or direct message); and workspace ID.
- **Edits and manual deletions:** When a user edits a message in Slack, Datadog updates the stored message text. When a user manually deletes a message in Slack, Datadog deletes the stored message and its associated reactions.

### Excluded data

Datadog does **not** store:

- Messages sent before message storage is enabled or before the Datadog app joins a channel (no historical backfill).
- Messages or reactions from **private incident channels** created by Datadog Incident Management. (Public incident channels are stored.)
- Messages or reactions from **Slack Connect** (externally shared) channels. (Internal channels shared across workspaces within the same Slack Enterprise Grid organization are stored.)
- Person-to-person direct messages and group direct messages.
- Uploaded files and images.

## How stored messages are used

Stored messages and reactions provide context across various Datadog products, such as displaying conversation context in Datadog or supporting operational workflows.

Datadog AI features use stored Slack messages if, and only if, your Datadog organization has AI features enabled. Datadog does not use stored Slack messages to train generalized AI models or to benefit other Datadog customers.

## Security, redaction, and access controls

- **Sensitive data redaction:** Before saving incoming messages, Datadog scans message text with regex-based [Sensitive Data Scanner][4] rules and replaces matched secrets, financial identifiers, and sensitive personal data with `[REDACTED]`. To keep conversations readable and attributable, Datadog does **not** redact human names, email addresses, URLs, IP addresses, or MAC addresses.
- **Organization isolation:** Stored data is accessible only to Datadog organizations connected to your Slack workspace that have enabled Slack message storage.
- **Private channel permissions:** When Datadog surfaces private channel messages to a user in Datadog, Datadog verifies that the user is a member of that private channel in Slack.

## Options for individual Slack users

- **Stop storage for a channel:** Remove the Datadog app from the channel in Slack. Messages sent after the app is removed are not stored.
- **Check workspace status:** Any Datadog user with `Integrations Read` permission can view whether message storage is enabled and see the configured retention period in the [Slack integration tile][1].
- **Request deletion of your stored messages:** Contact your Slack workspace or Datadog administrator to request deletion of all your stored Slack messages and reactions in Datadog.

## Configure Slack message storage

<div class="alert alert-info">
When you enable Slack message storage, you explicitly authorize Datadog to collect, process, and store Slack API data, including messages, reactions, and associated metadata, from Slack channels, private channels, and direct messages with the Datadog app where the Datadog app is present and the required OAuth scopes are granted. This data is used across various Datadog products, and is used by Datadog AI features if, and only if, your organization has AI features enabled. Stored data is retained for the period you select during setup and is accessible only to Datadog organizations connected to your Slack workspace that have enabled this feature. This authorization is made on behalf of your organization and covers all users in the connected Slack workspace whose messages appear in channels where the Datadog app is present. Datadog recommends that administrators notify workspace users that this feature is enabled. For retention configuration, deletion rights, and additional details, see <a href="#retention-and-data-deletion">Retention and data deletion</a>.
</div>

### Prerequisites

- **Datadog permissions:** The `Integrations Manage` permission. If [Granular Access Control][2] restricts the Slack workspace, you also need **Editor** access to that workspace.
- **Slack OAuth scopes:** The `channels:history`, `groups:history`, and `reactions:read` optional bot token scopes (in addition to default Slack integration scopes). If your workspace has not granted these scopes yet, Datadog prompts you to reauthorize the Slack integration during setup.
- **Workspace-wide scope:** Message storage is configured per Datadog organization and Slack workspace in the Slack integration tile. It applies across all eligible channels where the Datadog app is a member, not per channel or per product.

### Enable message storage

1. Go to the [Slack integration tile][1] in Datadog and select the **Channels** tab.
2. Select the Slack workspace you want to configure.
3. Under **Store Slack messages in Datadog**, turn on **Store messages and reactions**. If prompted for additional Slack permissions, click **Reauthorize the Slack integration** and approve the requested scopes in Slack.
4. Under **Retain Slack messages for**, choose a retention period (default is **30 days**; see [Retention periods](#retention-periods) below).
5. Review the authorization notice, select how to notify existing workspace members, and confirm to enable storage:
   - **Send a private message to every member in channels where the Datadog app is present:** Sends a direct message notice to every workspace member who shares an eligible channel with the Datadog app.
   - **Post a message in a single channel:** Posts the storage notice to one unarchived channel that the Datadog app is already a member of. Datadog does not join the channel automatically. **Note:** Users who are not in the channel you select do not receive this initial notification.
   - **Don't send a notification:** Enables storage without sending an initial workspace announcement. Ongoing channel-join, member-join, and App Home notices still apply.

## Retention and data deletion

### Retention periods

Administrators can configure retention per Datadog organization and Slack workspace on the [Slack integration tile][1]:

- **30 days** (default)
- **90 days**
- **1 year**
- **Indefinite** (retained until storage is disabled, the workspace is removed, or the Datadog organization is deleted)

Keep the following retention behaviors in mind:

- **Independent of Slack retention policies:** Slack does not send API events when messages expire under Slack-side retention rules. Datadog cannot automatically mirror your Slack workspace's retention settings and retains stored messages according to the period selected in Datadog.
- **Expiration timing:** After a message passes its configured retention period, it is queued for deletion and removed automatically, typically within 24 hours.
- **Changing the retention period:** Updating the retention period applies to newly stored messages and reactions going forward. Messages stored before the change keep the retention period that was active when they were ingested.
- **Other Datadog products:** This retention setting applies only to Slack message storage. Separate Datadog products (such as Incident Management timeline syncing) follow their own retention policies.
- **Multiple Datadog organizations connected to one workspace:** Each connected Datadog organization that enables message storage manages its own retention period independently.

### Disable message storage

1. Go to the [Slack integration tile][1] and select the **Channels** tab.
2. Select the Slack workspace.
3. Turn off **Store messages and reactions** and confirm.

Disabling message storage stops new message ingestion for your Datadog organization and permanently removes your organization's access to previously stored messages and reactions. If no other connected Datadog organization has access to those messages, Datadog permanently deletes them.

### Delete Slack user data

Administrators can permanently delete all stored messages and reactions authored by a specific Slack user:

1. Go to the [Slack integration tile][1] and select the **Channels** tab.
2. Select the Slack workspace.
3. Open the workspace overflow menu and select **Delete Slack user data**.
4. Select the Slack user and confirm the deletion.

This action is permanent, is recorded in [Datadog Audit Trail][5], and deletes every stored message and reaction authored by that user in the workspace across **all Datadog organizations in the current Datadog site** connected to that workspace. Messages, replies, or reactions authored by other users are not affected.

<div class="alert alert-warning">
Deleting Slack user data removes data only in the Datadog site (for example, US1 or EU1) where you submit the request. If the Slack workspace is also connected to Datadog organizations in other Datadog sites, submit this request in each of those sites.
</div>

### Workspace removal, app uninstall, and organization deletion

- **Organization deletion:** When a Datadog organization is deleted, Datadog disables its Slack message storage consent and deletes its visibility and unshared stored messages.
- **Workspace removal or app uninstall:** Removing a connected Slack workspace from Datadog or uninstalling the Datadog Slack app stops new message ingestion from that workspace.
- **Other deletion requests:** For deletion requests outside self-service controls (for example, deleting stored messages for a specific channel), contact [Datadog Support][3].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/integrations/slack
[2]: /account_management/rbac/granular_access/
[3]: /help/
[4]: /security/sensitive_data_scanner/
[5]: /account_management/audit_trail/
