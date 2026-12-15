---
title: Supported Features
description: Learn which Datadog Log Explorer features are supported in BYOC for Logs
aliases:
  - /cloudprem/introduction/features/
further_reading:
- link: "https://www.datadoghq.com/blog/byoc-cross-cluster-queries/"
  tag: "Blog"
  text: "Unify data across Datadog BYOC with cross-cluster queries for teams and AI agents"
---

## Overview

Datadog BYOC (Bring Your Own Cloud) for Logs brings core Log Explorer capabilities to your self-hosted environment. This page outlines available features, notes any differences from the SaaS platform, and helps you plan your log workflows.

## Supported features

### Search and visualization

- Full text search on any log attributes
- List, Timeseries, Top List, Table, Tree Map, Pie Chart, Scatter Plot visualizations
- Group into Fields and Patterns (except monthly timeshift)
- Group and sort, including group and sort with count unique
- Flat group queries
- Facet-based filtering and drill-down
- Download CSV
- Pagination
- Notebooks (Preview)
- [DDSQL queries in Notebooks][2] (Preview)

### Dashboards and monitors

- Dashboards with BYOC for Logs data
- Log monitors on BYOC for Logs indexes

### Index management

- Multiple indexes with independent retention periods and routing rules

### Access control

- RBAC through [Log Restriction Queries][1]

### Correlation

- Correlation from a log in BYOC for Logs to metrics sent to Datadog SaaS
- Correlation from a log in BYOC for Logs to traces sent to Datadog SaaS
- Correlation from a log in BYOC for Logs to processes sent to Datadog SaaS

### Processing

- Configurable processing pipelines through Observability Pipelines
- Observability Pipeline connection

### AI features

- Bits Investigation (Preview)
- MCP Server (Preview)

<div class="alert alert-info">Bits Investigation and MCP Server are in Preview. Queries these features run against BYOC for Logs data might have reduced performance.</div>

## Unsupported features

BYOC for Logs does not support the following features:

- SIEM
- Watchdog
- Federated search
- LiveTail
- Log context view

### Unsupported query capabilities

- CIDR query
- Group by transactions
- Advanced query capabilities:
  - Calculated fields, including inline calculated fields in DDSQL queries
  - Grok extraction (query-time parsing)

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /api/latest/logs-restriction-queries/
[2]: /byoc-logs/guides/query_logs_with_ddsql/