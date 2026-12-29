---
title: Introduction to BYOC for Logs
description: Learn about BYOC for Logs architecture, components, and supported features
aliases:
  - /cloudprem/introduction/
further_reading:
- link: "https://www.datadoghq.com/blog/datadog-byoc-for-apm/"
  tag: "Blog"
  text: "Process and store traces in your cloud account with Datadog BYOC for APM"
---

## Overview

BYOC (Bring Your Own Cloud) for Logs is Datadog's log management solution that runs in your own infrastructure. It indexes and stores logs in your object storage, executes search and analytics queries, and connects to the Datadog UI for a fully integrated experience. BYOC is designed for organizations with specific requirements:
- Data residency, privacy, and regulatory requirements
- High volume requirements

Here is a high-level overview of how BYOC works:

{{< img src="/cloudprem/overview_diagram_byoc.png" alt="BYOC architecture overview showing how logs flow from sources through BYOC to the Datadog platform" style="width:100%;" >}}

The diagram illustrates the BYOC hybrid architecture, highlighting how data is processed and stored within your infrastructure:

*   **Ingestion**: Logs are collected from Datadog Agents and other sources using standard protocols.
*   **Your Infrastructure**: The BYOC platform runs entirely inside your infrastructure. It processes and stores logs in your own object storage (Amazon S3, Google Cloud Storage, or Azure Blob Storage).
*   **Datadog SaaS**: The Datadog platform hosts the Datadog UI and communicates with BYOC through a secure connection to send log queries and receive results.

{{< whatsnext desc="Explore the BYOC architecture and capabilities:">}}
  {{< nextlink href="/byoc-logs/introduction/architecture/" >}}Architecture - Understand how BYOC components work together{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/introduction/network/" >}}Network - Understand how BYOC communicates with Datadog{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/introduction/features/" >}}Supported Features - See which Log Explorer features are available in BYOC{{< /nextlink >}}
{{< /whatsnext >}}

## Get started

{{< whatsnext desc="Ready to deploy BYOC? Follow these guides:">}}
  {{< nextlink href="/byoc-logs/quickstart/" >}}Quickstart - Run BYOC locally in 5 minutes{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/" >}}Installation - Deploy BYOC on AWS, GCP, or Azure{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/ingest/agent/" >}}Ingest Logs - Configure the Datadog Agent to send logs to BYOC{{< /nextlink >}}
{{< /whatsnext >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}
