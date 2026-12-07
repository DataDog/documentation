---
title: Oracle
description: "Connect Oracle to Datadog Data Observability to collect table and view metadata and run data quality monitors."
further_reading:
  - link: '/data_observability/'
    tag: 'Documentation'
    text: 'Data Observability Overview'
  - link: '/monitors/types/data_observability/'
    tag: 'Documentation'
    text: 'Data Observability Monitors'
  - link: '/database_monitoring/setup_oracle/'
    tag: 'Documentation'
    text: 'Database Monitoring for Oracle'
  - link: '/remote_configuration/'
    tag: 'Documentation'
    text: 'Remote Configuration'
---

## Overview

The Oracle integration for Datadog Data Observability collects metadata about schemas, tables, views, columns, indexes, and constraints. Use this metadata to find Oracle assets in the Data Observability catalog and create data quality monitors on your application data.

Oracle connects through the [Datadog Agent][1]. This page covers the setup for Data Observability. To also monitor database performance, see [Database Monitoring for Oracle][2].

## Prerequisites

Before you begin, prepare the following:

- An Oracle database running version 12.2 or later.
- Datadog Agent `<MINIMUM_AGENT_VERSION>` or later installed. See [Agent installation][1] for your platform.
- An Agent host that can reach the Oracle listener, on port 1521 by default, and send data to Datadog.
- The Oracle service name and administrator access to create a monitoring user and grant privileges.
- A Datadog API key and your Datadog site.
- [Remote Configuration][3] enabled for your organization, the Agent's API key, and the Agent.

Choose whether the Agent connects through a container database (CDB) root or directly to a pluggable database (PDB):

| Connection mode | Database user | Scope |
|---|---|---|
| CDB root | A common user, such as `C##DATADOG` | Collect metadata across accessible containers and run monitor queries in a target PDB. |
| Direct PDB | A user with privileges in that PDB, such as local user `DATADOG` | Collect metadata and run queries in that PDB. Configure a separate integration instance for each additional PDB service. |

Target containers must be open in `READ WRITE` or `READ ONLY` mode and must not be restricted.

<div class="alert alert-warning">Running custom queries may result in additional costs or fees assessed by Oracle.</div>

## Already using Database Monitoring?

Reuse the existing database user and Oracle connection settings:

