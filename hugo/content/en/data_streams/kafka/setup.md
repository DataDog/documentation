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

Kafka Console uses two layers of access control for Kafka actions:

1. **Role permissions**: Control which Kafka actions a user can perform across your organization.
2. **Granular access controls**: Limit which clusters, topics, and consumer groups specific teams, roles, users, or the organization can perform each action on.

To perform a Kafka action, a user must have both the corresponding Datadog role permission and a matching access control that grants them that action on every Kafka entity the action touches.

**Note**: Granular access controls apply only to Kafka actions. They do not hide clusters, brokers, topics, consumer groups, or metrics in Kafka Console.

#### Permissions to manage access controls

- Any user who can open Kafka Console can view access controls on the [{{< ui >}}Settings{{< /ui >}} page][14] in read-only mode.
- Creating, editing, or deleting access controls requires the `Data Streams Monitoring Kafka Scope Write` (`data_streams_kafka_scope_write`) permission.
- Holding `Data Streams Monitoring Kafka Scope Write` grants permission to manage access controls only. It does not grant permission to perform Kafka actions.

#### How access controls work

- **Default control**: Every organization starts with a default control named {{< ui >}}All Kafka resources{{< /ui >}} with the entity query `*`. Until you assign specific principals to it or delete it, this control grants all actions to everyone in the organization who holds the corresponding role permissions.
- **Additive evaluation**: Access is granted if at least one matching access control grants the user the requested action (directly, through a team or role, or through organization-wide access).
- **Multi-entity actions**: If an action affects multiple entities (for example, resetting consumer group offsets across multiple topics), every entity must be covered by at least one matching control that grants the user that action.
- **Control limits**: An organization can have up to 500 access controls. The name `All Kafka resources` is reserved for the default control.

<div class="alert alert-warning">Deleting <strong>All Kafka resources</strong> is permanent. If you delete every access control so none remain, no one can perform Kafka actions, even with the relevant Datadog role permissions, until you create a new access control.</div>

#### Set up a granular access control

To restrict Kafka actions to specific resources and principals, create your scoped controls before editing or deleting the default {{< ui >}}All Kafka resources{{< /ui >}} control:

