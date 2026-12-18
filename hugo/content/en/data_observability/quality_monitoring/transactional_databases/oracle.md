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

The Oracle integration for Datadog Data Observability collects table and view metadata. You can then create data quality monitors on your Oracle data.

Oracle connects through the [Datadog Agent][1]. This page covers only the configuration needed for Data Observability. To also monitor database performance, see [Database Monitoring for Oracle][2].

## Prerequisites

Before you begin, make sure you have:

- An Oracle database running version 12.2 or later.
- Datadog Agent `7.88.0` or later installed on a host that can reach Oracle. See [Agent installation][1] for your platform.
- Network access from the Agent to the Oracle listener (port 1521 by default) and to Datadog.
- The Oracle service name and administrator access to create a monitoring user and grant privileges.
- [Remote Configuration][3] enabled for your organization, the Agent's API key, and the Agent.

The Agent can connect to a container database (CDB) root, directly to a pluggable database (PDB), or to a non-CDB database. Target containers must be open in `READ WRITE` or `READ ONLY` mode and must not be restricted.

<div class="alert alert-warning">Running certain queries may result in additional costs or fees assessed by Oracle.</div>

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
   site: {{< region-param key="dd_site" >}}
   remote_configuration:
     enabled: true
   ```

For Docker, set `DD_REMOTE_CONFIGURATION_ENABLED=true`. For status descriptions and network requirements, see [Agent Remote Configuration status][7].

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

The common `CREATE SESSION` grant also allows direct logins to PDB services. For root-only logins, `CREATE SESSION` in the root is sufficient.

{{% /tab %}}
{{% tab "Direct PDB or non-CDB" %}}

Connect as a database administrator to the target PDB or non-CDB database and create a local user:

```sql
CREATE USER DATADOG IDENTIFIED BY "<SECURE_PASSWORD>";
GRANT CREATE SESSION TO DATADOG;
```

Direct PDB and non-CDB connections do not require `SET CONTAINER` or `CONTAINER_DATA`. Do not use `CONTAINER=ALL` for their grants.

{{% /tab %}}
{{< /tabs >}}

### Grant access to Oracle dictionary views

Apply the following grants as a database administrator. The examples use the common user `C##DATADOG`.

- **CDB root:** Run the grants in `CDB$ROOT`. The dictionary-view grants are local to the root; the common user's `CONTAINER_DATA` setting controls visibility across containers.
- **Direct PDB or non-CDB:** Run the full grant list inside the target database, including when a common user connects directly to a PDB. For a local user, replace `C##DATADOG` with `DATADOG` in the grants.

The `SELECT` grants support the Oracle check. The `READ` grants allow schema metadata collection:

