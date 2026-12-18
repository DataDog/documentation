---
title: Kafka Console
description: Monitor Kafka cluster health, connect services to topics, and inspect schemas and messages with Kafka Console.
aliases:
  - /data_streams/live_messages
  - /data_streams/messages
  - /data_streams/kafka/messages
further_reading:
- link: "https://www.datadoghq.com/blog/kafka-console/"
  tag: "Blog"
  text: "Troubleshoot Kafka issues across every layer of your stack with Kafka Console"
---

With Data Streams Monitoring's Kafka Console, a Datadog Agent check connects to your Kafka cluster and starts collecting health and performance metrics. Kafka Console allows you to:

- **Monitor Kafka health**: See cluster, broker, topic, and partition health with throughput, lag, and replication metrics
- **Pinpoint root cause**: Correlate configuration and schema changes with lag, throughput, and errors, and trace issues to the exact topic, schema version, or configuration change
- **Connect services to topics**: See which producers and consumers interact with each topic, with linked owners, repos, on-call rotations, traces, and error logs
- **Inspect topic schemas and messages**: View schemas, compare versions, and access messages to debug poison payloads or explore the topic
- **Manage topics**: Create and delete topics directly from Kafka Console
- **Alert and automate responses**: Use [recommended monitor templates][4] and trigger Workflow Automation or webhooks when a Kafka condition fires

To get started, see [Kafka Console Setup][2].

## Workflows

### Monitor cluster health and performance

The {{< ui >}}Clusters{{< /ui >}}, {{< ui >}}Topics{{< /ui >}}, and {{< ui >}}Brokers{{< /ui >}} tabs display health status across your entire Kafka infrastructure. For each topic, you can see partition count, under-replicated and offline partitions, message throughput, and consumer lag.

{{< img src="data_streams/kafka_clusters_overview-2.png" alt="The Kafka Console clusters view showing cluster list with broker counts, topic names, replication status, and messages-in rate" >}}

Click into any topic to see a detailed summary, including incoming message rate, maximum lag across all partitions, and whether current lag is approaching the retention limit.

{{< img src="data_streams/kafka_topic_summary-2.png" alt="Topic detail summary page showing incoming message rate of 0.8 msg/sec, current lag of 1.15 seconds, and lag-vs-retention status" >}}

From any metric, you can create Datadog monitors, SLOs, and dashboards.

### Correlate configuration and schema changes with health metrics

Change events are overlaid directly on throughput and lag graphs, so you can see whether a configuration or schema change coincided with a degradation.

{{< img src="data_streams/kafka_topics_lag_change-2.png" alt="Topics view with a topic_config change annotation at 17:02:42 overlaid on the lag-by-topic graph, showing a spike correlated with the change event" >}}

To identify exactly what changed, click on detected changes on the overlay and select {{< ui >}}View config change{{< /ui >}}. 

{{< img src="data_streams/lag-by-topic-overlay.png" alt="Topic configuration diff view comparing version 625 and 626, with max.message.bytes changed from 1000012 to 1024 highlighted" >}}

### Connect producer and consumer services to topics

The {{< ui >}}Producers{{< /ui >}} and {{< ui >}}Consumers{{< /ui >}} sections of each topic show which services are reading from and writing to that topic. Hovering over a service shows ownership information from the Service Catalog: team, code repository, on-call engineer, and Slack channel.

{{< img src="data_streams/kafka_topic_service_ownership.png" alt="Topic producers and consumers view with a service panel open showing ownership team (Frameworks), code repo, on-call engineer, Slack channel, and health status" >}}

Use this information to contact the right team when a consumer is lagging or a producer is misbehaving.

### Inspect topic schemas and messages

The {{< ui >}}Schema{{< /ui >}} section shows the current schema for a topic's key or value, with version history. Use the version selector to compare schemas across versions.

The {{< ui >}}Messages{{< /ui >}} section lets you retrieve messages on demand by partition and offset to inspect payloads directly. This is useful for debugging poison payloads or verifying message structure after a schema change. Retrieving messages is disabled by default, and retrieved messages are not logged or persisted. Datadog stores them briefly in an in-memory cache that expires after 2 minutes. For details on prerequisites, [granular access controls][5], and [message retention][6], see [Enable Kafka actions][3].

{{< img src="data_streams/kafka_schema_messages.png" alt="Topic schema and messages view showing a Protobuf schema definition and a table of recent messages with date, partition, offset, and message value" >}}

### Create and delete topics

Create a topic on a cluster, or delete a topic you no longer need. You can do both from the same place you monitor a topic's health, lag, and owners, without switching to a separate Kafka admin tool. For the required setup and permissions, see [Enable Kafka actions][3].

[2]: /data_streams/kafka/setup/
[3]: /data_streams/kafka/setup/#enable-kafka-actions
[4]: /data_streams/kafka/monitors_and_automation/
[5]: /data_streams/kafka/setup/#granular-access-controls
[6]: /data_streams/kafka/setup/#message-retention

## Further reading

{{< partial name="whats-next/whats-next.html" >}}
