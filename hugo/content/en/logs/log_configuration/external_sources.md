---
title: External Sources
description: Connect tables from your own data platform to search them with Federated Logs.
further_reading:
- link: "/logs/explorer/federated_logs/"
  tag: "Documentation"
  text: "Search external sources with Federated Logs"
- link: "/observability_pipelines/destinations/databricks/"
  tag: "Documentation"
  text: "Send logs to Databricks with Observability Pipelines"
- link: "/integrations/clickhouse-open-source/"
  tag: "Documentation"
  text: "ClickHouse Open Source integration"
---

{{< callout url="https://www.datadoghq.com/product-preview/federated-search/" btn_hidden="false" header="Join the Preview!" >}}
Federated Logs is in Preview. Use this form to submit your request today.
{{< /callout >}}

## Overview

An external source is a table that contains logs in your own data platform, such as Databricks or ClickHouse. After you connect it, you can search it from Log Explorer with [Federated Logs][1], without ingesting the logs into Datadog.

## Prerequisites

- Access to the Federated Logs Preview. To request access, complete the [Preview form][2].
- The Logs Federated Query Write (`logs_federated_query_write`) permission, which lets you connect, edit, and delete sources. For more information, see [Role Based Access Control][3].

## Set up your source

{{< tabs >}}
{{% tab "Databricks" %}}

### Databricks prerequisites

- A [Databricks integration][1] account configured in Datadog. Note the application (client) ID of the service principal used by the integration.
- A Databricks table, registered in Unity Catalog, that contains your logs. You can load logs into the table with any tool, such as the [Observability Pipelines Databricks destination][2].

### Grant access to the service principal

Datadog runs queries with the Databricks SQL Statement Execution API, using the service principal of your Databricks integration. Use the service principal's application (client) ID, not its display name, for `<application_id>`.

1. In your Databricks workspace settings, open the service principal, go to the {{< ui >}}Configurations{{< /ui >}} tab, and select {{< ui >}}Databricks SQL access{{< /ui >}}. New service principals don't inherit this entitlement from the `users` group. For more information, see [Manage entitlements][3] in the Databricks documentation.
2. Give the service principal the `CAN USE` permission on the SQL warehouse configured in your Databricks integration. Datadog runs queries on this warehouse. `CAN MANAGE` is not required.
3. Grant read access to the table. In Databricks, open the {{< ui >}}SQL Editor{{< /ui >}} and run the following commands:

   ```sql
   GRANT USE CATALOG ON CATALOG <catalog_name> TO `<application_id>`;
   GRANT USE SCHEMA ON SCHEMA <catalog_name>.<schema_name> TO `<application_id>`;
   GRANT SELECT ON TABLE <catalog_name>.<schema_name>.<table_name> TO `<application_id>`;
   ```

The {{< ui >}}External Sources{{< /ui >}} page lists only the catalogs, schemas, and tables that the service principal has access to. Queries consume compute on your SQL warehouse.

### Supported column types

| Datadog field | Supported column types |
|---|---|
| Timestamp | `timestamp`, or `string` in ISO 8601 format |
| Unique identifier (`_id`) | `string` |
| Status | `string` |
| Message, Host, Service, Source | `string` |
| Tags | `array<string>`, with each element in `key:value` format |

Numeric timestamps, such as epoch values, are not supported.

### Source fields

