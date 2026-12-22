---
title: BYOC for Logs
description: Learn how to deploy and manage Datadog BYOC for Logs, a self-hosted log management solution for cost-effective log ingestion, processing, indexing, and search capabilities
further_reading:
- link: "/byoc/"
  tag: "Documentation"
  text: "BYOC overview"
- link: "/byoc-apm/"
  tag: "Documentation"
  text: "BYOC for APM (Preview)"
- link: "https://www.datadoghq.com/blog/introducing-datadog-byoc-logs/"
  tag: "Blog"
  text: "Store and search logs at petabyte scale in your own infrastructure with Datadog BYOC for Logs"
- link: "https://www.datadoghq.com/blog/datadog-byoc-minio-aistor/"
  tag: "Blog"
  text: "Bring Datadog BYOC to your on-premises data with MinIO AIStor"
- link: "https://www.datadoghq.com/blog/log-search-engine-benchmark/"
  tag: "Blog"
  text: "Is Parquet good enough for your logs? Benchmarking cold search on S3"
aliases:
  - /cloudprem/
---

BYOC (Bring Your Own Cloud) for Logs is Datadog's log management solution for organizations that want to keep their data in their own cloud accounts and control costs using their existing cloud provider discounts. It is built to meet stringent security, data residency, regulatory, and high-volume requirements.


## Get started

{{< whatsnext desc="Follow our guides to get BYOC up and running:">}}
  {{< nextlink href="/byoc-logs/introduction/" >}}What is BYOC for Logs?{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/quickstart/" >}}Quickstart: Run BYOC locally in 5 minutes{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/" >}}Installation - Deploy BYOC on AWS, GCP, or Azure{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/install/datadog_operator/" >}}Datadog Operator - Deploy a new BYOC cluster and Observability Pipelines Workers{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/ingest/agent/" >}}Ingest Logs - Configure the Datadog Agent to send logs to BYOC{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/operate/search_logs" >}}Search Logs - Explore your logs in the Datadog Log Explorer{{< /nextlink >}}
  {{< nextlink href="/byoc-logs/guides/" >}}Guides - Step-by-step guides for BYOC features and integrations{{< /nextlink >}}
{{< /whatsnext >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}
