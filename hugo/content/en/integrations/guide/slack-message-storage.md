---
title: Slack Message Storage
description: Store Slack messages and emoji reactions in Datadog, and manage notifications, redaction, retention, and deletion.
further_reading:
- link: "/integrations/slack/"
  tag: "Documentation"
  text: "Datadog Slack integration"
- link: "https://app.datadoghq.com/integrations/slack"
  tag: "App"
  text: "Slack integration tile"
---

## Overview

Slack message storage captures messages and emoji reactions from channels where the Datadog Slack app is a member, as well as 1:1 direct messages with the Datadog app. Administrators can opt in to enable storage and configure retention per Datadog organization and Slack workspace in the [Slack integration tile][1]. The default retention is 30 days.

If you're a Slack user who received a notice about message storage, see the [Why you received a notification](#why-you-received-a-notification) section.

## What Datadog stores

Datadog stores only messages and reactions sent after you enable storage. It doesn't import earlier message history.

### Stored data

Datadog stores all messages and emoji reactions (not only `@Datadog` mentions), including bot messages, from public and private channels where the Datadog app is a member, and from 1:1 direct messages with the Datadog app.

For each message, Datadog stores:

- Message text, structured blocks, and legacy attachments
- File metadata (including file URLs)
- Timestamps, thread relationships, and edit status
- Sender metadata (Slack user ID, display name, and bot status)
- Channel metadata (channel ID, name, type, and workspace ID)

When a user edits a message in Slack, Datadog updates the stored text. When a user deletes a message or removes an emoji reaction in Slack, Datadog deletes the stored message or reaction.

### Excluded data

Datadog does not store:

- Messages sent before storage is enabled or before the Datadog app joins a channel.
- Private incident channels created by Datadog Incident Management. Public incident channels are stored.
- Slack Connect channels shared with external organizations. Channels shared across workspaces in the same Slack Enterprise Grid organization are stored.
- Person-to-person direct messages and group direct messages.
- Uploaded files and images (Datadog stores only file metadata and URLs).

Some Datadog features can also retrieve individual messages directly from Slack on demand without storing them in Datadog.

## How stored messages are used

Stored messages and reactions provide conversation context across various Datadog products and workflows. Datadog AI features use stored Slack messages only if your organization has AI features enabled. Datadog does not use stored Slack messages to improve products, to train generalized AI models, or to benefit other Datadog customers.

## Security, redaction, and access controls

Before saving incoming messages, Datadog scans message text with regex-based [Sensitive Data Scanner][2] rules and replaces matched secrets, financial identifiers, and sensitive personal data with `[REDACTED]`. To keep conversations readable, Datadog does not redact human names, email addresses, URLs, IP addresses, or MAC addresses.

Stored data is accessible only to connected Datadog organizations that have enabled Slack message storage. When surfacing private channel messages in the Datadog UI, Datadog verifies that the viewing user is a member of that private channel in Slack.

## Configure Slack message storage

<div class="alert alert-info">
<p>When you enable Slack message storage, you explicitly authorize Datadog to collect, process, and store Slack API data, including messages, reactions, and associated metadata, from Slack channels, private channels, and direct messages with the Datadog app where the Datadog app is present and the required OAuth scopes are granted.</p>
<p>This data is used across various Datadog products, and is used by Datadog AI features only if your organization has AI features enabled. Stored data is retained for the period you select during setup and is accessible only to Datadog organizations connected to your Slack workspace that have enabled this feature.</p>
<p>This authorization is made on behalf of your organization and covers all users in the connected Slack workspace whose messages appear in channels where the Datadog app is present. Datadog recommends that administrators notify workspace users that this feature is enabled. For retention configuration, deletion rights, and additional details, see the <a href="#retention-and-data-deletion">Retention and data deletion</a> section.</p>
</div>

