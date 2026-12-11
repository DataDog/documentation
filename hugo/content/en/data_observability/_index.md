---
title: Data Observability Overview
description: "Monitor data quality, performance, and cost with Data Observability to detect anomalies, analyze data lineage, and prevent issues affecting downstream systems."
further_reading:
 - link: '/monitors/types/data_observability/'
   tag: 'Documentation'
   text: 'Data Observability Monitor'
 - link: 'https://www.datadoghq.com/about/latest-news/press-releases/datadog-metaplane-aquistion/'
   tag: 'Blog'
   text: 'Datadog Brings Observability to Data teams by Acquiring Metaplane'
 - link: "https://www.datadoghq.com/blog/datadog-google-cloud-ai-stack/"
   tag: "Blog"
   text: "Evaluate, optimize, and secure your Google Cloud AI stack with Datadog"
 - link: "https://www.datadoghq.com/blog/data-pipeline-monitoring/"
   tag: "Blog"
   text: "Data pipeline monitoring 101: Tracking health and performance across the data stack"
 - link: "https://www.datadoghq.com/blog/monitor-warehouse-data-quality-beyond-pipeline-health/"
   tag: "Blog"
   text: "Monitor warehouse data quality beyond pipeline health"
 - link: "https://www.datadoghq.com/blog/aws-glue-data-observability/"
   tag: "Blog"
   text: "Catch stale AWS Glue data before it impacts your business"
 - link: 'https://www.datadoghq.com/architecture/monitoring-financial-data-mesh-on-aws-using-datadog/'
   tag: 'Architecture Center'
   text: 'Monitoring Financial Data Mesh on AWS using Datadog'
 - link: 'https://www.datadoghq.com/architecture/monitoring-insurance-data-lakes-on-aws-using-datadog/'
   tag: 'Architecture Center'
   text: 'Monitoring Insurance Data Lakes on AWS using Datadog'
---

## Overview
Data Observability (DO) helps data teams improve the reliability of data for analytics and AI applications and optimize the performance and costs of data pipelines. By unifying quality and jobs monitoring from production to consumption, teams can detect and remediate issues faster while optimizing cost and performance.

{{< img src="data_observability/do_suite_root_cause_analysis-1.png" alt="Datadog Data Observability end-to-end lineage with Spark job traces." style="width:100%;" >}}

## Key capabilities

- **Detect failures early**: Catch bad data in warehouses like Snowflake, Databricks, and BigQuery through ML-powered monitors before dashboards, stakeholders, or AI models are impacted. Detect upstream pipeline failures in jobs run on Databricks, Spark, Airflow, or dbt.
- **Accelerate remediation**: Triage faster using end-to-end lineage to pinpoint root causes, assess incident blast radius, and route to the right owner. View which job in the pipeline failed or was delayed, and pivot into job execution traces and logs to determine why.
- **Optimize cost & performance**: Get visibility into the cost and efficiency of Spark and Databricks jobs and clusters, and use recommendations to optimize cluster configuration, code, and queries.
- **Unify end-to-end observability**: Correlate data quality, pipeline execution, and infrastructure signals in one place, spanning the entire data lifecycle.

## Get started

{{< whatsnext desc="Data Observability consists of the following:" >}}
   {{< nextlink href="/data_observability/data_catalog/" >}}Data Catalog: Browse and search a centralized inventory of your data assets across connected integrations.{{< /nextlink >}}
   {{< nextlink href="/data_observability/lineage/" >}}Lineage: Trace upstream dependencies and downstream consumers across your data stack.{{< /nextlink >}}
   {{< nextlink href="/data_observability/quality_monitoring/" >}}Quality Monitoring: Identify data issues before downstream BI and AI applications are impacted.{{< /nextlink >}}
   {{< nextlink href="/data_observability/jobs_monitoring/" >}}Jobs Monitoring: Observe, troubleshoot, and optimize jobs across your data pipelines.{{< /nextlink >}}
   {{< nextlink href="/data_observability/cicd/" >}}CI/CD: Prevent data-quality issues before they're merged.{{< /nextlink >}}
{{< /whatsnext >}}

## Programmatic access

- **MCP Server**: The `data-observability` toolset of the [Datadog MCP Server][1] gives AI agents access to your data catalog, lineage, query history, and data quality monitors. It also covers Spark job runs and recommendations. To enable it, add `data-observability` to the `toolsets` parameter, or use `toolsets=all`. See [Toolsets][2].
- **Data Observability API**: Use the [Data Observability API][3] to run a monitor with a {{< ui >}}Manual{{< /ui >}} schedule and check the run's status. These endpoints are in Preview and are subject to change.
- **Monitors API and Terraform**: Data quality and source to target monitors use the monitor type `data-quality alert`, schema change monitors use `schema-change alert`, and job monitors use `data-jobs alert`. Create, update, and delete them with the [Monitors API][4]. In the Datadog Terraform provider, use the [`datadog_monitor` resource][5], or the [`datadog_monitor_json` resource][7] for schema change and job duration monitors.
- **OpenLineage**: Send job and lineage events from in-house tools and custom pipelines with [custom jobs using OpenLineage][6].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /mcp_server/tools/#data-observability
[2]: /mcp_server/setup/#toolsets
[3]: /api/latest/data-observability/
[4]: /api/latest/monitors/
[5]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/monitor
[6]: /data_observability/jobs_monitoring/openlineage/
[7]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/monitor_json
