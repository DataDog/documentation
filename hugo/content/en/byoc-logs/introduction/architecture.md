---
title: Architecture
description: Understand how Observability Pipelines and the BYOC for Logs engine collect, store, maintain, and query logs in your environment.
aliases:
- /cloudprem/architecture/
- /cloudprem/introduction/architecture/
further_reading:
- link: "/observability_pipelines/"
  tag: "Documentation"
  text: "Observability Pipelines"
- link: "/byoc-logs/install/"
  tag: "Documentation"
  text: "BYOC for Logs Installation Prerequisites"
- link: "/byoc-logs/introduction/network/"
  tag: "Documentation"
  text: "Connect BYOC for Logs to Datadog"
---

## Overview

{{< img src="/cloudprem/overview_architecture_v2.png" alt="BYOC for Logs architecture showing log sources sending data through Observability Pipelines to the BYOC engine. The engine contains indexers, compactors, searchers, a control plane, a metastore, and a janitor, and uses object storage and PostgreSQL. Searchers connect to the Datadog UI." style="width:100%;" >}}

BYOC (Bring Your Own Cloud) for Logs consists of two main blocks:

- [**Observability Pipelines**][1] collects, processes, and routes logs.
- The **BYOC engine** indexes, stores, and queries logs. Datadog distributes the engine as the `datadog/cloudprem` Docker image.

The Observability Pipelines Worker and the BYOC engine process log data in your environment. Datadog hosts the pipeline configuration UI and Log Explorer, and routes queries to the engine.

The BYOC engine separates compute from object storage. You can scale ingestion, compaction, and search independently based on workload demand while keeping log data in your object storage.

## Architecture components

### Observability Pipelines

Observability Pipelines is the ingestion block for BYOC. The Observability Pipelines Worker receives logs from Datadog Agents and other sources, applies the processing rules defined in your pipeline, and routes the processed logs to the BYOC engine. You configure the pipeline in Datadog, and the Worker runs in your environment.

### BYOC engine {#byoc-logs-engine}

The BYOC engine runs in your environment. In Kubernetes deployments, the `datadog/cloudprem` image runs with different roles:

**Indexers**
: Receive processed logs from Observability Pipelines, create index files called *splits*, and write the splits to object storage.

**Compactors**
: Read splits from object storage, merge them, and write the merged splits back. Compactors run on dedicated nodes to isolate merge work from indexing.

**Searchers**
: Execute queries from Datadog, read index metadata through the metastore, and retrieve matching data from object storage.

**Metastore**
: Provides access to index metadata, including the locations of splits in object storage. The metastore persists this metadata in PostgreSQL.

**Control plane**
: Schedules indexing jobs called *indexing pipelines* on indexers.

**Janitor**
: Performs maintenance tasks, applying retention policies, garbage collecting expired splits, and running delete query jobs.

### Data stores

The engine uses two data stores in your environment:

- **Object storage** stores indexed log data as splits. Supported services include Amazon S3, Azure Blob Storage, Google Cloud Storage, and S3-compatible storage.
- **PostgreSQL** stores index metadata used by the metastore.

## Data flow

### Ingestion and compaction path

Logs remain in your environment throughout ingestion:

1. Applications and other sources send logs to an **Observability Pipelines Worker**.
2. The Worker processes the logs and routes them to the BYOC engine.
3. **Indexers** create splits in object storage and register their metadata through the metastore.
4. **Compactors** asynchronously merge splits on dedicated nodes and write the merged splits back to object storage.

**No log data leaves your environment during ingestion.** Logs are stored exclusively in your own object storage.

### Query path

When you search BYOC data, the query travels over a secure connection between Datadog and the BYOC engine. For example, in Log Explorer:

1. The Datadog UI sends the search query to Datadog's backend.
2. Datadog forwards the query to the engine through a reverse connection or ingress.
3. **Searchers** use metadata from PostgreSQL to retrieve matching data from object storage.
4. The engine returns only the matching results to Datadog, which displays them in Log Explorer.

Notebooks, dashboards, monitors, Bits Investigation, and MCP Server query BYOC data through the same path. For more information, see [Supported Features][6].

**Only query results travel between your environment and Datadog.** The full dataset remains in your object storage and is never transferred to Datadog.

Query results go to the [Datadog site][5] that your organization uses, and Datadog processes them there. The location of the user who runs the query does not change where results are sent or processed. Datadog does not have a site in every country. Make sure that the location of your site meets your data residency requirements.

For Log Explorer searches, Datadog processes query results in memory and does not cache or store them.

## Connection to Datadog UI

Connect the Datadog UI to the BYOC engine in one of the following ways. Deployments managed by the [Datadog Operator][4] support only the reverse connection:

- **[Reverse connection][2]**: Let the engine initiate a secure connection to Datadog.
- **[External requests from Datadog][3]**: Provide Datadog with a DNS endpoint and configure a public ingress to accept requests.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /observability_pipelines/
[2]: /byoc-logs/introduction/network/
[3]: /byoc-logs/configure/ingress/
[4]: /byoc-logs/install/datadog_operator/
[5]: /getting_started/site/
[6]: /byoc-logs/introduction/features/
