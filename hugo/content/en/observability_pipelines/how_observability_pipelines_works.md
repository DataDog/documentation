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
- link: "/observability_pipelines/configuration/network_traffic/"
  tag: "Documentation"
  text: "Network traffic"
- link: "/observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/"
  tag: "Documentation"
  text: "Best practices for scaling Observability Pipelines"
---

## Overview

Observability Pipelines has two parts that run in different places:

- **Pipeline configuration**: You build and manage pipelines in Datadog, using the Observability Pipelines UI, the API, or Terraform. A pipeline configuration is a set of instructions: which sources to collect data from, which processors to apply, and which destinations to send data to. The configuration is stored in Datadog, but your logs and metrics are not sent to Datadog unless you add a Datadog destination.
- **Observability Pipelines Worker (OPW)**: The Worker is software that you install and run in your own environment, such as on a Linux host, in a Docker container, or in Kubernetes. The Worker runs the pipeline's instructions on your infrastructure: it receives data from your sources, processes it, and sends it to your destinations.

<!-- TODO: Add a diagram. Left: Observability Pipelines UI, API, and Terraform write to the pipeline configuration in Datadog. Middle: a dashed arrow labeled "Worker pulls configuration (outbound HTTPS)" goes from the Worker to Datadog. Right: inside a box labeled "Your environment," sources send data to one or more Workers, which send data to destinations. Show Datadog as one of several optional destinations. -->

## Connect the Worker to a pipeline

Each Worker is tied to one pipeline by its pipeline ID. When you install the Worker, you provide:

- A Datadog API key that is [enabled for Remote Configuration][1].
- The pipeline ID, set with the `DD_OP_PIPELINE_ID` environment variable.
- Your [Datadog site][2].

After the Worker starts, it connects to Datadog and checks for the latest configuration of its pipeline every few seconds. When it finds a new version, the Worker downloads the configuration and runs the pipeline locally. Only the configuration comes from Datadog. Your data is processed on the Worker in your environment and is not sent to Datadog for processing. If the Worker can't reach Datadog, it continues running with its current configuration.

The Worker initiates all connections, so you don't need to open inbound ports from Datadog to your environment. See [Network Traffic][3] for the domains the Worker connects to.

Observability Pipelines uses Remote Configuration only between Datadog and the Worker. You don't need to enable Remote Configuration on the Datadog Agents or other tools that send data to the Worker.

## Deploy a pipeline

1. Build the pipeline in Datadog. See [Set Up Pipelines][4].
1. Install the Worker in your environment with the pipeline ID. See [Install the Worker][5].
1. On the Observability Pipelines installation page, click {{< ui >}}Deploy{{< /ui >}}. Every Worker running with that pipeline ID picks up the configuration and starts processing data with it.

To change source, processor, or destination settings in a deployed pipeline, edit the pipeline in Datadog or with the API or Terraform, and deploy it again. You don't need to log in to the Worker hosts. If you change the values of source or destination environment variables, you must update them on the Worker manually. See [Update Existing Pipelines][6].

## Data flow

Your data stays in your environment while the Worker processes it:

1. Your sources, such as the Datadog Agent, Splunk forwarders, syslog, or cloud services, send data to the Worker, or the Worker pulls data from them, depending on the [source][7].
1. The Worker runs the data through the pipeline's [processors][8], for example to filter, redact, enrich, or sample it.
1. The Worker sends the processed data directly to the pipeline's [destinations][9].

Data goes to Datadog only if your pipeline includes a Datadog destination, such as [Datadog Logs][10]. Separately, the Worker sends its own logs and metrics to Datadog so that you can [monitor the health of your pipelines][11] in the Observability Pipelines UI.

## Where to run the Worker

The Worker runs as an aggregator. It receives data from many sources, processes it within your environment, and routes to your destinations. Datadog recommends running Workers close to your data sources, for example one group of Workers in each region, data center, or cluster. See [Best Practices for Scaling Observability Pipelines][12].

To handle more data, run multiple Workers with the same pipeline ID. They all receive the same configuration. Use a load balancer in front of them to distribute incoming data.

Each Worker process runs one pipeline. To run more than one pipeline on the same host, run a separate Worker process for each pipeline. See [Run Multiple Pipelines on a Host][13].

The Worker differs from the Datadog Agent in where it runs and what it does. The Agent runs on each host you want to monitor and collects data from that host. The Worker doesn't need to run on every host. Instead, you configure your Agents to send their logs or metrics to the Worker, which processes the data and routes it to your destinations. See the [Datadog Agent source][15] for setup instructions.

## Files on the Worker host

Some components read files from the Worker's local file system, such as enrichment tables, GeoIP databases, and TLS certificates. Place these files on every host or container where the Worker for that pipeline runs, in the Worker's configuration data directory. The default directory is `/var/lib/observability-pipelines-worker/config/`. When you enter a file path in the pipeline UI, enter it relative to that directory.

For Docker, Kubernetes, and Amazon ECS, mount the files into the Worker container at that path. See [Advanced Worker Configurations][14] for more information about the Worker's data directory.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/remote-config/setup
[2]: /getting_started/site/
[3]: /observability_pipelines/configuration/network_traffic/
[4]: /observability_pipelines/configuration/set_up_pipelines/
[5]: /observability_pipelines/configuration/install_the_worker/
[6]: /observability_pipelines/configuration/update_existing_pipelines/
[7]: /observability_pipelines/sources/
[8]: /observability_pipelines/processors/
[9]: /observability_pipelines/destinations/
[10]: /observability_pipelines/destinations/datadog_logs/
[11]: /observability_pipelines/monitoring_and_troubleshooting/monitoring_pipelines/
[12]: /observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/
[13]: /observability_pipelines/configuration/install_the_worker/run_multiple_pipelines_on_a_host/
[14]: /observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/#bootstrap-options
[15]: /observability_pipelines/sources/datadog_agent/