1. In Kafka Console, click {{< ui >}}Settings{{< /ui >}} in the top-right corner to open the [{{< ui >}}Settings{{< /ui >}} page][14].
2. Click {{< ui >}}Add Control{{< /ui >}}.
3. Enter a unique {{< ui >}}Control name{{< /ui >}} (up to 255 characters), such as `Payments message readers`.
4. Enter an {{< ui >}}Entity query{{< /ui >}} (up to 4,096 characters) to select the Kafka entities this control covers. See [Entity query syntax](#entity-query-syntax) for supported fields and examples.
   - Click the covered-entities count in the bottom-left corner of the modal (for example, {{< ui >}}12 topics covered{{< /ui >}}) to preview which topics and consumer groups match your query.
5. Under {{< ui >}}Who has access?{{< /ui >}}, select the teams, roles, or users to grant access to, or configure organization-wide access in the organization row at the bottom.
   - New controls add you by default with {{< ui >}}Read Messages{{< /ui >}} selected, and set organization-wide access to {{< ui >}}No Access{{< /ui >}}.
6. For each team, role, user, or the organization, open the actions dropdown and select {{< ui >}}All Actions{{< /ui >}} or any combination of individual actions:

   | Access control action | Description | Required Datadog role permission |
   |-----------------------|-------------|----------------------------------|
   | {{< ui >}}All Actions{{< /ui >}} | Perform all current and future Kafka actions | Role permission for each action performed |
   | {{< ui >}}Read Messages{{< /ui >}} | Inspect message payloads | `Data Streams Monitoring Capture Messages` |
   | {{< ui >}}Produce Messages{{< /ui >}} | Send messages to a topic | `Data Streams Monitoring Kafka Produce Message` |
   | {{< ui >}}Create Topic{{< /ui >}} | Create topics matching the control query | `Data Streams Monitoring Kafka Create Topic` |
   | {{< ui >}}Configure Topic{{< /ui >}} | Change retention and other topic settings | `Data Streams Monitoring Kafka Configure Topic` |
   | {{< ui >}}Configure Consumer Group{{< /ui >}} | Reset or change offsets for matching consumer groups | `Data Streams Monitoring Kafka Configure Consumer Group` |
   | {{< ui >}}Delete Topic{{< /ui >}} | Permanently remove topics and their data | `Data Streams Monitoring Kafka Delete Topic` |

   To remove a team, role, or user from the control, open its actions dropdown and click {{< ui >}}Remove Access{{< /ui >}}.
7. Click {{< ui >}}Create control{{< /ui >}}.
8. After you verify that every team, role, or user that needs access is covered by your new controls, either edit {{< ui >}}All Kafka resources{{< /ui >}} to grant access only to selected principals (such as a platform admin team) or delete {{< ui >}}All Kafka resources{{< /ui >}}.

To edit or delete an existing control, open its action menu on the [{{< ui >}}Settings{{< /ui >}} page][14] and select {{< ui >}}Edit control{{< /ui >}} or {{< ui >}}Delete control{{< /ui >}}.

Datadog records access control creations, modifications, deletions, and Kafka actions denied by access controls in [Audit Trail][13] under the Data Streams Monitoring category.

#### Entity query syntax

Entity queries use events query syntax with the following fields and rules:

- **Supported fields**:
  - `kafka_cluster_id`: Supports exact values or `*` (partial wildcards such as `kafka_cluster_id:prod-*` are not supported).
  - `topic`: Supports exact values and wildcards (`*` and `?`).
  - `consumer_group`: Supports exact values and wildcards (`*` and `?`).
- **Supported operators**: Exact matches, wildcards (`*` or `?`), `AND`, `OR`, negation (`-` or `NOT`), parentheses for grouping, and `*` to match all entities.
- **Name matching**: Topic and consumer group filters match case-insensitively and match both the raw Kafka name and the normalized tag form displayed in Kafka Console.
- **Unsupported syntax**: Bare text terms other than `*`, match-none queries (`-*` or `NOT *`), ranges, comparisons, CIDR filters, `_exists_`/`_missing_`, and fields other than `kafka_cluster_id`, `topic`, and `consumer_group`.

Example entity queries:

| Use case | Entity query |
|----------|--------------|
| Topics with a prefix | `topic:acme-payments-*` |
| All topics in one cluster | `kafka_cluster_id:<CLUSTER_ID> AND topic:*` |
| All topics except sensitive topics | `topic:* AND -topic:*pci*` |
| Combine topic patterns in a cluster | `(topic:auth-* OR topic:dlq-*) AND kafka_cluster_id:<CLUSTER_ID>` |
| Consumer groups in a cluster | `kafka_cluster_id:<CLUSTER_ID> AND consumer_group:*` |
| Every Kafka entity | `*` |

### Message retention

Retrieving messages from Kafka topics is disabled by default. Kafka Console cannot read messages unless all of the following are configured:

- Kafka ACLs grant the Datadog Agent user `Read` permission on the target topics.
- [Remote configuration](#remote-configuration) is enabled on the organization, the Datadog Agent running the Kafka Consumer integration, and its API key.
- The user retrieving messages has the `Data Streams Monitoring Capture Messages` permission.
- A matching [granular access control](#granular-access-controls) grants the user the {{< ui >}}Read Messages{{< /ui >}} action on the topic.

When an authorized user requests messages in Kafka Console:

- Messages are fetched on demand from your Kafka cluster by the Datadog Agent.
- Retrieved message payloads are **not logged or persisted** to disk or long-term storage by Datadog.
- Datadog stores retrieved messages temporarily in an **in-memory cache** on Datadog servers so they can be returned and displayed in Kafka Console.
- Cached messages expire automatically after **2 minutes**.
- [Audit Trail][13] logs who read messages and from which topic and cluster, without recording message payloads.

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
