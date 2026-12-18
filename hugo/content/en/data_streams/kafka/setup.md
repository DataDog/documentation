---
title: Kafka Console Setup
description: Set up Kafka Console, including prerequisites, Agent configuration, Kafka actions, granular access controls, and message retention.
aliases:
- /data_streams/kafka/data_collection
further_reading:
- link: "https://www.datadoghq.com/blog/kafka-console/"
  tag: "Blog"
  text: "Troubleshoot Kafka issues across every layer of your stack with Kafka Console"
---

This page covers the prerequisites and setup steps for Kafka Console.

## Prerequisites

### Datadog Agent version

Datadog Agent version 7.78 or later is required.

### ACL permissions

If your Kafka cluster uses ACLs, the Datadog Agent user requires the following minimum permissions:

| Resource Name | Resource Type | Operation        |
|---------------|---------------|------------------|
| `kafka-cluster` | `CLUSTER`   | `Describe`       |
| `kafka-cluster` | `CLUSTER`   | `DescribeConfigs` |
| `*`           | `TOPIC`       | `Describe`       |
| `*`           | `TOPIC`       | `DescribeConfigs` |
| `*`           | `GROUP`       | `Describe`       |

## Setup

Enable Kafka Console by setting `enable_kafka_console: true` in the [Kafka Consumer][12] integration. On Agent versions 7.84 and earlier, the flag is named `enable_cluster_monitoring`.

For additional environment-specific guidance on configuring the integration, go to the [Kafka Console setup page][1] and click {{< ui >}}Get Started{{< / ui >}}. Then choose your environment and follow the instructions.

{{< img src="data_streams/kafka_setup-2.png" alt="The Kafka Console setup dialog showing environment selection, security protocol, schema registry options, and Kubernetes configuration instructions" >}}

You can copy the setup instructions directly to an AI agent with {{< ui >}}Copy for AI{{< /ui >}}.

## Enable Kafka actions

Kafka actions let you read messages, create topics, and delete topics from Kafka Console. This section applies only if you want to use these actions. Skip it if you only need monitoring.

### Remote configuration

[Remote configuration][3] must be enabled at three levels:

1. At the [organization level][5].
2. At the [Agent level][10].
3. At the [API key level][11].

### Additional ACL permissions

