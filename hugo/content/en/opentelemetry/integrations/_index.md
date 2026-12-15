---
title: Integrations
further_reading:
- link: "/opentelemetry/schema_semantics/metrics_mapping/"
  tag: "Documentation"
  text: "OpenTelemetry Metrics Mapping"
- link: "https://www.datadoghq.com/blog/opentelemetry-native-database-metrics/"
  tag: "Blog"
  text: "How OTel users can monitor databases natively in Datadog"
---

This page covers Datadog-supported OpenTelemetry (OTel) integrations. These integrations allow you to collect and monitor your observability data using OpenTelemetry in Datadog.

## Overview

OpenTelemetry (OTel) integrations are components that enable the collection of observability data (metrics, traces, and logs) from various sources using the OpenTelemetry standard. These integrations are designed to work with the OpenTelemetry Collector, which receives, processes, and exports telemetry data to observability backends like Datadog.

For a comprehensive list of all OpenTelemetry integrations, see the [OpenTelemetry Registry][1]. This registry provides information on receivers, exporters, and other components in the OpenTelemetry ecosystem.

Datadog-supported OpenTelemetry integrations are built on OpenTelemetry Collector receivers, and their metrics populate out-of-the-box dashboards. When Datadog receives metrics from a receiver configured as its integration page describes, the integration's dashboards load automatically. You don't need to install them.

## Metric pricing

Datadog collects metrics from supported OpenTelemetry receivers at no extra cost. These no-cost metrics are:
- Defined in the `metadata.yaml` file for each receiver.
- Listed in the [Metrics Mappings][14] table.

For example, the [`dockerstatsreceiver`][15] `metadata.yaml` file lists metrics that you can collect at no extra cost.

<div class="alert alert-danger">Ensure that you configure receivers according to OpenTelemetry receiver documentation. Incorrectly configured receivers may cause metrics to be classified as custom, resulting in additional charges.</div>

## Datadog-supported OpenTelemetry integrations

Datadog supports the following OpenTelemetry integrations. Don't see the integration you need? [Request it][21].

### APM (Application Performance Monitoring)

Monitor and optimize your application's performance:

- [Trace Metrics][2] - Generate APM stats such as hits, errors, and duration
- [Runtime Metrics][3] - Collect runtime metrics for Java, .NET, and Go applications

### Collector

Monitor the health and performance of your OpenTelemetry Collector:

- [Collector Health Metrics][4] - Track the performance of your OpenTelemetry Collector
- [Datadog Extension][17] - View Collector configuration and build information in Datadog Infrastructure Monitoring
- [OpAMP Extension][25] - View Collector configuration and health in Fleet Automation, as an alternative to the Datadog Extension

### Containers and hosts

Gain insights into your containerized environments and host systems:

- [Docker Metrics][5] - Monitor Docker container performance
- [Host Metrics][6] - Track system metrics such as CPU, disk, and memory usage
- [Kubernetes Metrics][18] - Collect Kubernetes infrastructure metrics and send resource data to Kubernetes Explorer
- [Podman Metrics][16] - Monitor Podman container performance

### Web servers and proxies

Monitor web servers and proxy technologies:

- [Apache Web Server Metrics][7] - Collect metrics from Apache HTTP Server
- [NGINX Metrics][8] - Monitor NGINX web server performance
- [IIS Metrics][9] - Track Internet Information Services (IIS) metrics
- [HAProxy Metrics][10] - Monitor HAProxy load balancer performance

### Databases and messaging

Monitor database and messaging systems:

- [MongoDB Metrics][22] - Track MongoDB database performance
- [MySQL Metrics][11] - Track MySQL database performance
- [PostgreSQL Metrics][19] - Track PostgreSQL database performance
- [Redis Metrics][23] - Track Redis performance and memory usage
- [SQL Server Metrics][20] - Track SQL Server database performance
- [Kafka Metrics][12] - Monitor Apache Kafka messaging platform
- [RabbitMQ Metrics][24] - Monitor RabbitMQ brokers and queues

### Big data and processing

Monitor big data processing frameworks:

- [Apache Spark Metrics][13] - Track Apache Spark performance metrics

## Request an integration or share feedback

To request a new integration or share feedback about an existing one, fill out the [OpenTelemetry Integrations Product Preview form][21].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://opentelemetry.io/ecosystem/registry/
[2]: /opentelemetry/integrations/trace_metrics
[3]: /opentelemetry/integrations/runtime_metrics/
[4]: /opentelemetry/integrations/collector_health_metrics/
[5]: /opentelemetry/integrations/docker_metrics/
[6]: /opentelemetry/integrations/host_metrics/
[7]: /opentelemetry/integrations/apache_metrics/
[8]: /opentelemetry/integrations/nginx_metrics/
[9]: /opentelemetry/integrations/iis_metrics/
[10]: /opentelemetry/integrations/haproxy_metrics/
[11]: /opentelemetry/integrations/mysql_metrics/
[12]: /opentelemetry/integrations/kafka_metrics/
[13]: /opentelemetry/integrations/spark_metrics/
[14]: /opentelemetry/mapping/metrics_mapping/#metrics-mappings
[15]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/dockerstatsreceiver/metadata.yaml
[16]: /opentelemetry/integrations/podman_metrics/
[17]: /opentelemetry/integrations/datadog_extension/
[18]: /opentelemetry/integrations/kubernetes_metrics/
[19]: /opentelemetry/integrations/postgres_metrics/
[20]: /opentelemetry/integrations/sqlserver_metrics/
[21]: https://www.datadoghq.com/product-preview/otel-integrations/
[22]: /opentelemetry/integrations/mongodb_metrics/
[23]: /opentelemetry/integrations/redis_metrics/
[24]: /opentelemetry/integrations/rabbitmq_metrics/
[25]: /opentelemetry/integrations/opamp_extension/
