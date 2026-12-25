---
title: How Observability Pipelines Works
description: Learn how pipelines you build in Datadog are deployed to the Observability Pipelines Worker running in your environment, and how data flows through the Worker.
disable_toc: false
further_reading:
- link: "/observability_pipelines/configuration/set_up_pipelines/"
  tag: "Documentation"
  text: "Set up pipelines"
- link: "/observability_pipelines/configuration/install_the_worker/"
  tag: "Documentation"
  text: "Install the Worker"
- link: "/observability_pipelines/configuration/secrets_management/"
  tag: "Documentation"
  text: "Secrets Management"
- link: "/observability_pipelines/guide/environment_variables/"
  tag: "Documentation"
  text: "Environment variables for sources, processors, and destinations"
- link: "/observability_pipelines/configuration/network_traffic/"
  tag: "Documentation"
  text: "Network traffic"
- link: "/observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/"
  tag: "Documentation"
  text: "Best practices for scaling Observability Pipelines"
---

## Overview

Observability Pipelines collects and processes logs and metrics within your own infrastructure, and then routes them to the destinations you choose. You build and manage your pipelines in Datadog, but the data processing happens in your environment.

This page covers the following topics:

- [Where pipelines are configured and run](#where-pipelines-are-configured-and-run)
- [How data flows through a pipeline](#how-data-flows-through-a-pipeline)
- [How the Worker connects to a pipeline](#how-the-worker-connects-to-a-pipeline)
- [How the Worker gets secrets and connection settings](#how-the-worker-gets-secrets-and-connection-settings)
- [How to deploy a pipeline](#how-to-deploy-a-pipeline)
- [Where to run the Worker](#where-to-run-the-worker)
- [Where to put files that the Worker reads](#where-to-put-files-that-the-worker-reads)
- [How the Worker differs from the Datadog Agent](#how-the-worker-differs-from-the-datadog-agent)

## Where pipelines are configured and run

Observability Pipelines has two main parts:

- **Pipeline configuration**
    - A pipeline configuration is a set of instructions that tells the Observability Pipelines Worker which sources to collect data from, which processors to apply, and which destinations to send data to.
    - You build and manage pipelines in Datadog, using the Observability Pipelines UI, the API, or Terraform. The pipeline configuration is stored in Datadog.
- **Observability Pipelines Worker**
    - The Worker is software that you install and run in your own environment, such as on a Linux host, in a Docker container, or in Kubernetes.
    - The Worker runs the pipeline's instructions on your infrastructure: it receives data from your sources, processes it, and sends it to your destinations.

{{< img src="observability_pipelines/how_op_works.png" alt="Workers in your environment receive data from sources, send it to destinations, and pull pipeline configuration from Datadog." style="width:100%;" >}}

## How data flows through a pipeline

The Worker converts the data it receives into events, where each event is a single log or metric. It then runs the events through the pipeline's processors and sends them to your destinations. The Worker doesn't send your full log or metric stream to Datadog unless you add a Datadog destination. Some optional features, such as [Live Capture][1] and [Log Anomaly Detection][2], send a sample of event data to Datadog.

{{< img src="observability_pipelines/pipeline_data_flow.png" alt="A pipeline with three sources, two processor groups, and Datadog, Amazon S3, and HTTP Client destinations." style="width:100%;" >}}

### Sources

A source is where data enters the pipeline. Sources receive data in one of two ways:

- **Push-based sources** listen on an address and port, and your tools, such as Datadog Agents or Splunk forwarders, send data to them. Configure those tools to send data to the Worker, or to a load balancer in front of multiple Workers. Examples include Datadog Agent, HTTP Server, Splunk HEC, and Syslog.
- **Pull-based sources** connect to another system and read data from it. Examples include Amazon S3, Google Pub/Sub, HTTP Client, and Kafka.

The source converts the data it receives into events and adds [standard metadata fields][3], such as `timestamp` and `source_type`. A pipeline can have multiple sources. See [Sources][4] for the full list.

### Processors

Processors change, drop, or generate data from the events that pass through them. They are organized into [processor groups][5], which run from top to bottom. Within a group, each processor receives the output of the processor before it, so the order matters. For example, if you parse a JSON field before you filter, the filter can use the parsed attributes.

Filter queries control which events are processed:

- **Group filter**: Events that match go through the group's processors. Events that don't match skip the group and continue to the next step in the pipeline.
- **Processor filter**: Events that match are processed. Events that don't match pass through unchanged. The exception is the [Filter processor][6], which drops events that don't match.

{{< img src="observability_pipelines/processors/group_and_processor_filters.png" alt="A processor group with the Group Filter field and the Sample processor's Filter query field highlighted." style="width:50%;" >}}

If you disable a processor or a group, events skip it and continue through the pipeline.

After a processor drops an event, later processors and destinations in that path don't receive it. See [Processors][7] for the full list.

### Destinations

A destination is where the Worker sends processed events. The Worker sends data directly to each destination. See [Destinations][8] for the full list.

If a processor group is connected to multiple destinations, each destination receives its own copy of the events. To process data differently for each destination, add a [separate set of processors and destinations][9].

Each destination handles events in the following order:

1. **Buffer**: Events wait in the destination's buffer until they can be sent. By default, the buffer holds 500 events in memory. You can change its size or use a disk buffer, which keeps events through a Worker restart.
1. **Batch**: Most destinations group events into batches. A batch is sent when it reaches a maximum number of events, a maximum size, or a timeout. See [Event batching][10].
1. **Send**: The Worker converts the batch into the format the destination expects and sends it. For most destinations, the Worker retries temporary failures, such as connection errors or rate limiting. If a destination rejects a request as invalid, the Worker drops that data instead of retrying it.

If a destination is unavailable for long enough to fill its buffer, the Worker stops accepting new events by default, including events for the pipeline's other destinations. To drop new events instead, change the buffer's on-full behavior. See [Buffering and Backpressure][11] for more information.

### Worker logs and metrics

Separately from your pipeline data, the Worker sends its own logs and metrics to Datadog so that you can [monitor the health of your pipelines][12] in the Observability Pipelines UI.

## How the Worker connects to a pipeline

Each Worker is tied to one pipeline by its pipeline ID. When you install the Worker, you provide:

- A Datadog API key that is [enabled for Remote Configuration][13].
- The pipeline ID, set with the `DD_OP_PIPELINE_ID` environment variable.
- Your [Datadog site][14].

After the Worker starts, it connects to Datadog and checks for the latest configuration of its pipeline every 5 seconds. When it finds a new version, the Worker downloads the configuration and runs the pipeline locally. If the Worker can't reach Datadog, it continues running with its current configuration. If a new configuration fails to load, the Worker stops the previous pipeline, and no data flows through that Worker until a configuration loads successfully. See [Remote Configuration loading errors][15] for troubleshooting steps.

The Worker initiates all connections to Datadog, so you don't need to open inbound ports from Datadog to your environment. See [Network Traffic][16] for the domains the Worker connects to.

Observability Pipelines uses Remote Configuration only between Datadog and the Worker. You don't need to enable Remote Configuration on the Datadog Agents or other tools that send data to the Worker.

## How the Worker gets secrets and connection settings

Many sources and destinations need secrets and connection settings, such as tokens, passwords, listener addresses, and endpoint URLs. In the pipeline, each secret or setting is represented by an identifier, not its actual value. When you set up a source or destination, you can enter your own identifiers or leave the fields blank to use the defaults. You provide the actual values to the Worker separately, and the Worker reads them when it loads the pipeline.

{{< img src="observability_pipelines/splunk_hec_identifier.png" alt="The Splunk HEC source settings with the HEC Address identifier field highlighted." style="width:60%;" >}}

Use either Secrets Management or environment variables to provide the secrets and connection settings to the Worker. **Note**: Datadog recommends Secrets Management because it keeps sensitive values out of your Worker deployment configuration.

- **Secrets Management**
    - You store each value under its identifier in a secrets manager or file, and the Worker retrieves the values from there.
    - To connect the Worker to your secrets manager or file, configure the `secret` section of the Worker's bootstrap file or, for Kubernetes, the Helm chart's `values.yaml` file. See [Secrets Management][17] for more information.
- **Environment variables**
    - You set the values as environment variables when you install the Worker. If you set up the pipeline in the UI, enter the values on the Worker installation page. The UI generates an installation command that includes those values, and you run the command in your environment to install the Worker. See [Install the Worker][18] for instructions.
    - The name of each variable is the identifier with `DD_OP_` added to the beginning. See [Environment Variables][19] for the variables each component uses.
    {{< img src="observability_pipelines/splunk_hec_env_var.png" alt="The Environment Variables tab with the Splunk HEC address field and its stored environment variable name highlighted." style="width:100%;" >}}
    - To use Kubernetes Secrets, [expose them to the Worker container as environment variables][20].

For example, you add a Splunk HEC source to your pipeline and want the Worker to listen on `0.0.0.0:8088`. In the source settings, you leave the address identifier blank to use the default, `SOURCE_SPLUNK_HEC_ADDRESS`. Then, you set the value `0.0.0.0:8088` in one of these places:

Secrets Management
: **Where to set the value**: In your secrets manager, or in your JSON or YAML secrets file.
: **Identifier to use**: `SOURCE_SPLUNK_HEC_ADDRESS`

Environment variables
: **Where to set the value**: On the Worker installation page in the UI, or directly in your Worker deployment, such as in the `docker run` command or the Linux environment file, such as `/etc/default/observability-pipelines-worker`.
: **Environment variable to use**: `DD_OP_SOURCE_SPLUNK_HEC_ADDRESS`

If you change a stored value, take the following steps to apply it:

- **Secrets Management**: Restart the Worker, or [send it a `SIGHUP` signal][21] to reload the secrets without a restart.
- **Environment variables**: Update the variable in your Worker deployment, and then restart or redeploy the Worker.

## How to deploy a pipeline

1. Build the pipeline in Datadog. See [Set Up Pipelines][22].
1. Install the Worker in your environment with the pipeline ID and your [secrets or environment variables](#how-the-worker-gets-secrets-and-connection-settings). See [Install the Worker][18].
1. If you built the pipeline in the UI, click {{< ui >}}Deploy{{< /ui >}} on the Observability Pipelines installation page. Pipelines created with the API or Terraform don't need this step.

After you deploy, every Worker running with that pipeline ID picks up the configuration and starts processing data with it.

### Updating pipeline components

To change source, processor, or destination settings in a deployed pipeline, edit the pipeline in the UI and deploy it again, or update it with the API or Terraform. Changes made with the API go live immediately, without a separate deploy step.

For processor changes, you only need to redeploy the pipeline. For other changes, you must also update or restart the Worker:

- If you add, update, or delete a source, destination, or corresponding secret, restart the Worker for the change to take effect.
- If you change the values of source or destination environment variables, update them in your Worker deployment, and then restart or redeploy the Worker.

See [Update Existing Pipelines][23] for instructions.

## Where to run the Worker

The Worker runs as an aggregator. It receives data from multiple sources, processes it within your environment, and routes it to your destinations. Datadog recommends running Workers close to your data sources, such as running one group of Workers in each region, data center, or cluster. See [Best Practices for Scaling Observability Pipelines][24].

To handle more data, run multiple Workers with the same pipeline ID. They all receive the same configuration. For push-based sources, use a load balancer in front of the Workers to distribute incoming data. See [Horizontal scaling][25] for load balancer recommendations.

Each Worker process runs one pipeline. To run more than one pipeline on the same host, run a separate Worker process for each pipeline. See [Run Multiple Pipelines on a Host][26].

## Where to put files that the Worker reads

Some components read files from the Worker's local file system, such as TLS certificates and the lookup files or GeoIP databases used by the [Enrichment Table processor][27]. Place these files on every host or container where the pipeline's Workers run, in the Worker's configuration data directory. The directory is `<DD_OP_DATA_DIR>/config/`, which is `/var/lib/observability-pipelines-worker/config/` by default. When you enter a file path in the Observability Pipelines UI, enter it relative to that directory.

For Docker, Kubernetes, and Amazon ECS, mount the files into the Worker container at that path. See [Advanced Worker Configurations][28] for more information about the Worker's data directory.

## How the Worker differs from the Datadog Agent

The [Datadog Agent][29] and the Observability Pipelines Worker are both software that you run in your environment, but they have different roles:

|                             | Datadog Agent                                                                   | Observability Pipelines Worker                                                       |
| --------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| **Purpose**                 | Collects data from your hosts and services                                      | Collects data from your sources, processes it, and routes it to your destinations    |
| **Where it runs**           | On the hosts you want to monitor                                                | Close to your data sources, but not needed on every host                             |
| **Where data comes from**   | The host it runs on, and the applications and services you set it up to monitor | Multiple hosts, tools, and services, such as Splunk forwarders, Kafka, and Amazon S3 |
| **Where data is processed** | Mostly in the Datadog platform, after the Agent sends it                        | In your environment, before the Worker sends it to your destinations                 |
| **Where data goes**         | The Datadog platform by default                    | The destinations you choose, which can include Datadog                               |

If you use the Datadog Agent, you can configure it to send logs and metrics to the Worker instead of directly to Datadog. This lets you process the data before it leaves your environment, such as to redact sensitive data, reduce log volume, or route data to multiple destinations. See the [Datadog Agent source][30] for setup instructions.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /observability_pipelines/configuration/live_capture/
[2]: /observability_pipelines/log_anomaly_detection/
[3]: /observability_pipelines/sources/#standard-metadata-fields
[4]: /observability_pipelines/sources/
[5]: /observability_pipelines/processors/#processor-groups
[6]: /observability_pipelines/processors/filter/
[7]: /observability_pipelines/processors/
[8]: /observability_pipelines/destinations/
[9]: /observability_pipelines/configuration/set_up_pipelines/#add-another-set-of-processors-and-destinations
[10]: /observability_pipelines/destinations/#event-batching
[11]: /observability_pipelines/scaling_and_performance/buffering_and_backpressure/
[12]: /observability_pipelines/monitoring_and_troubleshooting/monitoring_pipelines/
[13]: https://app.datadoghq.com/organization-settings/remote-config/setup
[14]: /getting_started/site/
[15]: /observability_pipelines/monitoring_and_troubleshooting/troubleshooting/#remote-configuration-loading-errors
[16]: /observability_pipelines/configuration/network_traffic/
[17]: /observability_pipelines/configuration/secrets_management/
[18]: /observability_pipelines/configuration/install_the_worker/
[19]: /observability_pipelines/guide/environment_variables/
[20]: https://kubernetes.io/docs/tasks/inject-data-application/distribute-credentials-secure/#configure-all-key-value-pairs-in-a-secret-as-container-environment-variables
[21]: /observability_pipelines/configuration/secrets_management/#refresh-secrets-at-runtime
[22]: /observability_pipelines/configuration/set_up_pipelines/
[23]: /observability_pipelines/configuration/update_existing_pipelines/
[24]: /observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/
[25]: /observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/#horizontal-scaling
[26]: /observability_pipelines/configuration/install_the_worker/run_multiple_pipelines_on_a_host/
[27]: /observability_pipelines/processors/enrichment_table/
[28]: /observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/#bootstrap-options
[29]: /agent/
[30]: /observability_pipelines/sources/datadog_agent/