The Datadog Agent runs each action on your Kafka cluster. In addition to the ACL permissions listed in [Prerequisites](#acl-permissions), grant the Agent user the ACLs for each action you plan to use:

| Action         | Resource Name | Resource Type | Operation |
|----------------|---------------|---------------|-----------|
| Read messages  | `*`           | `TOPIC`       | `Read`    |
| Create a topic | `*`           | `TOPIC`       | `Create`  |
| Delete a topic | `*`           | `TOPIC`       | `Delete`  |

The `*` resource name applies the operation to all topics. To restrict an action to specific topics, replace `*` with those topic names.

### User permissions

Each action requires a user permission:

| Action         | Permission                                   |
|----------------|----------------------------------------------|
| Read messages  | `Data Streams Monitoring Capture Messages`   |
| Create a topic | `Data Streams Monitoring Kafka Create Topic` |
| Delete a topic | `Data Streams Monitoring Kafka Delete Topic` |

Datadog records each Kafka action in [Audit Trail][13] under the Data Streams Monitoring category. Each entry includes the user, topic, and cluster, without message payloads.

To restrict which clusters, topics, and consumer groups specific teams, roles, or users can act on, configure [granular access controls](#granular-access-controls).

<div class="alert alert-warning">Deleting a topic permanently removes the topic and all of its messages. Grant the <code>Data Streams Monitoring Kafka Delete Topic</code> permission only to users who manage your Kafka topics.</div>

You can verify your current permissions on your [{{< ui >}}Profile{{< /ui >}} page][7]. To enable permissions, edit an existing role or create a role on the [{{< ui >}}Roles{{< /ui >}} page][8]. If you do not have permission to modify roles, contact your organization's administrator.

{{% collapse-content title="Create a role and assign it to users" level="h4" expanded=false %}}

#### 1. Create a role

1. Navigate to the [{{< ui >}}Roles{{< /ui >}} page][8] in Datadog.
2. Click {{< ui >}}\+ New Role{{< /ui >}} in the top-right corner.
   <div class="alert alert-info">
   If you see "Read Only" instead of the "+ New Role button", you don't have permission to create roles. Contact your Datadog administrator for assistance.
   </div>
3. Enter a descriptive name for your role (for example, "Kafka Actions Access").
4. In the {{< ui >}}Search Permissions{{< /ui >}} field, enter the name of a permission from the [User permissions](#user-permissions) table (for example, `Data Streams Monitoring Capture Messages`).
5. Select the permission from the search results to enable it for this role. Repeat for each permission you want to grant the role.
6. Click {{< ui >}}Save{{< /ui >}}.
7. Confirm your role was created successfully by searching for it in the roles list.

#### 2. Assign the role to users

1. Go to the [{{< ui >}}Users{{< /ui >}} page][9] in Datadog.
2. Find and click on the user you want to assign the role to.
3. In the user details panel, click {{< ui >}}Edit{{< /ui >}} next to their name.
   <div class="alert alert-info">
   If you don't see an {{< ui >}}Edit{{< /ui >}} button, you need administrator privileges to modify user roles. Contact your Datadog administrator.
   </div>
4. In the modal that opens, locate the {{< ui >}}Roles{{< /ui >}} section.
5. Add your newly created role to the user.
6. Click {{< ui >}}Save{{< /ui >}}.
7. Look for a {{< ui >}}User updated{{< /ui >}} confirmation message to verify the change was successful.

{{% /collapse-content %}}

### Granular access controls

In addition to [user permissions](#user-permissions), you can configure granular access controls on the [Kafka Console {{< ui >}}Settings{{< /ui >}} page][14] (accessible from the {{< ui >}}Settings{{< /ui >}} button in the top-right corner of Kafka Console) to restrict which clusters, topics, and consumer groups specific teams, roles, or users can perform actions on.

- **Required permissions**: To perform an action, a user must have both the Datadog role permission for that action and a matching access control that grants them that action on the target entities. Creating, editing, or deleting access controls requires the `Data Streams Monitoring Kafka Scope Write` (`data_streams_kafka_scope_write`) permission.
- **Default control**: Every organization starts with a default {{< ui >}}All Kafka resources{{< /ui >}} control (`*`) that allows all actions for any user with the corresponding role permission. To restrict access, create scoped controls and then edit or delete {{< ui >}}All Kafka resources{{< /ui >}}.
- **Evaluation**: Access controls are additive (an action is allowed if at least one matching control grants it) and apply only to Kafka actions, not to viewing cluster or topic metrics.
- **Audit Trail**: Datadog records access control changes and denied Kafka actions in [Audit Trail][13] under the Data Streams Monitoring category.

<div class="alert alert-warning">Deleting <strong>All Kafka resources</strong> is permanent. If no access controls exist, no one can perform Kafka actions until you create a new control.</div>

### Message retention

Retrieving messages from Kafka topics is disabled by default and requires the [Remote configuration](#remote-configuration), [ACL](#additional-acl-permissions), and [permission](#user-permissions) setup above.

When an authorized user requests messages in Kafka Console:

- Messages are fetched on demand from your Kafka cluster by the Datadog Agent.
- Retrieved message payloads are not logged or persisted to disk or long-term storage. Datadog stores them briefly in an in-memory cache on Datadog servers to display them in the UI, and the cache expires automatically after **2 minutes**.
- [Audit Trail][13] records who read messages and from which topic and cluster, without recording message payloads.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/data-streams/kafka/setup
[3]: /remote_configuration/
[5]: https://app.datadoghq.com/organization-settings/remote-config
[7]: https://app.datadoghq.com/personal-settings/profile
[8]: https://app.datadoghq.com/organization-settings/roles
[9]: https://app.datadoghq.com/organization-settings/users
[10]: /remote_configuration/#enable-remote-configuration
[11]: /account_management/api-app-keys/
[12]: /integrations/kafka-consumer/?tab=containerized
[13]: /account_management/audit_trail/
[14]: https://app.datadoghq.com/data-streams/kafka/settings
