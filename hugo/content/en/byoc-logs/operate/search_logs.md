---
title: Search BYOC for Logs
description: Learn how to query and analyze your BYOC for Logs data in Datadog
further_reading:
- link: "/byoc-logs/ingest/"
  tag: "Documentation"
  text: "Ingest logs to BYOC for Logs"
- link: "/byoc-logs/operate/troubleshooting/"
  tag: "Documentation"
  text: "Troubleshooting BYOC for Logs"
- link: "/byoc-logs/guides/query_logs_with_ddsql/"
  tag: "Documentation"
  text: "Query BYOC for Logs with DDSQL in Notebooks"
- link: "/logs/explorer/search_syntax/"
  tag: "Documentation"
  text: "Log Search Syntax"
- link: "https://www.datadoghq.com/blog/byoc-cross-cluster-queries/"
  tag: "Blog"
  text: "Unify data across Datadog BYOC with cross-cluster queries for teams and AI agents"
aliases:
  - /cloudprem/operate/search_logs/
---

## Explore BYOC for Logs in Log Explorer

BYOC (Bring Your Own Cloud) for Logs index names follow this format:

```text
byoc--<cluster_id>--<index_name>
```

To search your BYOC for Logs indexes:

1. Go to the [Datadog Log Explorer][1].
2. On the left facet panel, under {{< ui >}}BYOC INDEXES{{< /ui >}}, select one or more indexes to search.

You can select a specific index to narrow your search, or select all indexes in a cluster to search across them.

You can also search a specific index from the search bar by using its qualified name. For example, to search the `application` index in `cluster-1`:

```text
index:byoc--cluster-1--application
```

## Search across BYOC for Logs clusters

Use Log Explorer, dashboards, log monitors, or the public Logs API to search across multiple BYOC for Logs clusters with a single query. Results from the selected clusters are combined.

### Use Log Explorer

In the [Log Explorer][1] search bar, prefix each cluster ID with `byoc--`. Group the IDs in parentheses after `index:`, separated by `OR`. For example:

```text
index:(byoc--cluster-1 OR byoc--cluster-2)
```

Replace `cluster-1` and `cluster-2` with your BYOC for Logs cluster IDs.

Matching logs from the selected clusters appear in a single list. Changes to search filters and the time range apply to all selected clusters.

### Use dashboards and log monitors

Enter a cross-cluster query, such as `index:(byoc--cluster-1 OR byoc--cluster-2)`, in the log search query of a [dashboard widget][3] or [log monitor][4].

- In dashboards, visualize logs across multiple BYOC for Logs clusters, such as tracking a service's errors across regions.
- In log monitors, alert on conditions that span multiple BYOC for Logs clusters.

### Use the Logs API

Send a request to the [Search logs endpoint][2] (`POST /api/v2/logs/events/search`). Set `filter.query` to a query that specifies multiple BYOC for Logs clusters. For example:

```json
{
  "filter": {
    "from": "now-15m",
    "to": "now",
    "query": "index:(byoc--cluster-1 OR byoc--cluster-2)"
  }
}
```

## Query BYOC for Logs with DDSQL

In [Datadog Notebooks][5], you can query BYOC for Logs indexes with [DDSQL][6] (Preview). Add a Logs data source cell named `app_logs` with a query such as `index:byoc--cluster-1--application`, then query the cell by name from a SQL analysis cell. For example:

```sql
SELECT service, COUNT(*) AS events
FROM app_logs
GROUP BY service
ORDER BY events DESC
```

For setup steps and more example queries, see [Query BYOC for Logs with DDSQL in Notebooks][7].

## Search limitations

You cannot query BYOC for Logs indexes alongside other Datadog log indexes. Additionally, Flex Logs is not supported with BYOC for Logs.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/logs
[2]: /api/latest/logs/#search-logs
[3]: /dashboards/widgets/
[4]: /monitors/types/log/
[5]: /notebooks/advanced_analysis/
[6]: /ddsql_reference/
[7]: /byoc-logs/guides/query_logs_with_ddsql/
