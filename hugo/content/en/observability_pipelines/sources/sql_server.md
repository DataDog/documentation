---
title: SQL Server Source
description: Learn how to use the Microsoft SQL Server source in a logs pipeline.
disable_toc: false
products:
- name: Logs
  icon: logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
---

{{< product-availability >}}

## Overview

{{< callout url="#" btn_hidden="true" header="Join the Preview!" >}}
The Microsoft SQL Server source is in Preview. Contact your account manager to request access.
{{< /callout >}}

{{% observability_pipelines/database_source/overview source="SQL Server" %}}

### When to use this source

{{% observability_pipelines/database_source/when_to_use source="SQL Server" %}}

## How the Worker runs queries

{{% observability_pipelines/database_source/query_types %}}

### Incremental queries

For incremental querying, SQL queries must include the following so that results are consistent:

- A `WHERE <incremental_column> <operation> <placeholder>` clause so that the SQL Server source can replace `placeholder` with the [checkpoint value](#checkpoint-values) during each scheduled run, and retrieve the latest results.
  - `incremental_column`: A column with incremental values. This value must be the same as the column value set in the SQL Server source configuration.
  - `operation`: Enter `>`, `<`, `>=`, or `<=` based on your use case.
  - `placeholder`: Enter `@P1`.
- An `ORDER BY <incremental_column>` clause so that the database returns the rows in the expected order for the SQL Server source to retrieve the latest values.

For example, the following query uses all the options:

```sql
SELECT TOP 500 * FROM orders WHERE order_id > @P1 ORDER BY order_id;
```

If the last checkpoint value is `7`, this query retrieves all rows where the `order_id` column's value is greater than `7`.

**Notes**:

- The query must use `@P1` exactly once.
- Compare `@P1` directly with the incremental column, such as `WHERE order_id > @P1`. If you wrap `@P1` in an expression such as `COALESCE(@P1, 0)`, the query fails because SQL Server can't determine the parameter's data type.
- Other named parameters, such as `@region`, aren't supported.

#### Incremental columns

The Worker uses incremental columns to track the progress of each query. The following column types are supported for incremental querying:

- `tinyint`, `smallint`, `int`, `bigint`
- `decimal`, `numeric`, `float`, `real`
- `char`, `varchar`, `nchar`, `nvarchar`
- `date`, `smalldatetime`, `datetime`, `datetime2`, `datetimeoffset`
- `rowversion` (`timestamp` is SQL Server's older name for this type)
    - The starting [checkpoint value](#checkpoint-values) must be a non-negative whole number, such as `0`, and not a hex value such as `0x00000000000007D1`.
    - `rowversion` values appear as integers in logs. When a row is updated, it gets a new `rowversion`, so the Worker sends the row again.

Datadog recommends using a unique incremental identifier, such as a `bigint IDENTITY` or `rowversion` column, for the incremental column. If you use an identifier that is not unique, such as a timestamp, there could be:

- Data loss if you use strict operators, such as `>` or `<`, in your query.
- Duplicated data if you use inclusive operators, such as `>=`.

**Note**: The Worker stores the checkpoint as a floating-point number. Integer values larger than 2<sup>53</sup> and decimal values with more than 15 significant digits can lose precision. If precision is lost, the Worker might resend or skip rows.

#### Checkpoint values

Each incremental query has its own checkpoint, which records the last incremental column value the Worker sent. While the query runs, the Worker updates the checkpoint after sending each set of up to 1,000 rows. If a run fails or times out midway, the next run resumes after the last rows the Worker sent.

The Worker saves checkpoint values in its data directory every 5 seconds and when it stops. The data directory is set by `DD_OP_DATA_DIR` and defaults to `/var/lib/observability-pipelines-worker`. After the Worker restarts or the pipeline is updated, each query resumes from its saved checkpoint value instead of its starting checkpoint value. After an unexpected shutdown or a crash, the Worker resumes from the saved checkpoint.

**Notes**:

- A query restarts from its starting checkpoint value if you rename it or change its incremental column or starting checkpoint value. When you remove a query, its saved checkpoint value is deleted.
- If the Worker cannot write to its data directory, it keeps checkpoint values in memory only and logs this warning: `Cannot store checkpoints in the data directory, keeping them in memory.`
- On Kubernetes, checkpoint values persist after a pod is rescheduled only if the data directory is on a persistent volume. To enable persistent volumes, set `persistence.enabled: true` in the Observability Pipelines Helm chart. See the [Persistence and pod scheduling][8] section of the Install the Worker page for more information.

### Multiple queries

The queries of a SQL Server source run in parallel, each on its own schedule, and share one pool of database connections:

- By default, the pool has one connection per query, up to 50 connections.
- To limit the load on your database, set the {{< ui >}}Max connections{{< /ui >}} field to a value from 1 to 50. See the [Setup](#setup) section for more information.
- If more queries run at the same time than there are connections, a query waits up to 5 minutes (the query timeout) for a free connection.
- A SQL Server source can run up to 1,000 queries.

## Prerequisites

Before you configure the SQL Server source, complete the following prerequisites so that Observability Pipelines can validate credentials, connectivity, and queries before using them. Use a tool external to Observability Pipelines, such as SQL Server Management Studio (SSMS) or a third-party tool, to complete these steps. See the [External tools for validating queries](#external-tools-for-validating-queries) section for recommended tools.

1. [Create a database role and user](#create-a-database-role-and-user).
1. [Validate the connection string](#validate-the-connection-string).
1. [Write, validate, and test SQL queries](#write-validate-and-test-sql-queries).
1. [Store the SQL queries in local files](#store-the-sql-queries-in-local-files).

### Create a database role and user

1. Create a database [role][4] for log collection, if you don't already have one. The role must:
    - Have read-only access, with no permissions to modify or write data.
    - Have permission to execute the target queries used for log collection.
    - Be scoped to only the databases, schemas, and tables required for your log collection.

    For example, the following statements create a role with read access to the `dbo` schema:

    ```sql
    CREATE ROLE opw_reader;
    GRANT SELECT ON SCHEMA::dbo TO opw_reader;
    ```
1. Create a database user for the Worker:
    - **SQL Server authentication**: Create a login and a database user that is a member of the role. For on-premises SQL Server, the server must use SQL Server and Windows Authentication mode.
    - **Microsoft Entra ID**: The server must have a Microsoft Entra admin. Create a database user for the Microsoft Entra identity:

        ```sql
        CREATE USER [<identity>] FROM EXTERNAL PROVIDER;
        ```
1. Add the user to the role:

    ```sql
    ALTER ROLE opw_reader ADD MEMBER <user>;
    ```

### Validate the connection string

The connection string must:

- Be able to authenticate using the user from the [Create a database role and user](#create-a-database-role-and-user) step.
- Be able to successfully connect to the database from the environment in which the Observability Pipelines Worker runs.
    - The Worker host must be able to reach the server's TCP port, which is `1433` by default. For Azure SQL Database, add a server firewall rule or use a private endpoint.
- Be an [ADO.NET connection string][3], such as `Server=myServerAddress;Database=myDataBase;User Id=myUsername;Password=myPassword;Encrypt=True;TrustServerCertificate=False;`.
- Use the correct server, port, database name, and authentication mechanism.
- Be tested before you configure it in Observability Pipelines, to avoid runtime failures.

**Note**: Encryption is enabled by default, so the Worker host must trust the server's TLS certificate. If the host doesn't trust the certificate, set `Server Certificate` in the connection string to the path of the server's certificate. For testing only, you can set `TrustServerCertificate=True` instead. See [Supported ADO.NET connection string fields](#supported-adonet-connection-string-fields) for more information.

### Write, validate, and test SQL queries

Write and test your SQL queries. Before you configure your queries in Observability Pipelines, validate them with an [external tool](#external-tools-for-validating-queries). [Store the SQL queries in local files](#store-the-sql-queries-in-local-files) for the Worker to execute.

**Notes**:

- The Worker executes only read-only queries: `SELECT` and `SELECT DISTINCT` statements and common table expressions (`WITH ... SELECT`). Queries that modify data, such as `INSERT`, `UPDATE`, `DELETE`, and DDL statements, are rejected.
- Parameterized queries are supported for incremental execution. See [Incremental queries](#incremental-queries) for more information.
- Verify that each query runs successfully using the read-only role and returns the expected schema.
- For incremental queries, Datadog recommends indexing the incremental column. Without an index, SQL Server scans the whole table on each run, which takes longer and adds load on the database as the table grows.

#### External tools for validating queries

Datadog recommends these tools for validating and testing queries:

- Third-party tools:
  - DBeaver
  - DataGrip
  - TablePlus
  - DbVisualizer
- Native SQL Server tool: SQL Server Management Studio (SSMS)

### Store the SQL queries in local files

Store each SQL query that the Worker executes in its own local file.

**Notes**:

- Each SQL query file must contain only one statement, with at most one trailing semicolon (`;`).
- The files must be owned by the `observability-pipelines-worker` group and `observability-pipelines-worker` user, or at least readable by the group or user.
- The files must be in the configuration data directory, which is `/var/lib/observability-pipelines-worker/config/` by default. See [Advanced Worker Configurations][2] for more information.

## Setup

<div class="alert alert-danger">For Secrets Management: Only enter the identifiers for the ADO.NET connection string and, if applicable, the Azure authentication client secret and certificate password. Do <b>not</b> enter the actual values.</div>

Complete the [prerequisite steps](#prerequisites) first. Then, set up the SQL Server source and its environment variables when you [set up a pipeline][1]. The instructions in this section are for setting up the source in the UI.

After you select the SQL Server source in the pipeline UI:

1. Enter the identifier for your ADO.NET connection string. If you leave the field blank, the [default](#secret-defaults) is used.
    - See [Supported ADO.NET connection string fields](#supported-adonet-connection-string-fields) for more information.
    - If you have multiple database sources in the pipeline, each source must use a unique identifier. See [Using multiple database sources in a pipeline](#using-multiple-database-sources-in-a-pipeline) for more information.
1. In the {{< ui >}}Authentication{{< /ui >}} dropdown menu, select {{< ui >}}SQL Server authentication{{< /ui >}} or {{< ui >}}Microsoft Entra ID{{< /ui >}}. If you select:
    - {{< ui >}}SQL Server authentication{{< /ui >}}: Your connection string must contain a username and password.
    - {{< ui >}}Microsoft Entra ID{{< /ui >}}: Select the Azure authentication method for the Worker to use and enter its credentials. See [Microsoft Entra ID authentication](#microsoft-entra-id-authentication) for the fields that each method requires.
        - **Note**: The connection string must not contain `User ID` or `Password`. Otherwise, the source fails with the error `MSSQL auth strategy entra_id authenticates with the Azure credential: remove User ID and Password from the connection string`.
1. Set the parameters of each SQL query.
    1. Enter the name of your query. Query names must be unique within each SQL Server source. They can be up to 64 characters and contain only letters, numbers, underscores (`_`), and hyphens (`-`).
    1. Enter the path to the local file containing the validated SQL query.
        - **Note**: File paths are relative to the configuration data directory. For example, if the SQL file path is `/var/lib/observability-pipelines-worker/config/db_queries/query.sql`, enter the path `db_queries/query.sql`.
    1. Select your query type ({{< ui >}}Batch{{< /ui >}} or {{< ui >}}Incremental{{< /ui >}}). See [How the Worker runs queries](#how-the-worker-runs-queries) for more information.
        - For {{< ui >}}Incremental{{< /ui >}}:
            1. Define the [incremental column](#incremental-columns).
            1. Set the starting [checkpoint value](#checkpoint-values). For example, `2000-01-01T00:00:00` for a timestamp column.
    1. Define your query scheduling using cron syntax. These are cron syntax examples for different query schedules:
        | Query schedule             | Cron expression |
        |----------------------------|-----------------|
        | At minute 17 of every hour | `17 */1 * * *`  |
        | At minute 45 of every hour | `45 * * * *`    |
        | Every minute               | `*/1 * * * *`   |
        | Daily at 08:00             | `0 8 * * *`     |
    1. Click {{< ui >}}Add query{{< /ui >}} to add another query. See the [Multiple queries](#multiple-queries) section for more information.
1. (Optional) In the {{< ui >}}Max connections{{< /ui >}} field, enter the maximum number of concurrent connections the Worker can open to the database. If you leave it blank, the source uses one connection per query, up to 50. See the [Multiple queries](#multiple-queries) section for more information.

{{< img src="observability_pipelines/sources/sql_server_source_config.png" alt="The SQL Server source settings with the connection string, authentication, incremental query, and max connections fields." style="width:50%;" >}}

{{% observability_pipelines/secrets_env_var_note %}}

### Supported ADO.NET connection string fields

The Worker supports the following fields for the ADO.NET connection string:

| Field                      | Synonyms                                       | Notes                                                                                         |
|----------------------------|------------------------------------------------|-----------------------------------------------------------------------------------------------|
| `Data Source`              | `Server`, `Address`, `Addr`, `Network Address` | Required. Use `host`, `host,port`, or `tcp:host,port`. The port defaults to `1433`.           |
| `Initial Catalog`          | `Database`                                     |                                                                                               |
| `User ID`                  | `UID`, `User`                                  | Required for SQL Server authentication. Must not be set for Microsoft Entra ID.               |
| `Password`                 | `PWD`                                          | Required for SQL Server authentication. Must not be set for Microsoft Entra ID.               |
| `Encrypt`                  |                                                | `mandatory` (default; also `true` or `yes`), `optional` (also `false` or `no`), or `strict` (TDS 8.0). |
| `Trust Server Certificate` | `TrustServerCertificate`                       | Defaults to `false`. Ignored when `Encrypt` is `strict`.                                      |
| `Host Name In Certificate` | `HostNameInCertificate`                        |                                                                                               |
| `Server Certificate`       | `ServerCertificate`                            | Path to the server's certificate file.                                                        |
| `Application Name`         | `App`                                          | Defaults to `Datadog Observability Pipelines Worker`.                                         |
| `Application Intent`       | `ApplicationIntent`                            | `ReadWrite` (default) or `ReadOnly`.                                                          |
| `Multi Subnet Failover`    | `MultiSubnetFailover`                          | Defaults to `false`.                                                                          |
| `Workstation ID`           | `WSID`                                         |                                                                                               |
| `Packet Size`              |                                                | In bytes.                                                                                     |

You can usually use a connection string from the Azure portal as is.

The Worker logs a warning and ignores the following connection string fields:
- Fields it doesn't recognize, such as `Persist Security Info` or `MultipleActiveResultSets`.
- Fields whose values the Worker takes from the source settings. These include `Connect Timeout`, `Connection Timeout`, `Timeout`, `Command Timeout`, `Pooling`, `Min Pool Size`, `Max Pool Size`, `Authentication`, `Integrated Security`, and `Trusted_Connection`.
  - In the source settings, use {{< ui >}}Max connections{{< /ui >}} to set the connection pool size and the {{< ui >}}Authentication{{< /ui >}} dropdown to select the authentication method. See [Setup](#setup) for more information.

The Worker returns an error if the connection string contains an invalid value for `Encrypt`, `Trust Server Certificate`, `Application Intent`, `Multi Subnet Failover`, or `Packet Size`.

### Microsoft Entra ID authentication

The credential fields for Microsoft Entra ID authentication depend on the Azure authentication method you select.

{{% collapse-content title="Azure CLI" level="h4" expanded=false id="azure-cli" %}}

The Azure CLI authentication method uses the credentials of the account signed in to the [Azure CLI][9] on the host where the Worker runs. No additional fields are required.

{{% /collapse-content %}}

{{% collapse-content title="Client certificate" level="h4" expanded=false id="client-certificate" %}}

The client certificate authentication method uses a [Microsoft Entra application (service principal)][10] client ID and certificate. Configure the following fields:

- **Client ID**: Enter the client ID of your Microsoft Entra application.
- **Tenant ID**: Enter your Microsoft Entra tenant ID.
- **Certificate Path**: Enter the path to the PKCS12 certificate file (`.pfx`) that contains the RSA private key, such as `path/to/certificate.pfx`.
- (Optional) **Certificate Password**: If the certificate is password protected, enter the identifier that references the certificate password. Do **not** enter the actual value. If you leave the field blank, the [default](#secret-defaults) is used.

{{% /collapse-content %}}

{{% collapse-content title="Client secret" level="h4" expanded=false id="client-secret" %}}

The client secret authentication method uses a [Microsoft Entra application (service principal)][10] client ID and client secret. Configure the following fields:

- **Client ID**: Enter the client ID of your Microsoft Entra application.
- **Tenant ID**: Enter your Microsoft Entra tenant ID.
- **Client Secret**: Enter the identifier that references the client secret of your Microsoft Entra application. Do **not** enter the actual value. If you leave the field blank, the [default](#secret-defaults) is used.

{{% /collapse-content %}}

{{% collapse-content title="Managed identity" level="h4" expanded=false id="managed-identity" %}}

The managed identity authentication method uses an [Azure managed identity][11] assigned to the resource where the Worker runs. Configure the following fields:

- (Optional) **User-Assigned Managed Identity ID**: Enter the ID of the user-assigned managed identity to use. If you leave the field blank, the system-assigned managed identity is used.
- (Optional) **User-Assigned Managed Identity ID Type**: Select the type of ID you entered for the user-assigned managed identity: **Client ID**, **Object ID**, or **Resource ID**. The default is **Client ID**.

{{% /collapse-content %}}

{{% collapse-content title="Managed identity (client assertion)" level="h4" expanded=false id="managed-identity-client-assertion" %}}

The managed identity (client assertion) authentication method uses a managed identity to get a client assertion. The client assertion is exchanged for an access token for the target application. Configure the following fields:

- **Client Assertion Client ID**: Enter the client ID of the target application.
- **Client Assertion Tenant ID**: Enter the tenant ID of the target application.
- (Optional) **User-Assigned Managed Identity ID**: Enter the ID of the user-assigned managed identity to use. If you leave the field blank, the system-assigned managed identity is used.
- (Optional) **User-Assigned Managed Identity ID Type**: Select the type of ID you entered for the user-assigned managed identity: **Client ID**, **Object ID**, or **Resource ID**. The default is **Client ID**.

{{% /collapse-content %}}

{{% collapse-content title="Workload identity" level="h4" expanded=false id="workload-identity" %}}

The workload identity authentication method uses a [Microsoft Entra Workload ID][12] federated token, such as a Kubernetes service account token, to authenticate. Configure the following fields:

- (Optional) **Client ID**: Enter the client ID of your Microsoft Entra application or managed identity. If you leave the field blank, the `AZURE_CLIENT_ID` environment variable is used.
- (Optional) **Tenant ID**: Enter your Microsoft Entra tenant ID. If you leave the field blank, the `AZURE_TENANT_ID` environment variable is used.
- (Optional) **Token File Path**: Enter the path to the file containing the Kubernetes service account token, such as `/var/run/secrets/azure/tokens/azure-identity-token`. If you leave the field blank, the `AZURE_FEDERATED_TOKEN_FILE` environment variable is used.

{{% /collapse-content %}}

## Using multiple database sources in a pipeline

You can add multiple SQL Server sources or other database sources to a pipeline. Each database source must use a unique identifier for its connection string. If two database sources use the same identifier, or both use the default `SOURCE_DATABASE_CONNECTION_STRING` identifier, they use the same connection string.

For each database source, enter a different identifier in the connection string field. Then, store each connection string under its own identifier:

- **Secrets Management**: Store each connection string in your secrets manager with the identifier you entered, such as `SQLSERVER_ORDERS_CONNECTION_STRING` and `SQLSERVER_BILLING_CONNECTION_STRING`.
- **Environment variables**: Set an environment variable for each connection string. The environment variable is the identifier you entered prepended with `DD_OP_`. For example, if you entered `SQLSERVER_ORDERS_CONNECTION_STRING` and `SQLSERVER_BILLING_CONNECTION_STRING` as the identifiers, set these environment variables:

  ```
  DD_OP_SQLSERVER_ORDERS_CONNECTION_STRING=Server=orders-db.example.com;Database=orders;User Id=myUsername;Password=myPassword;Encrypt=True;TrustServerCertificate=False;
  DD_OP_SQLSERVER_BILLING_CONNECTION_STRING=Server=billing-db.example.com;Database=billing;User Id=myUsername;Password=myPassword;Encrypt=True;TrustServerCertificate=False;
  ```

If your SQL Server sources use different Microsoft Entra ID credentials, also use a unique identifier for each source's client secret or certificate password. Otherwise, the sources use the same client secret or certificate password.

## Secret defaults

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "Secrets Management" %}}

- ADO.NET connection string identifier:
	- References the ADO.NET connection string that contains the necessary parameters, such as the host, port, database name, and credentials, to connect to a database.
	- The default identifier is `SOURCE_DATABASE_CONNECTION_STRING`.
- Azure client certificate password identifier for the [client certificate](#client-certificate) authentication method:
	- References the password for the PKCS12 certificate file if the certificate is password protected.
	- The default identifier is `SOURCE_DATABASE_CERTIFICATE_PASSWORD`.
- Azure client secret identifier for the [client secret](#client-secret) authentication method:
	- References the client secret of your Microsoft Entra application.
	- The default identifier is `SOURCE_DATABASE_CLIENT_SECRET`.

{{% /tab %}}

{{% tab "Environment Variables" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/sql_server %}}

{{% /tab %}}
{{< /tabs >}}

## Limits and requirements

### Worker and pipelines

#### Single-node execution requirements

- Observability Pipelines Workers are deployed in a share-nothing architecture.
- Datadog recommends deploying pipelines using the SQL Server source on one Worker node only. Otherwise, you run the risk of pulling duplicate data across multiple Workers.

### Manage credentials and IAM externally

Database users, roles, and permissions must be created and managed outside of Datadog.

## Health metrics

For [component metrics][5] and [source buffer metrics][6] emitted by all sources, see the [Pipelines Usage Metrics][7] documentation. To filter or group by database source metrics, use the tag `component_type:database`.

### Checkpoint metrics

The SQL Server source also emits these metrics for each incremental query and tags them with `query_name`.

`pipelines.database_checkpoint_value`
: The latest checkpoint value. The Worker emits this metric only when the incremental column contains numbers or timestamps. Timestamps are reported in Unix seconds.

`pipelines.database_checkpoint_last_updated_timestamp_seconds`
: When the checkpoint value was last updated, in Unix seconds.

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/
[3]: https://learn.microsoft.com/en-us/dotnet/framework/data/adonet/connection-string-syntax
[4]: https://learn.microsoft.com/en-us/sql/t-sql/statements/create-role-transact-sql
[5]: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[6]: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#source-buffer-metrics
[7]: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[8]: /observability_pipelines/configuration/install_the_worker/?platform=kubernetes#persistence-and-pod-scheduling
[9]: https://learn.microsoft.com/en-us/cli/azure/authenticate-azure-cli
[10]: https://learn.microsoft.com/en-us/entra/identity-platform/app-objects-and-service-principals
[11]: https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview
[12]: https://learn.microsoft.com/en-us/entra/workload-id/workload-identities-overview