When you [connect the source](#connect-a-source), select {{< ui >}}Databricks{{< /ui >}} as the source type and your integration account. Then select the catalog, schema, and table that contains your logs.

[1]: /integrations/databricks/
[2]: /observability_pipelines/destinations/databricks/
[3]: https://docs.databricks.com/aws/en/security/auth/entitlements
{{% /tab %}}
{{% tab "ClickHouse" %}}

### ClickHouse prerequisites

- A [ClickHouse Open Source integration][1] account configured in Datadog, with {{< ui >}}Allow Federated Logs to query this cluster{{< /ui >}} enabled. The integration works with self-managed ClickHouse clusters and with ClickHouse Cloud services.
- A ClickHouse table that contains your logs.

### Allow Datadog to reach your cluster

Datadog connects to the HTTPS interface of your ClickHouse cluster, at the URL configured in the integration account.

- The URL must use HTTPS, and its host must resolve to a public IP address. Datadog does not connect to private or internal addresses.
- If your cluster accepts connections only from known IP addresses, such as through a firewall or a ClickHouse Cloud IP access list, allow the IP ranges listed under `webhooks` in the [Datadog IP ranges][2] for your Datadog site. Datadog sends Federated Logs queries from these ranges.

### Create a ClickHouse user

Datadog runs queries as the user configured in the integration account. Datadog can read every row that this user has access to, so give it read access only to the tables that you want to search.

The user must also accept two settings that Datadog sends with every query:

- `max_execution_time`, which Datadog sets to 65 seconds. If the user has a maximum for this setting, it must be at least 65.
- `cancel_http_readonly_queries_on_client_close`, which stops a query in ClickHouse when Datadog stops waiting for it.

For example, the following commands create a read-only user that accepts both settings, and grant it read access to one table:

```sql
CREATE USER datadog_federated_logs IDENTIFIED WITH sha256_password BY '<password>'
  SETTINGS readonly = 1,
    max_execution_time = 60 MAX 120 CHANGEABLE_IN_READONLY,
    cancel_http_readonly_queries_on_client_close CHANGEABLE_IN_READONLY;
GRANT SELECT ON <database_name>.<table_name> TO datadog_federated_logs;
```

With `readonly = 1`, a user can't change any setting unless the setting is marked `CHANGEABLE_IN_READONLY`. If ClickHouse rejects either setting for this user, queries fail with ClickHouse error code 164 (`READONLY`) or 452 (`SETTING_CONSTRAINT_VIOLATION`).

The {{< ui >}}External Sources{{< /ui >}} page lists only the databases and tables that the user has access to. Queries consume resources on your ClickHouse cluster.

### Supported column types

| Datadog field | Supported column types |
|---|---|
| Timestamp | `DateTime`, `DateTime64` |
| Unique identifier (`_id`) | `String`, `FixedString(N)`, `Enum8`, `Enum16` |
| Status | `String`, `FixedString(N)`, `Enum8`, `Enum16` |
| Message, Host, Service, Source | `String`, `FixedString(N)`, `Enum8`, `Enum16` |
| Tags | `Array(String)`, with each element in `key:value` format |

`Nullable(...)` and `LowCardinality(...)` versions of these types are also supported. Timestamps stored as strings or numbers, and `Map`, `JSON`, and `Tuple` columns, are not supported.

### Source fields

When you [connect the source](#connect-a-source), select {{< ui >}}ClickHouse{{< /ui >}} as the source type and your integration account. Then select the database and table that contains your logs.

[1]: /integrations/clickhouse-open-source/
[2]: /api/latest/ip-ranges/
{{% /tab %}}
{{< /tabs >}}

## Schema mapping

When you connect a source, you map each Datadog field to a column of your table. Datadog reads each row of the table as one log.

| Datadog field | Required |
|---|---|
| Timestamp | Yes |
| Unique identifier (`_id`) | Yes |
| Status | Yes |
| Message, Host, Service, Source | No |
| Tags | No |

Only columns with a compatible type are listed for each field. For the supported column types, see the tab for your source in the [Set up your source](#set-up-your-source) section.

## Connect a source

1. Go to [{{< ui >}}Logs{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}} > {{< ui >}}External Sources{{< /ui >}}][4] and click {{< ui >}}Connect Source{{< /ui >}}.
2. On the {{< ui >}}Source{{< /ui >}} tab, select the source type and the table that contains your logs. The fields depend on the source. Click {{< ui >}}Next{{< /ui >}}.
3. On the {{< ui >}}Schema Mapping{{< /ui >}} tab, select the column to read each Datadog field from. See the [Schema mapping](#schema-mapping) section.
4. Click {{< ui >}}Save{{< /ui >}}.

You can connect multiple tables, each with its own schema mapping. After you save a source, you can edit only its schema mapping. To change the integration account or the table, delete the source and connect it again.

To search an external source, see [Federated Logs][1].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /logs/explorer/federated_logs/
[2]: https://www.datadoghq.com/product-preview/federated-search/
[3]: /account_management/rbac/
[4]: https://app.datadoghq.com/logs/external-sources