Eligible channels are all channels where the Datadog app is a member, except those listed in the [Excluded data](#excluded-data) section. Message storage applies to all eligible channels. You can't enable it per channel or per product. Enabling it requires `Integrations Manage` permission, plus **Editor** access if [Granular Access Control][3] restricts the workspace.

1. Go to the [Slack integration tile][1] and select the **Channels** tab.
2. Select your Slack workspace.
3. Under **Store Slack messages in Datadog**, turn on **Store messages and reactions**. If prompted, click **Reauthorize the Slack integration** and approve the optional bot token scopes (`channels:history`, `groups:history`, and `reactions:read`) in Slack.
4. Under **Retain Slack messages for**, choose a retention period (**30 days** by default). For available options and behavior, see the [Retention periods](#retention-periods) section.
5. Review the authorization notice, choose how to notify existing workspace members, and confirm:

| Notification option | Behavior |
| ------------------- | -------- |
| **Send a private message to every member in channels where the Datadog app is present** | Sends a direct message to each workspace member who shares an eligible channel with the Datadog app. Direct messages send asynchronously, so users in large workspaces may see a delay. |
| **Post a message in a single channel** | Posts the notice to one unarchived channel that you select and that the Datadog app is already in. Datadog does not join the channel automatically, and users outside that channel do not receive this initial notice. |
| **Don't send a notification** | Enables storage without an initial announcement. Ongoing channel-join, member-join, and App Home notices still apply. For details, see the [Why you received a notification](#why-you-received-a-notification) section. |

## Retention and data deletion

### Retention periods

Administrators set retention per Datadog organization and Slack workspace in the [Slack integration tile][1]: **30 days** (default), **90 days**, **1 year**, or **Indefinite** (retained until storage is disabled, the workspace is removed, or the Datadog organization is deleted).

Retention is independent of Slack's workspace retention settings and is managed separately by each connected Datadog organization. After a message passes its retention period, Datadog queues it for deletion and removes it automatically, typically within 24 hours.

Updating the retention period applies to both new and previously stored messages. Datadog queues messages older than the new retention period for deletion automatically. Datadog also records changes to message storage settings and retention periods in [Datadog Audit Trail][4]. Separate Datadog features (such as Incident Management timeline syncing) follow their own retention policies.

### Disable message storage

Disabling storage stops new ingestion and permanently removes your Datadog organization's access to previously stored messages and reactions. If no other connected Datadog organization has access to those messages, Datadog deletes them permanently.

1. Go to the [Slack integration tile][1] and select the **Channels** tab.
2. Select the Slack workspace.
3. Turn off **Store messages and reactions** and confirm.

### Delete Slack user data

<div class="alert alert-warning">Deleting Slack user data removes data only in the Datadog site (for example, US1 or EU1) where you submit the request. If the Slack workspace is connected to Datadog organizations in other sites, submit the request in each site.</div>

Administrators can permanently delete all stored messages and reactions authored by a specific Slack user:

1. Go to the [Slack integration tile][1] and select the **Channels** tab.
2. Select the Slack workspace.
3. Open the workspace overflow menu and select **Delete Slack user data**.
4. Select the Slack user and confirm.

Deletion is permanent, is recorded in [Datadog Audit Trail][4], and removes every stored message and reaction authored by that user across all Datadog organizations connected to the workspace in the current Datadog site. Messages, replies, and reactions from other users are unaffected. Deleting previously stored data does not stop Datadog from storing that user's future messages and reactions in channels where the Datadog app is present.

### Workspace removal, app uninstall, and organization deletion

Removing a workspace from the Slack integration tile, uninstalling the Datadog Slack app, or deleting a Datadog organization stops new ingestion, disables that organization's Slack message storage consent, and permanently removes its access to stored messages and reactions. If no other connected Datadog organization has access to those messages, Datadog deletes them permanently. For deletion requests outside self-service controls (such as deleting stored messages for a specific channel), contact [Datadog Support][5].

## Why you received a notification

Your organization's administrator enabled Slack message storage for a Datadog organization connected to your Slack workspace. While storage is active, Datadog posts informational notices in Slack:

- In a channel when the Datadog app joins it.
- As an ephemeral message visible only to you when you join a channel with the Datadog app.
- As a banner in the Datadog App Home under any connected Datadog organization with storage enabled.
- Optionally, in an announcement channel or direct message when an administrator enables storage.

### Options for Slack users

- Remove the Datadog app from a channel in Slack to stop storing future messages from that channel.
- View whether storage is enabled and check the retention period in the [Slack integration tile][1] (requires `Integrations Read` permission).
- Contact your Datadog administrator to request deletion of your stored Slack messages and reactions in Datadog.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/integrations/slack
[2]: /security/sensitive_data_scanner/
[3]: /account_management/rbac/granular_access/
[4]: /account_management/audit_trail/
[5]: /help/
