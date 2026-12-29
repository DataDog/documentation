---
title: Environment Variables
description: Find the environment variables available for Observability Pipelines sources, processors, and destinations.
disable_toc: false
aliases:
    - /observability_pipelines/environment_variables/
---

## Overview

Some Observability Pipelines components require setting up environment variables. This document lists the environments variables for the different sources, processors, and destinations.

**Note**: When you set up a pipeline and install the Worker, if you enter secret identifiers and then choose to use environment variables, the environment variable is the identifier entered and prepended with `DD_OP`. For example, if you entered `PASSWORD_1` for a password identifier, the environment variable for that password is `DD_OP_PASSWORD_1`.

## Component environment variables

{{< tabs >}}
{{% tab "Sources" %}}

### Amazon Data Firehose
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/amazon_data_firehose %}}

### Amazon S3
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/amazon_s3 %}}

### CrowdStrike FDR
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/crowdstrike_fdr %}}

### Datadog Agent
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/datadog_agent %}}

### Fluent
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/fluent %}}

### Google Pub/Sub
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/google_pubsub %}}

### HTTP Client
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/http_client %}}

### HTTP Server
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/http_server %}}

### Kafka
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/kafka %}}

### Logstash
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/logstash %}}

### MySQL
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/mysql %}}

### OpenTelemetry
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/opentelemetry %}}

### Prometheus
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/prometheus %}}

### Socket

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/socket %}}

### Splunk HEC
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/splunk_hec %}}

### Splunk TCP
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/splunk_tcp %}}
- Connection limit (optional):
    - The maximum number of connections to the source. If unset or set to `0`, there is no limit.
    - The environment variable is `DD_OP_SPLUNK_TCP_CONNECTION_LIMIT`.
- Maximum frame length (optional):
    - The maximum frame length, in bytes, for an event. By default, there is no limit.
    - The environment variable is `DD_OP_SPLUNK_TCP_MAX_FRAME_LENGTH`.
- TCP keepalive idle time (optional):
    - The number of seconds a connection can be idle before the Worker sends a TCP keepalive probe. Defaults to `60`.
    - The environment variable is `DD_OP_SPLUNK_TCP_KEEPALIVE_TIME_SECS`.

### SQL Server
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/sql_server %}}

### Sumo Logic
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/sumo_logic %}}

### Syslog
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/syslog %}}

{{% /tab %}}

{{% tab "Processors" %}}

### Add environment variables

- Allowlist
  - The allowlist is a comma-separated list of environment variables you want to pull values from and use with this processor.
  - Stored in the environment variable `DD_OP_PROCESSOR_ADD_ENV_VARS_ALLOWLIST`.

### Reduce

- Aggregation window (optional)
  - How long a Reduce processor aggregates events before sending the reduced log. See [Set the aggregation window](/observability_pipelines/processors/reduce/#set-the-aggregation-window) for more information.
  - Stored in the environment variable `DD_OP_REDUCE_WINDOW_SECS`.
  - Requires Worker version 2.25.0 or later.

{{% /tab %}}
{{% tab "Destinations" %}}

### Amazon OpenSearch
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/amazon_opensearch %}}

### Amazon Security Lake
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/amazon_security_lake %}}

### Azure Data Explorer
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/azure_data_explorer %}}

### CrowdStrike NG-SIEM
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/crowdstrike_ng_siem %}}

### Databricks (Zerobus)
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/databricks_zerobus %}}

### Datadog APM
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog %}}

### Datadog Logs
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog %}}

### Datadog Metrics
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog %}}

### Datadog Archives
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_amazon_s3 %}}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_google_cloud_storage %}}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_azure_storage %}}

### Elasticsearch
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/elasticsearch %}}

### Google Pub/Sub
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/google_pubsub %}}

### Google SecOps
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/chronicle %}}

### HTTP Client
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/http_client %}}

### Kafka
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/kafka %}}

### Microsoft Sentinel
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/microsoft_sentinel %}}

### New Relic
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/new_relic %}}

### OpenSearch
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/opensearch %}}

### OpenTelemetry
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/opentelemetry_metrics %}}

### Prometheus
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/prometheus %}}

### SentinelOne
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/sentinelone %}}

### Socket
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/socket %}}

### Splunk HEC
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/splunk_hec %}}

### Sumo Logic
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/sumo_logic %}}

### Syslog
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/syslog %}}

{{% /tab %}}
{{< /tabs >}}
