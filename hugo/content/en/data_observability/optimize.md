---
title: Optimize
description: "Review recommendations that reduce the cost and duration of Spark and Databricks jobs, warehouse queries, and warehouses, and analyze query activity across your data warehouses."
further_reading:
    - link: '/data_observability/'
      tag: 'Documentation'
      text: 'Data Observability Overview'
    - link: '/data_observability/jobs_monitoring/'
      tag: 'Documentation'
      text: 'Jobs Monitoring'
    - link: '/data_observability/data_catalog/'
      tag: 'Documentation'
      text: 'Data Catalog'
    - link: '/cloud_cost_management/recommendations/'
      tag: 'Documentation'
      text: 'Cloud Cost Management Recommendations'
---

## Overview

Optimize collects the recommendations that Datadog generates to reduce the cost and duration of your data workloads. Datadog analyzes the jobs you monitor with [Jobs Monitoring][1] and the query history it collects from your data warehouses. It then recommends a specific change, such as a Spark configuration change, a smaller cluster, or a rewritten query. Each recommendation shows the estimated monthly savings, the evidence behind it, and the change to make.

To open Optimize, go to {{< ui >}}Data Observability{{< /ui >}} > {{< ui >}}Optimize{{< /ui >}}.

To investigate query cost and performance across your warehouses, use the Queries page, described in the [Analyze warehouse queries](#analyze-warehouse-queries) section.

## Recommendation types

### Job recommendations

Datadog generates job recommendations for:

- Spark jobs that you monitor with [Jobs Monitoring][1].
- Databricks jobs that you monitor with [Jobs Monitoring for Databricks][2].

Job recommendations address issues such as skew, spill, shuffle, idle executors, and memory configuration. The recommended change can be a code change, a configuration change, a cluster sizing change, or a combination of code and configuration changes.

For Databricks, Optimize also shows cluster recommendations from [Cloud Cost Management][3], such as downsizing overprovisioned all-purpose clusters.

### Query and warehouse recommendations

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Query and warehouse recommendations are in Preview. Contact your Datadog representative to enable them for your organization.
{{< /callout >}}

Datadog generates query and warehouse recommendations from the query history and warehouse usage that it collects through your warehouse integrations. Query recommendations analyze the last 30 days of query history. Warehouse recommendations analyze the last 7 days of warehouse activity.

| Platform | Query recommendations | Warehouse recommendations |
|---|---|---|
| [Snowflake][4] | Issues such as missing partition pruning, expensive joins, redundant scans, and inefficient filters. | Reduce `AUTO_SUSPEND` on idle warehouses, or downsize a warehouse. |
| [BigQuery][5] | Issues such as missing partition pruning, ineffective clustering, shuffle pressure, and slot contention. | Not available. |
| [Databricks][6] | Issues in SQL warehouse queries, such as missing file skipping, heavy shuffles, and low Photon utilization. | Reduce auto stop on idle SQL warehouses. |

A query recommendation can propose a SQL rewrite, a table layout change, or a change to the compute that runs the query.

Query recommendations depend on the following access in your warehouse:

- **Snowflake**: For Datadog to analyze a query's operator statistics and explain plan, the Datadog role needs `MONITOR` or `OPERATE` on the warehouse that ran the query. Without either privilege, Datadog bases the recommendation on the query text, run statistics, and table metadata. `MONITOR` is the narrower privilege. Grant it on each warehouse that runs the queries you want analyzed:

  ```sql
  GRANT MONITOR ON WAREHOUSE <WAREHOUSE_NAME> TO ROLE <DATADOG_ROLE>;
  ```

  Snowflake keeps operator statistics for 14 days, so Datadog analyzes older queries without them.
- **Databricks**: The service principal needs access to query text. Datadog skips queries whose text Databricks redacts. See [Grant access to query text][7].

## How Datadog generates recommendations

Datadog checks for new job and query recommendations every two hours, and for new warehouse recommendations once a day.

Datadog uses AI to generate job and query recommendations. These recommendations are available only to organizations that can use Datadog AI features, and aren't available in GovCloud or for HIPAA-enabled organizations. Warehouse recommendations don't use AI.

Each recommendation includes:

- {{< ui >}}Est. monthly savings{{< /ui >}}: The current monthly cost of the resource, the estimated cost after the change, and the percentage saved.
- {{< ui >}}Est. duration{{< /ui >}}: For recommendations that also reduce duration, the current and estimated duration.
- **Issue type**: A badge with the category of problem Datadog found, such as {{< ui >}}Skew{{< /ui >}} or {{< ui >}}Expensive join{{< /ui >}}.
- **Recommended change**: An explanation of the issue, the evidence Datadog used, and the change to make. Job recommendations can include the code change. Query recommendations include the query text.

### Recommendation life cycle

Datadog removes a recommendation in {{< ui >}}For Review{{< /ui >}} when it no longer applies or when it expires:

- Datadog reanalyzes a Spark or Databricks job with an open recommendation when the job's cost changes significantly, such as after you apply the fix. If the reanalysis no longer finds the issue, Datadog removes the recommendation.
- Job recommendations expire after 90 days.
- Query recommendations expire after 30 days if the query no longer runs.
- Warehouse recommendations expire after 7 days.

## Review recommendations

Optimize shows one platform at a time: {{< ui >}}Databricks{{< /ui >}}, {{< ui >}}Snowflake{{< /ui >}}, {{< ui >}}BigQuery{{< /ui >}}, or {{< ui >}}Spark{{< /ui >}}. If you've set up more than one of these platforms, select one from the platform selector.

<!-- SCREENSHOT: Optimize page, Databricks selected with sample job recommendations in For Review, showing the platform selector, the Total potential savings and Total opportunities summary, the filters, the Edit defaults and Notifications buttons, the status tabs, and the recommendations table with its Status column. -->

The summary at the top of the page shows:

- {{< ui >}}Total potential savings{{< /ui >}}: The estimated yearly savings of the open recommendations, calculated as the sum of their estimated monthly savings multiplied by 12.
- {{< ui >}}Total opportunities{{< /ui >}}: The number of open recommendations.
- {{< ui >}}Top recommendation{{< /ui >}}: The open recommendation with the highest estimated savings.

To narrow the list, use the filters:

- {{< ui >}}Resource{{< /ui >}}: The kind of resource, such as {{< ui >}}Job{{< /ui >}}, {{< ui >}}Query{{< /ui >}}, {{< ui >}}Warehouse{{< /ui >}}, or {{< ui >}}Cluster{{< /ui >}}. This filter appears for platforms that have more than one kind of resource.
- {{< ui >}}Issue type{{< /ui >}}: The category of problem.
- A grouping filter for the platform:
  - Databricks: {{< ui >}}Workspace{{< /ui >}} and {{< ui >}}Warehouse{{< /ui >}}
  - Snowflake: {{< ui >}}Account{{< /ui >}} and {{< ui >}}Warehouse{{< /ui >}}
  - BigQuery: {{< ui >}}Project{{< /ui >}}
  - Spark: {{< ui >}}Env{{< /ui >}}
- {{< ui >}}Filter by tag{{< /ui >}}: Any tag on the recommendation.

To choose the platform and filters that Optimize opens with, click {{< ui >}}Edit defaults{{< /ui >}}.

### Cost units

Savings are estimates in each platform's own cost terms:

- **Snowflake**: Credits, estimated from the credits your warehouses consume. To show savings in dollars, set {{< ui >}}Savings display{{< /ui >}} to {{< ui >}}Dollars{{< /ui >}} and enter your cost per credit. Datadog stores your rate in your browser.
- **BigQuery**: Dollars, estimated at Google Cloud list prices. On-demand queries are priced by bytes billed. Queries that run in a reservation are priced by slot time.
- **Databricks SQL**: Dollars from [Cloud Cost Management][8] when it has cost data for the SQL warehouse. Otherwise, Datadog estimates the cost from the query's Databricks Unit (DBU) usage at Databricks list prices.
- **Spark and Databricks jobs**: Dollars, from the estimated compute cost of the job's runs.

### Find recommendations in other Data Observability pages

Recommendations also appear in other parts of Data Observability:

- In [Jobs Monitoring][1], the jobs and clusters tables include an {{< ui >}}Est. Monthly Savings{{< /ui >}} column. Click a value to see the recommendations for that job or cluster.
- On the [Queries page](#analyze-warehouse-queries), the {{< ui >}}Recommendations{{< /ui >}} tab opens Optimize for the selected platform. The query details panel lists the recommendations for that query.

### Apply a recommendation

Click a recommendation to open its details. From the details panel, apply the change in one of these ways:

- Click {{< ui >}}Copy fix prompt{{< /ui >}} to copy a prompt that describes the recommended change, then paste it into your coding agent.
- For job recommendations, click {{< ui >}}Fix with Bits{{< /ui >}} to have [Bits Code][9] start a session that makes the change. If a session for the recommendation already exists, the button opens it. The button reads {{< ui >}}View fix and create PR{{< /ui >}} until the session has a pull request, and {{< ui >}}View fix{{< /ui >}} after.

<!-- SCREENSHOT: Recommendation details panel in Optimize, a sample Databricks job recommendation, showing the estimated monthly savings, the issue type, the recommended change, and the Copy fix prompt and Fix with Bits buttons. -->

Before you use {{< ui >}}Fix with Bits{{< /ui >}}:

- Set up [Bits Code][10].
- Use [Source Code Integration][11] to tag the job's spans with its Git repository and commit.

{{< ui >}}Fix with Bits{{< /ui >}} isn't available for cluster sizing changes. Bits Code sessions consume [AI Credits][12].

### Track status

Change a recommendation's status in the {{< ui >}}Status{{< /ui >}} column of the table or in the details panel. Use the status tabs to see the recommendations in each status.

| Status | Description |
|---|---|
| {{< ui >}}For Review{{< /ui >}} | The default status for a new recommendation. |
| {{< ui >}}Reviewed{{< /ui >}} | You've looked at the recommendation but haven't acted on it yet. |
| {{< ui >}}Resolved{{< /ui >}} | You've applied the recommendation. |
| {{< ui >}}Ignored{{< /ui >}} | You've decided not to act on the recommendation. |

When you mark a recommendation {{< ui >}}Ignored{{< /ui >}}, Datadog asks for optional feedback.

## Get notified about new recommendations

A notification rule sends recommendations that match its scope to the recipients you choose. Datadog sends notifications once a day, in a digest of the new recommendations found since the last digest. For the analysis schedule, see [How Datadog generates recommendations](#how-datadog-generates-recommendations).

1. On the Optimize page, click {{< ui >}}Notifications{{< /ui >}}.
2. Click {{< ui >}}Create New Notification{{< /ui >}}.
3. Under {{< ui >}}Set scope{{< /ui >}}, select the {{< ui >}}Platform{{< /ui >}}, {{< ui >}}Resource kind{{< /ui >}}, {{< ui >}}Issue type{{< /ui >}}, and {{< ui >}}Change type{{< /ui >}}. Leave a field empty to include all values. Optionally, filter by recommendation tags.
4. Under {{< ui >}}Choose Recipients{{< /ui >}}, add the recipients.
5. Click {{< ui >}}Create{{< /ui >}}.

To edit, pause, or delete a rule, click {{< ui >}}Notifications{{< /ui >}} and use the actions on the rule.

## Analyze warehouse queries

{{< callout url="#" btn_hidden="true" header="Preview" >}}
The Queries page is in Preview.
{{< /callout >}}

The Queries page shows the queries that run in your data warehouses. Use it to find failing and long-running queries, and to see which queries drive usage. It uses the query history that Datadog collects from your [Snowflake][4], [BigQuery][5], [Amazon Redshift][13], and [Databricks][6] integrations. Query history for [Amazon Athena][14] and [Microsoft Fabric Warehouse][15] is in Preview.

To open the Queries page, go to {{< ui >}}Data Observability{{< /ui >}} > {{< ui >}}Queries{{< /ui >}}. If more than one platform has query activity, select one from the platform selector.

The Queries page has these tabs:

- {{< ui >}}Overview{{< /ui >}}: Three sections of charts, all grouped by a field that you choose:
  - {{< ui >}}Total usage{{< /ui >}}
  - {{< ui >}}Failing queries{{< /ui >}}
  - {{< ui >}}Longest running queries{{< /ui >}}

  For Databricks, choose a view. The {{< ui >}}SQL Warehouses{{< /ui >}} view shows warehouse status, query volume, and queued queries. The {{< ui >}}Queries{{< /ui >}} view shows the query charts.
- {{< ui >}}Explore{{< /ui >}}: A searchable table of normalized queries, with facets to filter them. A normalized query groups runs of the same query that differ only in their literal values. For Snowflake, BigQuery, and Databricks, the {{< ui >}}Recommendations{{< /ui >}} column shows the number of active recommendations for each query.
- {{< ui >}}Recommendations{{< /ui >}}: A shortcut to Optimize for the selected platform, described in the [Review recommendations](#review-recommendations) section. Available for Snowflake, BigQuery, and Databricks.

Click a query in the {{< ui >}}Explore{{< /ui >}} tab to open its details. The details panel shows the SQL text, charts of the query's runs over time, its recommendations, and its individual runs. It also lists the query's {{< ui >}}Input Tables{{< /ui >}} and {{< ui >}}Output Tables{{< /ui >}}.

<!-- SCREENSHOT: Queries page, Explore tab with Snowflake selected and sample queries, with one query's details panel open, showing the tabs, the facets, the normalized query table, and the details panel with the SQL text, the runs chart, and the Input Tables and Output Tables lists. -->

Datadog skips Databricks queries whose text is redacted, so they don't appear on the Queries page. See [Grant access to query text][7].

### View the queries for a table

Tables from Snowflake, BigQuery, and Amazon Redshift have a {{< ui >}}Queries{{< /ui >}} tab in the [Data Catalog][16]. Select {{< ui >}}Reads{{< /ui >}} to see the queries that read from the table. Select {{< ui >}}Writes{{< /ui >}} to see the queries that write to it. Click {{< ui >}}View Query Explorer{{< /ui >}} to open these queries in the {{< ui >}}Explore{{< /ui >}} tab of the Queries page.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /data_observability/jobs_monitoring/
[2]: /data_observability/jobs_monitoring/databricks/
[3]: /cloud_cost_management/recommendations/
[4]: /data_observability/quality_monitoring/data_warehouses/snowflake/
[5]: /data_observability/quality_monitoring/data_warehouses/bigquery/
[6]: /data_observability/quality_monitoring/data_warehouses/databricks/
[7]: /data_observability/quality_monitoring/data_warehouses/databricks/#step-3---grant-access-to-query-text
[8]: /cloud_cost_management/setup/saas_costs/?tab=databricks#setup
[9]: /bits_ai/bits_code/
[10]: /bits_ai/bits_code/setup/
[11]: /source_code/
[12]: /account_management/billing/ai_credits/
[13]: /data_observability/quality_monitoring/data_warehouses/redshift/
[14]: /data_observability/quality_monitoring/data_lakes/amazon_athena/
[15]: /data_observability/quality_monitoring/data_warehouses/fabric/
[16]: /data_observability/data_catalog/