1. Check the Agent version with `datadog-agent version`. If it is older than the [minimum required version](#prerequisites), [upgrade the Agent][11].
2. Apply the [dictionary-view grants](#grant-access-to-oracle-dictionary-views) and [application-data grants](#grant-access-to-monitored-data) below. Skip user creation if the monitoring user already exists. For a CDB-root connection, also check the common user's `CONTAINER_DATA` and `SET CONTAINER` grants.
3. Add both settings to the existing instance in `conf.d/oracle.d/conf.yaml`, preserving `dbm: true` and the connection settings:

   ```yaml
   collect_schemas:
     enabled: true
   data_observability:
     enabled: true
   ```

Confirm [Remote Configuration](#enable-remote-configuration) is enabled, then [restart the Agent and validate the configuration](#validate-the-configuration).

<!-- vale Datadog.headings = NO -->
## Enable Remote Configuration
<!-- vale Datadog.headings = YES -->

Data Observability uses [Remote Configuration][3] to deliver monitor queries to the Agent. Metadata collection runs independently: tables can appear in the catalog even if the Agent cannot receive monitor queries.

Confirm Remote Configuration is enabled in all three places:

1. **Your organization.** Enable it on the [Remote Configuration settings page][4]. This requires the `org_management` [permission][6].
2. **The Agent's API key.** On the [API Keys page][5], enable the Remote Configuration capability for the key the Agent uses. This requires the `api_keys_write` [permission][6].
3. **The Agent.** Merge the following settings into `datadog.yaml`, preserving existing API key and site values:

   ```yaml
   api_key: <DATADOG_API_KEY>
   site: <DATADOG_SITE>
   remote_configuration:
     enabled: true
   ```

For Docker, set `DD_REMOTE_CONFIGURATION_ENABLED=true`. For status descriptions and network requirements, see [Agent Remote Configuration status][7].

## Set up the Datadog database user

The Agent needs access to Oracle dictionary views for metadata collection and `SELECT` on application tables and views for monitor queries. A table can appear in the catalog even when the monitoring user cannot read its data.

The following user and grant statements apply to self-managed Oracle databases. For Amazon RDS, use the [managed-service grant mechanism](#amazon-rds-for-oracle).

### Create the monitoring user

Skip `CREATE USER` if the monitoring user already exists. Replace `<SECURE_PASSWORD>` with a unique password for the user.

{{< tabs >}}
{{% tab "CDB root" %}}

Connect as a database administrator to `CDB$ROOT` and create a common user:

```sql
CREATE USER C##DATADOG IDENTIFIED BY "<SECURE_PASSWORD>" CONTAINER=ALL;
ALTER USER C##DATADOG SET CONTAINER_DATA=ALL CONTAINER=CURRENT;
GRANT CREATE SESSION TO C##DATADOG CONTAINER=ALL;
GRANT SET CONTAINER TO C##DATADOG CONTAINER=ALL;
```

`CONTAINER_DATA=ALL` lets the common user see dictionary rows from accessible containers. `SET CONTAINER` with `CONTAINER=ALL` lets the monitoring session switch to a target PDB and return to the root.

{{% /tab %}}
{{% tab "Direct PDB" %}}

Connect as a database administrator to the target PDB service and create a local user:

```sql
CREATE USER DATADOG IDENTIFIED BY "<SECURE_PASSWORD>";
GRANT CREATE SESSION TO DATADOG;
```

A direct PDB connection does not require `SET CONTAINER` or `CONTAINER_DATA=ALL`.

{{% /tab %}}
{{< /tabs >}}

### Grant access to Oracle dictionary views

Apply the following grants as a database administrator. Replace `<MONITORING_USER>` with `C##DATADOG` for a CDB-root connection or `DATADOG` for a local PDB user.

- **CDB root:** Run the grants in `CDB$ROOT`. The dictionary-view grants are local to the root; the common user's `CONTAINER_DATA` setting controls visibility across containers.
- **Direct PDB:** Run the full grant list inside the target PDB, including when a common user connects directly to that PDB.

The `SELECT` grants support the Oracle check. The `READ` grants allow schema metadata collection:

```sql
GRANT SELECT ON SYS.V_$SESSION TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$DATABASE TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$CONTAINERS TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$SQLSTATS TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$INSTANCE TO <MONITORING_USER>;
GRANT SELECT ON SYS.DBA_FEATURE_USAGE_STATISTICS TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$SQL_PLAN_STATISTICS_ALL TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$PROCESS TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$CON_SYSMETRIC TO <MONITORING_USER>;
GRANT SELECT ON SYS.CDB_TABLESPACE_USAGE_METRICS TO <MONITORING_USER>;
GRANT SELECT ON SYS.CDB_TABLESPACES TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$SQLCOMMAND TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$DATAFILE TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$SYSMETRIC TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$SGAINFO TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$PDBS TO <MONITORING_USER>;
GRANT SELECT ON SYS.CDB_SERVICES TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$OSSTAT TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$PARAMETER TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$SQL TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$PGASTAT TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$ASM_DISKGROUP TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$RSRCMGRMETRIC TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$DATAGUARD_CONFIG TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$DATAGUARD_STATS TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$TRANSACTION TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$LOCKED_OBJECT TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$ACTIVE_SESSION_HISTORY TO <MONITORING_USER>;
GRANT SELECT ON SYS.V_$LOCK TO <MONITORING_USER>;
GRANT SELECT ON SYS.GV_$LOCK TO <MONITORING_USER>;
GRANT SELECT ON SYS.DBA_OBJECTS TO <MONITORING_USER>;
GRANT SELECT ON SYS.CDB_DATA_FILES TO <MONITORING_USER>;
GRANT SELECT ON SYS.DBA_DATA_FILES TO <MONITORING_USER>;
GRANT READ ON SYS.CDB_USERS TO <MONITORING_USER>;
GRANT READ ON SYS.CDB_TABLES TO <MONITORING_USER>;
GRANT READ ON SYS.CDB_OBJECT_TABLES TO <MONITORING_USER>;
GRANT READ ON SYS.CDB_TAB_COLS TO <MONITORING_USER>;
GRANT READ ON SYS.CDB_TAB_COMMENTS TO <MONITORING_USER>;
GRANT READ ON SYS.CDB_COL_COMMENTS TO <MONITORING_USER>;
GRANT READ ON SYS.CDB_INDEXES TO <MONITORING_USER>;
GRANT READ ON SYS.CDB_IND_COLUMNS TO <MONITORING_USER>;
GRANT READ ON SYS.CDB_CONSTRAINTS TO <MONITORING_USER>;
GRANT READ ON SYS.CDB_CONS_COLUMNS TO <MONITORING_USER>;
GRANT READ ON SYS.CDB_PART_TABLES TO <MONITORING_USER>;
GRANT READ ON SYS.CDB_PART_KEY_COLUMNS TO <MONITORING_USER>;
GRANT READ ON SYS.CDB_EXTERNAL_TABLES TO <MONITORING_USER>;
GRANT READ ON SYS.CDB_EXTERNAL_LOCATIONS TO <MONITORING_USER>;
GRANT READ ON SYS.CDB_MVIEWS TO <MONITORING_USER>;
GRANT READ ON SYS.CDB_VIEWS TO <MONITORING_USER>;
```

On Oracle 12.2 through 21c, also grant `READ` on `DBA_TAB_COLS` for column defaults and index expressions. For a CDB-root connection, run this in `CDB$ROOT`:

```sql
GRANT READ ON SYS.DBA_TAB_COLS TO C##DATADOG CONTAINER=ALL;
```

For a direct PDB connection, run this inside the PDB:

```sql
GRANT READ ON SYS.DBA_TAB_COLS TO <MONITORING_USER>;
```

Grant access to the following views only if they exist in the database. `CDB_BLOCKCHAIN_TABLES` is available starting with Oracle 19.10, and `CDB_IMMUTABLE_TABLES` starting with 19.11. Both are available on 21c and later:

```sql
GRANT READ ON SYS.CDB_BLOCKCHAIN_TABLES TO <MONITORING_USER>;
GRANT READ ON SYS.CDB_IMMUTABLE_TABLES TO <MONITORING_USER>;
```

### Grant access to monitored data

Connect as a database administrator or application object owner inside each target PDB. Grant `SELECT` on every table or view referenced by a monitor, including objects used in joins and subqueries:

```sql
GRANT SELECT ON APP.ORDERS TO <MONITORING_USER>;
GRANT SELECT ON APP.CUSTOMERS TO <MONITORING_USER>;
```

Replace `<MONITORING_USER>` with the common or local monitoring user, and replace `APP.ORDERS` and `APP.CUSTOMERS` with the objects to monitor. Repeat these grants in every target PDB and when you add monitors for additional objects. A grant in one PDB does not grant access in another.

Data quality queries do not require `INSERT`, `UPDATE`, `DELETE`, or `SELECT ANY TABLE` privileges. Dictionary access can expose metadata outside the application-data grants. Use [collection filters](#limit-catalog-collection) to limit which objects appear in the catalog.

<!-- vale Datadog.headings = NO -->
### Amazon RDS for Oracle
<!-- vale Datadog.headings = YES -->

Create a local monitoring user following the [RDS user setup instructions][8]. Use `rdsadmin.rdsadmin_util.grant_sys_object` for supported `SYS` objects instead of the direct grants above. For example:

```sql
EXEC rdsadmin.rdsadmin_util.grant_sys_object('CDB_USERS', 'DATADOG', 'SELECT', p_grant_option => false);
```

Apply the RDS grant mechanism to the required dictionary views, and grant application-table access separately.

<!-- vale Datadog.headings = NO -->
## Configure the Oracle integration
<!-- vale Datadog.headings = YES -->

The configuration files are at these locations:

| Platform | Agent configuration | Oracle configuration |
|---|---|---|
| Linux | `/etc/datadog-agent/datadog.yaml` | `/etc/datadog-agent/conf.d/oracle.d/conf.yaml` |
| Windows | `%ProgramData%\Datadog\datadog.yaml` | `%ProgramData%\Datadog\conf.d\oracle.d\conf.yaml` |
| Docker | Environment variables or a mounted Agent configuration | `/etc/datadog-agent/conf.d/oracle.d/conf.yaml` inside the container |

Add or update an instance in `oracle.d/conf.yaml`. Preserve existing connection and Database Monitoring settings. For the configuration reference, see the [sample Oracle configuration][9].

{{< tabs >}}
{{% tab "CDB root" %}}

Use a service that connects to `CDB$ROOT` and the common monitoring user:

```yaml
init_config:
instances:
  - server: <ORACLE_HOST>
    port: 1521
    service_name: <CDB_SERVICE_NAME>
    username: C##DATADOG
    password: '<SECURE_PASSWORD>'
    collect_schemas:
      enabled: true
    data_observability:
      enabled: true
```

{{% /tab %}}
{{% tab "Direct PDB" %}}

Use the target PDB service and a user with privileges in that PDB:

```yaml
init_config:
instances:
  - server: <ORACLE_HOST>
    port: 1521
    service_name: <PDB_SERVICE_NAME>
    username: DATADOG
    password: '<SECURE_PASSWORD>'
    collect_schemas:
      enabled: true
    data_observability:
      enabled: true
```

Add a separate instance for each additional PDB service, using that PDB's credentials and grants.

{{% /tab %}}
{{< /tabs >}}

Replace the host, service, and password placeholders. Set `port` to the Oracle listener port. To use `ENC[...]` password references, configure [Agent secrets management][10].

Keep both settings enabled:

- `collect_schemas.enabled` collects the metadata that populates the catalog. Schema collection is disabled by default on Oracle.
- `data_observability.enabled` enables monitor queries delivered through Remote Configuration.

`dbm: true` is optional for Data Observability. Keep it enabled if you also use Database Monitoring.

These examples use the built-in Oracle driver, which does not require Oracle Instant Client. For TNS aliases, external-client connections, and wallet or TLS options, see the [sample Oracle configuration][9]. Preserve existing wallet and TLS settings.

### Limit catalog collection

Merge filters into the instance's existing `collect_schemas` section. This example collects metadata for `ORDERS` and `CUSTOMERS` in the `APP` schema of `SALES_PDB`:

```yaml
collect_schemas:
  enabled: true
  include_databases:
    - '^SALES_PDB$'
  include_schemas:
    - '^APP$'
  include_tables:
    - '^(ORDERS|CUSTOMERS)$'
```

Filters use case-insensitive Oracle regular expressions:

| Options | Match against |
|---|---|
| `include_databases`, `exclude_databases` | Container name, such as `SALES_PDB`, rather than service name. |
| `include_schemas`, `exclude_schemas` | Schema owner. |
| `include_tables`, `exclude_tables` | Table and view names. |

Exclusions take precedence over inclusions. Without filters, collection includes visible schemas not maintained by Oracle. Filters control metadata collection; database grants control which application data a monitor can query.

### Collection interval and limits

The following settings are under `collect_schemas`:

| Setting | Default | Scope |
|---|---|---|
| `collection_interval` | `600` | Seconds between metadata collections. |
| `collect_views` | `true` | Collect ordinary views alongside tables. |
| `max_tables` | `300` | Tables per container, across selected schemas. |
| `max_views` | `1000` | Views per container. |
| `max_columns` | `50` | Columns per table or view. |
| `max_query_duration` | `60` | Seconds allowed for each metadata query. |

Increase the object and column limits if they omit metadata you need. Metadata collection and monitor queries use separate schedules.

### Validate the configuration

[Restart the Agent][12] after changing its configuration. Check the Agent version and the `oracle` check:

{{< tabs >}}
{{% tab "Linux" %}}

```shell
sudo systemctl restart datadog-agent
sudo datadog-agent version
sudo datadog-agent status
```

Check the Remote Configuration subscription in the Agent log:

```shell
sudo grep 'Subscribed to RC DO_QUERY_ACTIONS' /var/log/datadog/agent.log
```

{{% /tab %}}
{{% tab "Windows" %}}

Run in an elevated PowerShell prompt:

```powershell
Restart-Service datadogagent
& "$env:ProgramFiles\Datadog\Datadog Agent\bin\agent.exe" version
& "$env:ProgramFiles\Datadog\Datadog Agent\bin\agent.exe" status
```

Check the Remote Configuration subscription in the Agent log:

```powershell
Select-String -Path "$env:ProgramData\Datadog\logs\agent.log" -Pattern 'Subscribed to RC DO_QUERY_ACTIONS'
```

{{% /tab %}}
{{% tab "Docker" %}}

Replace `<AGENT_CONTAINER_NAME>` with the Agent container name, then restart the container after updating the mounted Oracle configuration:

```shell
docker restart <AGENT_CONTAINER_NAME>
docker exec <AGENT_CONTAINER_NAME> agent version
docker exec <AGENT_CONTAINER_NAME> agent status
```

Inspect the Agent log inside the container:

```shell
docker exec <AGENT_CONTAINER_NAME> grep 'Subscribed to RC DO_QUERY_ACTIONS' /var/log/datadog/agent.log
```

{{% /tab %}}
{{< /tabs >}}

Confirm the Agent meets the [minimum version requirement](#prerequisites) and the `oracle` check has a successful execution without connection or configuration errors.

In the status output, confirm the `Remote Configuration` section reports that the organization is enabled, the API key is authorized, and there is no error. For other statuses, see [Agent Remote Configuration status][7].

The subscription log confirms that the Agent subscribed to monitor updates. It does not confirm receipt of a monitor definition or successful query execution. Metadata and monitor queries run in the background, so also check the catalog, monitor results, and [Agent logs][13].

## Explore your table metadata

After a successful collection, open the [Data Observability catalog][14] and locate the Oracle database, schema, and table or view. The Agent collects metadata every 10 minutes by default.

If objects are missing, check dictionary visibility, container state, collection filters, and object limits as described in [Troubleshooting](#troubleshooting).

## Create data quality monitors

In the [Data Observability catalog][14], select a table or view, open the {{< ui >}}Monitors{{< /ui >}} tab, and click {{< ui >}}Add Monitor{{< /ui >}}. You can create:

- **Row count** monitors to detect changes in table or view volume.
- **Column-level monitors** for metrics such as nullness, uniqueness, cardinality, numeric distributions, and datetime-column freshness.
- **Custom SQL** monitors to track a metric returned by a read-only `SELECT` query.
- **Source-to-target monitors** to compare a metric between an Oracle asset and another source or target asset. See [Source to target monitors][18].

For monitor configuration and alert conditions, see [Data Observability monitors][15]. Select {{< ui >}}Scheduled{{< /ui >}} and configure the [monitor schedule][19]. Manual monitors do not run on Oracle. Table freshness monitors are not available; to track freshness, monitor a datetime column instead.

For a Custom SQL monitor, alias the numeric result as `"dd_value"`. For example:

```sql
SELECT COUNT(*) AS "dd_value"
FROM APP.ORDERS
```

Replace `APP.ORDERS` with the table to monitor. The quoted alias preserves lowercase `dd_value` in Oracle. Enter the query without a trailing semicolon. Additional result columns become groups. For result formatting and grouping, see [Custom SQL monitors][16].

Keep the monitoring user's `SELECT` grants in place for every referenced table or view. Queries run in the target container on the monitor's schedule, while the Agent is running. For details about query results sent to Datadog, see [Data sent to Datadog][17].

## Troubleshooting

### Check database access

Connect with SQL*Plus as the monitoring user, using the same service as the Agent. This command prompts for the password:

```shell
sqlplus 'C##DATADOG@//<ORACLE_HOST>:1521/<CDB_SERVICE_NAME>'
```

For a direct PDB connection, use `DATADOG` and `<PDB_SERVICE_NAME>` instead. Check the connected container and dictionary visibility:

```sql
SELECT SYS_CONTEXT('USERENV', 'CON_NAME') AS container_name FROM dual;
SELECT con_id, name, open_mode, restricted FROM v$containers;
SELECT con_id, username FROM cdb_users WHERE username = 'SYS';
SELECT con_id, owner, table_name
FROM cdb_tables
WHERE owner = 'APP' AND table_name = 'ORDERS';
```

Replace `APP` and `ORDERS` with a target schema and table. For CDB-root connections, the target PDB's `SYS` row must be visible in `CDB_USERS`. Check the common user's `CONTAINER_DATA` setting if it is missing.

For a CDB-root connection, switch into the target PDB before testing application-data access:

```sql
ALTER SESSION SET CONTAINER = SALES_PDB;
SELECT 1 FROM APP.ORDERS WHERE ROWNUM <= 1;
```

Replace `SALES_PDB` with the target PDB. For a direct PDB connection, run only the `SELECT`. A successful query with no returned rows is valid for an empty table.

### Missing metadata or monitor results

| Symptom | Checks |
|---|---|
| Tables or views do not appear | Confirm the [minimum Agent version](#prerequisites), `collect_schemas.enabled: true`, and `data_observability.enabled: true`. Check dictionary grants, container open/restricted state, and filters. |
| Some objects or columns are missing | Check `max_tables`, `max_views`, `max_columns`, and collection errors in the Agent log. |
| Tables appear but monitors have no results | Confirm `data_observability.enabled: true`, Remote Configuration at all three levels, and the monitor schedule. Check the Agent log for query failures. |
| `ORA-00942` or `ORA-01031` | Check dictionary grants and `SELECT` privileges on every object the monitor references. For root connections, check `SET CONTAINER` in both the root and target PDB. |
| `database ... is not reachable from this Oracle integration` | Confirm the monitor targets a container reachable through the configured service. A direct PDB instance cannot query another PDB. |

In the Agent log, look for `failed to collect schemas`, `data observability job failed`, and `Query failed for monitor_id=`. A successful foreground check does not establish that its background metadata collection or monitor queries succeeded.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /agent/
[2]: /database_monitoring/setup_oracle/
[3]: /remote_configuration/
[4]: https://app.datadoghq.com/organization-settings/remote-config
[5]: https://app.datadoghq.com/organization-settings/api-keys
[6]: /account_management/rbac/permissions/#permissions-list
[7]: /agent/guide/setup_remote_config/#agent-remote-configuration-status
[8]: /database_monitoring/setup_oracle/rds/#create-the-datadog-user
[9]: https://github.com/DataDog/datadog-agent/blob/main/cmd/agent/dist/conf.d/oracle.d/conf.yaml.example
[10]: /agent/configuration/secrets-management/
[11]: /agent/guide/upgrade_agent_fleet_automation/
[12]: /agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[13]: /agent/configuration/agent-log-files/
[14]: https://app.datadoghq.com/data-obs/catalog
[15]: /monitors/types/data_observability/
[16]: /monitors/types/data_observability/?tab=customsql#select-your-metric-type
[17]: /data_observability/quality_monitoring/#data-sent-to-datadog
[18]: /monitors/types/data_observability/#source-to-target-monitors
[19]: /monitors/types/data_observability/#monitor-schedule