```sql
GRANT SELECT ON SYS.V_$SESSION TO C##DATADOG;
GRANT SELECT ON SYS.V_$DATABASE TO C##DATADOG;
GRANT SELECT ON SYS.V_$CONTAINERS TO C##DATADOG;
GRANT SELECT ON SYS.V_$SQLSTATS TO C##DATADOG;
GRANT SELECT ON SYS.V_$INSTANCE TO C##DATADOG;
GRANT SELECT ON SYS.DBA_FEATURE_USAGE_STATISTICS TO C##DATADOG;
GRANT SELECT ON SYS.V_$SQL_PLAN_STATISTICS_ALL TO C##DATADOG;
GRANT SELECT ON SYS.V_$PROCESS TO C##DATADOG;
GRANT SELECT ON SYS.V_$CON_SYSMETRIC TO C##DATADOG;
GRANT SELECT ON SYS.CDB_TABLESPACE_USAGE_METRICS TO C##DATADOG;
GRANT SELECT ON SYS.CDB_TABLESPACES TO C##DATADOG;
GRANT SELECT ON SYS.V_$SQLCOMMAND TO C##DATADOG;
GRANT SELECT ON SYS.V_$DATAFILE TO C##DATADOG;
GRANT SELECT ON SYS.V_$SYSMETRIC TO C##DATADOG;
GRANT SELECT ON SYS.V_$SGAINFO TO C##DATADOG;
GRANT SELECT ON SYS.V_$PDBS TO C##DATADOG;
GRANT SELECT ON SYS.CDB_SERVICES TO C##DATADOG;
GRANT SELECT ON SYS.V_$OSSTAT TO C##DATADOG;
GRANT SELECT ON SYS.V_$PARAMETER TO C##DATADOG;
GRANT SELECT ON SYS.V_$SQL TO C##DATADOG;
GRANT SELECT ON SYS.V_$PGASTAT TO C##DATADOG;
GRANT SELECT ON SYS.V_$ASM_DISKGROUP TO C##DATADOG;
GRANT SELECT ON SYS.V_$RSRCMGRMETRIC TO C##DATADOG;
GRANT SELECT ON SYS.V_$DATAGUARD_CONFIG TO C##DATADOG;
GRANT SELECT ON SYS.V_$DATAGUARD_STATS TO C##DATADOG;
GRANT SELECT ON SYS.V_$TRANSACTION TO C##DATADOG;
GRANT SELECT ON SYS.V_$LOCKED_OBJECT TO C##DATADOG;
GRANT SELECT ON SYS.V_$ACTIVE_SESSION_HISTORY TO C##DATADOG;
GRANT SELECT ON SYS.V_$LOCK TO C##DATADOG;
GRANT SELECT ON SYS.GV_$LOCK TO C##DATADOG;
GRANT SELECT ON SYS.DBA_OBJECTS TO C##DATADOG;
GRANT SELECT ON SYS.CDB_DATA_FILES TO C##DATADOG;
GRANT SELECT ON SYS.DBA_DATA_FILES TO C##DATADOG;
GRANT READ ON SYS.CDB_USERS TO C##DATADOG;
GRANT READ ON SYS.CDB_TABLES TO C##DATADOG;
GRANT READ ON SYS.CDB_OBJECT_TABLES TO C##DATADOG;
GRANT READ ON SYS.CDB_TAB_COLS TO C##DATADOG;
GRANT READ ON SYS.CDB_TAB_COMMENTS TO C##DATADOG;
GRANT READ ON SYS.CDB_COL_COMMENTS TO C##DATADOG;
GRANT READ ON SYS.CDB_INDEXES TO C##DATADOG;
GRANT READ ON SYS.CDB_IND_COLUMNS TO C##DATADOG;
GRANT READ ON SYS.CDB_CONSTRAINTS TO C##DATADOG;
GRANT READ ON SYS.CDB_CONS_COLUMNS TO C##DATADOG;
GRANT READ ON SYS.CDB_PART_TABLES TO C##DATADOG;
GRANT READ ON SYS.CDB_PART_KEY_COLUMNS TO C##DATADOG;
GRANT READ ON SYS.CDB_EXTERNAL_TABLES TO C##DATADOG;
GRANT READ ON SYS.CDB_EXTERNAL_LOCATIONS TO C##DATADOG;
GRANT READ ON SYS.CDB_MVIEWS TO C##DATADOG;
GRANT READ ON SYS.CDB_VIEWS TO C##DATADOG;
```

On Oracle 12.2 through 21c, also grant `READ` on `DBA_TAB_COLS` for column defaults and index expressions. For a CDB-root connection, run this in `CDB$ROOT`:

```sql
GRANT READ ON SYS.DBA_TAB_COLS TO C##DATADOG CONTAINER=ALL;
```

For a direct PDB or non-CDB connection, run this inside the target database:

```sql
GRANT READ ON SYS.DBA_TAB_COLS TO DATADOG;
```

Grant access to the following views only if they exist in the database. `CDB_BLOCKCHAIN_TABLES` is available starting with Oracle 19.10, and `CDB_IMMUTABLE_TABLES` starting with 19.11. Both are available on 21c and later:

```sql
GRANT READ ON SYS.CDB_BLOCKCHAIN_TABLES TO C##DATADOG;
GRANT READ ON SYS.CDB_IMMUTABLE_TABLES TO C##DATADOG;
```

### Grant access to monitored data

Connect as a database administrator or application object owner inside each target PDB or non-CDB database. Grant `SELECT` on every table or view referenced by a monitor, including objects used in joins and subqueries.

For a common monitoring user:

```sql
GRANT SELECT ON APP.ORDERS TO C##DATADOG;
GRANT SELECT ON APP.CUSTOMERS TO C##DATADOG;
```

For a local monitoring user:

```sql
GRANT SELECT ON APP.ORDERS TO DATADOG;
GRANT SELECT ON APP.CUSTOMERS TO DATADOG;
```

Replace `APP.ORDERS` and `APP.CUSTOMERS` with the objects to monitor. Repeat these grants in every target PDB or non-CDB database and when you add monitors for additional objects. A grant in one database does not grant access in another.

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

Edit the Agent's `conf.d/oracle.d/conf.yaml` file and add an instance for the Oracle service you want to monitor. For all configuration options, see the [sample Oracle configuration][9].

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
{{% tab "Direct PDB or non-CDB" %}}

Use the target PDB or non-CDB database's service name and a user with privileges in that database:

```yaml
init_config:
instances:
  - server: <ORACLE_HOST>
    port: 1521
    service_name: <SERVICE_NAME>
    username: DATADOG
    password: '<SECURE_PASSWORD>'
    collect_schemas:
      enabled: true
    data_observability:
      enabled: true
```

Add a separate instance for each additional PDB or non-CDB database, using that database's service name, credentials, and grants.

{{% /tab %}}
{{< /tabs >}}

Replace the host, service, and password placeholders. Set `port` to the Oracle listener port. To use `ENC[...]` password references, configure [Agent secrets management][10].

Schema collection (`collect_schemas`) populates the catalog and is disabled by default on Oracle. Keep both `collect_schemas.enabled` and `data_observability.enabled` set to `true`. `dbm: true` is optional; keep it enabled if you also use Database Monitoring.

For Oracle driver requirements, see the [Database Monitoring setup guide for your hosting type][2]. Preserve existing wallet and TLS settings.

### Limit catalog collection

To collect only specific objects, merge filters into the instance's `collect_schemas` section. This example selects `ORDERS` and `CUSTOMERS` in the `APP` schema of `SALES_PDB`:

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

Filters use case-insensitive regular expressions. `include_databases` matches container names, `include_schemas` matches schema owners, and `include_tables` matches table and view names.

Use `exclude_databases`, `exclude_schemas`, and `exclude_tables` to exclude objects. Exclusions take precedence. Filters control metadata collection; application `SELECT` grants control which data a monitor can query.

[Restart the Agent][12] to apply the changes.

### Validate the configuration

Run the Agent [status command][18] and confirm the `oracle` check has a successful execution without connection or configuration errors. On Linux:

```shell
sudo datadog-agent status
```

Confirm the `Remote Configuration` section reports that the organization is enabled, the API key is authorized, and there is no error. For status descriptions, see [Agent Remote Configuration status][7].

Metadata collection and monitor queries run in the background. If results are missing, also check the [Agent logs][13].

## Explore your table metadata

The Agent collects schema metadata every 10 minutes by default. After the first successful collection, you can [view your Oracle tables and views][14] in the Data Observability catalog.

If objects do not appear, verify that:

1. The Agent status shows the `oracle` check reporting successfully.
2. Both `collect_schemas.enabled` and `data_observability.enabled` are `true` on the instance.
3. The monitoring user has the dictionary grants for the configured connection mode. For CDB-root connections, check `CONTAINER_DATA` and that the target PDB is open and unrestricted.
4. Collection filters and `collect_schemas.max_tables`, `max_views`, or `max_columns` do not omit the objects you expect.

## Create data quality monitors

After your tables appear in the catalog, you can [create Data Observability monitors][15] on them. Select a table, open the {{< ui >}}Monitors{{< /ui >}} tab, and click {{< ui >}}Add Monitor{{< /ui >}}. On Oracle, you can create:

- **Row count**: Alert on changes in table or view volume.
- **Column-level metrics**: Monitor column attributes such as null ratios, cardinalities, or distribution shifts.
- **Custom SQL**: Alert on a read-only `SELECT` query. Alias the numeric result as `dd_value`. Other result columns become groups, as described in [Custom SQL][16].

For example:

```sql
SELECT COUNT(*) AS "dd_value"
FROM APP.ORDERS
```

Replace `APP.ORDERS` with the table to monitor. The quoted alias preserves lowercase `dd_value` in Oracle. Enter the query without a trailing semicolon.

Table freshness monitors are not available for Oracle. To track freshness, create a freshness monitor on a datetime column.

Monitors run on the [schedule you configure][17]. Select {{< ui >}}Scheduled{{< /ui >}}; Manual monitors do not run on Oracle. Keep `SELECT` privileges on all referenced objects for the monitoring user.

## Known limitations

- The Data Observability catalog cannot distinguish Oracle objects whose qualified names differ only by letter case. For example, `APP.ORDERS` and `APP."orders"` in the same database cannot appear as separate assets.
- A table can appear in the catalog through dictionary access even if the monitoring user cannot query its data. Grant application `SELECT` privileges in each target PDB or non-CDB database.
- Tables can appear without monitor results if `data_observability.enabled` or Remote Configuration is disabled. Confirm both are enabled and check the Agent log for query errors.
- A direct PDB connection can monitor only that PDB. Configure a separate instance for each additional PDB service.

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
[17]: /monitors/types/data_observability/#monitor-schedule
[18]: /agent/configuration/agent-commands/#agent-status-and-information
