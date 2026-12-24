---
title: Troubleshooting DBM Setup for SQL Server
description: Troubleshoot Database Monitoring setup for SQL Server
---

This page details common issues with setting up and using Database Monitoring with SQL Server, and how to resolve them. Datadog recommends staying on the latest stable Agent version and adhering to the latest [setup documentation][1], as it can change with Agent version releases.

## Validate your setup with the Agent diagnose command {#agent-diagnose}

Starting with Agent v7.81.0, the SQL Server integration validates your setup through the Agent [diagnose command][15]. For each configured instance, the command checks whether:

- The Agent can connect to SQL Server
- The configured ODBC driver is installed
- The SQL Server version is supported
- The Agent has the permissions that Database Monitoring requires, including `VIEW SERVER STATE`, `CONNECT ANY DATABASE`, `VIEW ANY DEFINITION`, access to each monitored database, and `SELECT` on `msdb`

Run the `check-datadog` diagnose suite:

{{< tabs >}}
{{% tab "Windows" %}}

From an elevated PowerShell prompt:

```powershell
& "$env:ProgramFiles\Datadog\Datadog Agent\bin\agent.exe" diagnose --include check-datadog
```

{{% /tab %}}
{{% tab "Linux" %}}

```shell
sudo datadog-agent diagnose --include check-datadog
```

{{% /tab %}}
{{< /tabs >}}

By default, the command runs the diagnostics inside the running Agent service, as the Agent's service account. The `agent.exe check sqlserver` command connects as the logged-in user instead, so the diagnose command is the recommended way to test Windows Authentication. For Windows Authentication setup, see the [Login Failed for user](#login-failed-for-user) section.

**Note**: If the command cannot reach the Agent service, it prints `Error running diagnose in Agent process` and runs the diagnostics as the current user. The `--local` flag also runs them as the current user. In both cases, the results do not reflect the Agent service account's access.

## Diagnosing common connection issues {#common-connection-issues}

### SQL Server unable to connect 'Login Failed for user' {#login-failed-for-user}

There are two ways that the agent can connect to a SQL Server instance:

1. [Windows Authentication][2] (only available on Windows hosts)

2. [SQL Server Authentication][3]

Windows authentication is the default authentication mode, and is more secure than SQL Server Auth. By using Windows Authentication, Windows groups can be created at the domain level, and a login can be created on SQL Server for the entire group. In order to use windows authentication you should:

1. Use the service account created at time of [agent install][4], and make sure this account has the proper access to SQL Server.

2. Set `connection_string: "Trusted_Connection=yes"` and omit the `username` and `password` fields. The `Trusted_Connection=yes` connection attribute instructs the OLE DB Driver for SQL Server to use Windows Authentication for login validation.

SQL Server authentication is not based on Windows user accounts, and are instead created in the instance and stored in SQL Server itself. SQL auth requires setting the `username` and `password` in the SQL Server instance config to connect.

If you are getting a login error connecting, it is important to verify you can log into the instance as the datadog agent user first. An easy way to do this is via a cmd line utility such as `sqlcmd`.

For example:

```bash
# this example uses SQL Authentication
sqlcmd -S <INSTANCE_ENDPOINT> -U datadog -P <DATADOG_PASSWORD> -d master

# this example uses Windows Authentication
# Run this command in powershell via selecting the `run as user...` option to run as the ddagentuser
sqlcmd -S <INSTANCE_ENDPOINT> -d master -E
```

If the `datadog` user is unable to log in to the SQL Server instance, verify that the user exists. Then verify that it has the permissions listed in the [setup documentation][1]. To test the connection and permissions as the Agent's service account, run the Agent diagnose command described in the [Validate your setup with the Agent diagnose command](#agent-diagnose) section. Windows Authentication is supported when the Agent connects to a SQL Server instance running on the same host as the Agent.

Microsoft also provides a helpful doc on troubleshooting these types of errors, which can be [followed here][5].

### SQL Server TCP connection error {#tcp-connection-error}

TCP connection issues are common when there is a setup misconfiguration with the Agent. The error messages provided by the driver are not always clear.

For example, the following error is because the TCP connection failed:

```bash
TCP-connection(ERROR: getaddrinfo failed). Exception: unable to connect: could not open database requested by login
```

Some common errors are:

**"login failed for user"**: this means the Agent succeeded in establishing a connection to the host, but the login was rejected for some reason.

To troubleshoot:

1. Check the agent's login credentials

2. Try to login with those credentials manually using sqlcmd. For example: `sqlcmd -S localhost -U datadog -P ${SQL_PASSWORD} -d master`

**"could not open database requested for login"**: this error appears either due to network issues or due to an unknown database.

To troubleshoot:

1. Check the TCP connection from the agent to the host by running `telnet {host} {port}` to make sure there is network connectivity from the Agent to the database.

2. Try to login manually using sqlcmd and see if there's an issue with the configured database. For example: `sqlcmd -S localhost -U datadog -P ${SQL_PASSWORD} -d master`

####  Due to "Invalid connection string attribute"

The following ADO Providers are supported on Windows: `SQLOLEDB`, `MSOLEDBSQL`, `MSOLEDBSQL19`, `SQLNCLI11`.

The `SQLOLEDB` and `SQLNCLI11` providers could show the error message `Invalid connection string attribute` due to several issues. For example:

```
datadog_checks.sqlserver.connection.SQLConnectionError:
Unable to connect to SQL Server for instance foo.com,1433 - master:
OperationalError(com_error(-2147352567, 'Exception occurred.',
(0, 'Microsoft OLE DB Provider for SQL Server',
'Invalid connection string attribute', None, 0, -2147467259), None),
'Error opening connection to "ConnectRetryCount=2;Provider=SQLOLEDB;Data Source=foo.com,1433;Initial Catalog=master;User ID=datadog;Password=******;"')
```

This same error is shown regardless of the reason for the failure (for example, due to an unknown hostname, the TCP connection not established, invalid login credentials, or an unknown database).

Look in the error message for the HResult error codes. These are examples of known codes:

`-2147217843` **"login failed for user"**: this means the agent succeeded in establishing a connection to the host, but the login was rejected for some reason.

`-2147467259` **"could not open database requested for login"**: this error appears either due to network issues or due to an unknown database.

If neither step helps with the issue, or the error code you see is not listed, Datadog recommends using the `MSOLEDBSQL` driver or the `Microsoft ODBC Driver for SQL Server`. The drivers provide more detailed error messages, which can help with troubleshooting why the connection is failing.

### SQL Server 'Unable to connect: Adaptive Server is unavailable or does not exist' {#adaptive-server-unavailable}

This error can sometimes be the result of not properly setting the `host` field. For the integration, set the `host` field with the following syntax: `host:server,port`.

For example, if you've set `host` this way:

```
host: sqlserver-foo.cfxxae8cilce.us-east-1.rds.amazonaws.com
```
You must add the port, and instead set it as the following:
```
host: sqlserver-foo.cfxxae8cilce.us-east-1.rds.amazonaws.com,1433
```

### SSL Provider: The certificate chain was issued by an authority that is not trusted {#certificate-verify-fail}

#### Microsoft OLE DB Driver 2019

This error is common after upgrading to the [`MSOLEDBSQL` 2019][6] driver due to [breaking changes][7] that were introduced. In the latest version of the driver, all connections to the SQL instance are encrypted by default.

If you are using the latest version of the Microsoft OLE DB Driver for SQL Server, and trying to connect to a SQL Server instance which requires encrypted connections, you can use one of the following workarounds:

1. If you are using a self-signed certificate and the Force Encryption setting on the server (`rds.force_ssl=1` on AWS) to ensure clients connect with encryption:

   - Change to a certificate that is trusted as part of the client's trust chain.
   - Add the self-signed certificate as a trusted certificate on the client.
   - Add `Trust Server Certificate=True;` to the connection string.

This is described in more detail [in the Microsoft documentation][7]

2. If your SQL Server instance does not require encryption to connect (`rds.force_ssl=0` on AWS), then update the connection string to include `Use Encryption for Data=False;`. For example:

  ```yaml
  instances:
    - host: <INSTANCE_ENDPOINT>,<PORT>
      connection_string: "Trust Server Certificate=True;Use Encryption for Data=False;"
      connector: adodbapi
      adoprovider: MSOLEDBSQL19
  ```

3. Install the [2018 version of the MSOLEDBSQL driver][8], which does not use encryption by default. After installing the driver, update the `adoprovider` to `MSOLEDBSQL`. For example:

  ```yaml
  instances:
    - host: <INSTANCE_ENDPOINT>,<PORT>
      connection_string: "Trusted_Connection=yes;"
      connector: adodbapi
      adoprovider: MSOLEDBSQL
  ```

#### Other Microsoft OLE DB and ODBC driver versions

If you are using an OLE DB driver other than `MSOLEDBSQL` 2019 or ODBC drivers, this error can be resolved by setting `TrustServerCertificate=yes` in the connection string. For example, for the `ODBC` driver:

  ```yaml
  # this example uses SQL Server authentication
  instances:
    - host: <INSTANCE_ENDPOINT>,<PORT>
      username: datadog
      password: <DD_AGENT_PASSWORD>
      connection_string: "TrustServerCertificate=yes;"
      connector: odbc
      driver: '{ODBC Driver 18 for SQL Server}'
  ```

### SQL Server unable to connect 'SSL Security error (18)' {#ssl-security-error}

This is a known issue for older versions of the SQL Server ODBC driver. You can check which version of the driver is being used by the agent by looking at the connection string in the error message.

For example, if you see `Provider=SQL Server` in the connection string of the error message, upgrading to a newer version of the ODBC driver will fix the error.

This issue is described in more detail in this [Microsoft blog post][9]

### Empty connection string {#empty-connection-string}

Datadog's SQL Server check relies on the `adodbapi` Python library, which has some limitations in the characters that it is able to use in making a connection string to a SQL Server. If your Agent experiences trouble connecting to your SQL Server, and if you find errors similar to the following in your Agent's collector.logs, your `sqlserver.yaml` may include some characters that cause issues with `adodbapi`.

```text
OperationalError: (KeyError('Python string format error in connection string->',), 'Error opening connection to ""')
```

At the moment, the only character known to cause this specific connectivity issue is the `%` character. If you need to use the `%` character in your `sqlserver.yaml` file, (for example, if your Datadog SQL Server user password includes a `%`), you must escape that character by including a double `%%` in place of each single `%`.

## Diagnosing common SQL Server driver issues {#common-driver-issues}

### Data source name not found, and no default driver specified {#data-source-name-not-found}

This is a common error seen on Linux when using the default setting for the ODBC driver. This can happen due the [DSN][10], which is set for your driver in the Agent's `odbcinst.ini` file, not matching the name of the driver that is set in your agent config.

For example, if you wanted to use the default ODBC driver for the Agent (`{ODBC Driver 18 for SQL Server}`), your instance config should contain the following:

```yaml
  connector: odbc
```

When the Agent starts and tries to establish a connection to your SQL Server instance, it reads `odbcinst.ini` from `embedded/etc` inside the Agent install directory (`/opt/datadog-agent` for package installs, or `/opt/datadog-packages/datadog-agent/stable` for Fleet Automation installs) to find the path to the driver binaries. If the `ODBCSYSINI` environment variable is set, the Agent reads `odbcinst.ini` from that directory instead.

For example, this `odbcinst.ini` file sets the driver:

    ```text
    $ cat /opt/datadog-agent/embedded/etc/odbcinst.ini
    [ODBC Driver 18 for SQL Server]
    Description=Microsoft ODBC Driver 18 for SQL Server
    Driver=/opt/microsoft/msodbcsql/lib64/libmsodbcsql-13.1.so.7.0
    UsageCount=1
    ```

The DSN in the above example is `[ODBC Driver 18 for SQL Server]`, which matches the default driver name the Agent is using. If the DSN for your driver does not match the name of driver the Agent is using, you will get the `Data source not found` error.

It is possible to set the `dsn` in your instance config to match what is set in the Agent's `odbcinst.ini` file. For example:

    ```text
    $ cat /opt/datadog-agent/embedded/etc/odbcinst.ini
    [Custom]
    Description=Microsoft ODBC Driver 18 for SQL Server
    Driver=/opt/microsoft/msodbcsql/lib64/libmsodbcsql-13.1.so.7.0
    UsageCount=1
    ```

In your instance config, you would then set the `dsn` field:

```yaml
  connector: odbc
  dsn: "Custom"
```

### Provider or driver not found {#provider-not-found}

This error message can vary in wording across the different drivers, but typically it looks like the following for `ODBC`:

1. `Can't open lib .* file not found`
2. `Data source name not found.* and no default driver specified`

And for `MSOLEDBSQL` providers the error message looks like:

  ```text
  Provider cannot be found. It may not be properly installed.
  ```

This means that the driver or provider is not properly installed on the host where the Agent is running. You should ensure that you have followed all the installation directions for the driver you have chosen to use.

It's possible that the Agent is not finding the driver. This is more common with ODBC drivers on Linux. See the [connecting to SQL Server on a Linux host](#connecting-to-sql-server-on-a-linux-host) section for more instructions on how to install the ODBC driver on Linux.

For help choosing a driver, see the [picking a SQL Server driver section](#picking-a-sql-server-driver) on how to properly configure your driver with the agent.

### Connecting to SQL Server on a Linux host

To connect SQL Server (either hosted on Linux or Windows) to a Linux host:

1. Install the [Microsoft ODBC Driver][11] for your Linux distribution.
   If you are unsure of the driver name to use, you can find it enclosed in brackets at the top of `/etc/odbcinst.ini`.

    ```text
    $ cat /etc/odbcinst.ini
    [ODBC Driver 13 for SQL Server]
    Description=Microsoft ODBC Driver 13 for SQL Server
    Driver=/opt/microsoft/msodbcsql/lib64/libmsodbcsql-13.1.so.7.0
    UsageCount=1
    ```
2. Add your driver's section from `/etc/odbcinst.ini` to `embedded/etc/odbcinst.ini` inside the Agent install directory: `/opt/datadog-agent` for package installs, or `/opt/datadog-packages/datadog-agent/stable` for Fleet Automation installs. Starting with Agent 7.NN, this file already registers the bundled drivers, so add to it instead of replacing it. If you use DSNs, copy `odbc.ini` into the same directory.
3. If needed, install the pyodbc module. This can be done by running pip install pyodbc within your Agent's python environment. For example:

    ```shell
    $ sudo /opt/datadog-agent/embedded/bin/pip install pyodbc
    ```
3. Configure your SQL Server `conf.yaml` to use the odbc connector and specify the proper driver as indicated in the `odbcinst.ini` file.

    ```yaml
    init_config:

    instances:
      - host: <HOST>,<PORT>
        # enable the odbc connector
        connector: odbc
        # enable the ODBC driver
        driver: '{ODBC Driver 13 for SQL Server}'
        username: <USERNAME>
        password: <PASSWORD>
    ```

### Picking a SQL Server driver {#picking-a-driver}

In order for the agent to connect to the SQL Server instance, you must install either the [Microsoft ODBC driver][12] or the [OLE DB driver][13].

The driver you choose, determines what you set for the [connector][14] field in your instance config.

For example, for the [Microsoft ODBC driver][12]:

  ```yaml
  connector: odbc
  driver: '{ODBC Driver 18 for SQL Server}'
  ```

For the [OLE DB driver][13]:

  ```yaml
  connector: adodbapi
  adoprovider: MSOLEDBSQL
  ```

These values will be used to map to the `Provider` part of the connection string.

So for example, if you set `adoprovider: MSOLEDBSQL`, then the connection string would include `Provider=MSOLEDBSQL`. This should match the name of the driver version you have installed.

In the latest version of the [Microsoft OLE DB driver][13], the driver name was changed from `MSOLEDBSQL` to `MSOLEDBSQL19`, which means this should appear in your instance config like so:

  ```yaml
  connector: adodbapi
  adoprovider: MSOLEDBSQL19
  ```

It is recommended to stay up to date with the latest available version of the driver you select.

## Other common issues

### SQL Server user tag is missing on the Query Metrics and Plan Samples

The `user` tag is no longer supported for Query Metrics and Plan Samples due to technical limitations in SQL Server which prevent the collection of the correct user running queries.

The `user` tag is available for Query Activity events and Database Load metrics.

### Why are there so many "CREATE PROCEDURE" queries?

In versions of the agent older than 7.40.0, there exists a bug where `PROCEDURE` statistics are over counted. This leads to seeing many executions of `CREATE PROCEDURE...` in the database-monitoring Query Metrics UI. In order to fix this issue, please upgrade to the latest version of the Datadog agent.

### SQL Server Agent Jobs are not being collected with error "The SELECT permission was denied on the object 'sysjobs'"

The SQL Server Agent Jobs check requires the `SELECT` permission on the `msdb` database. If you are seeing the error `The SELECT permission was denied on the object 'sysjobs'`, you should grant the `SELECT` permission to the user that the Agent is using to connect to the SQL Server instance.

```SQL
USE msdb;
CREATE USER datadog FOR LOGIN datadog;
GRANT SELECT to datadog;
```

### Real execution plans are missing with the warning "The datadog_query_plans XE session doesn't exist or isn't running"

Real execution plan collection (`collect_xe.query_plans`) reads the `datadog_query_plans` Extended Events session, which you create and start. The Agent never creates or starts it. When the session is missing or stopped, the Agent logs this warning and reports a `query_plans_xe_session_missing` health event. The `query-plans-xe-session` result of the Agent's `diagnose` command also reports a warning.

Create the session with the script for your deployment, or start it:

```SQL
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = START;
```

For the scripts, and the other warnings about this session, see [Collecting Real Execution Plans on SQL Server][16].

## Known limitations

### SQL Server 2012

The following metrics are not available for SQL Server 2012:

- `sqlserver.files.read_io_stall_queued`
- `sqlserver.files.write_io_stall_queued`
- `sqlserver.ao.quorum_type`
- `sqlserver.ao.quorum_state`
- `sqlserver.ao.member.type`
- `sqlserver.ao.member.state`
- `sqlserver.ao.member.number_of_quorum_votes`
- `sqlserver.ao.log_send_queue_size`
- `sqlserver.ao.log_send_rate`
- `sqlserver.ao.redo_queue_size`
- `sqlserver.ao.redo_rate`
- `sqlserver.ao.low_water_mark_for_ghosts`
- `sqlserver.ao.filestream_send_rate`
- `sqlserver.ao.replica_status`
- `sqlserver.ao.secondary_lag_seconds`
- `sqlserver.fci.status`
- `sqlserver.fci.is_current_owner`
- `sqlserver.latches.latch_wait_time`

Deadlock collection (`collect_deadlocks: enabled: true`) is not supported on SQL Server 2012. The collection query uses `AT TIME ZONE`, a T-SQL operator introduced in SQL Server 2016. Enabling this feature on SQL Server 2012 causes a query syntax error (`Incorrect syntax near 'AT'`) on every check run. To avoid this error, set `collect_deadlocks: enabled: false` in your instance configuration.

### SQL Server 2014

The following metrics are not available for SQL Server 2014:

- `sqlserver.ao.secondary_lag_seconds`
- `sqlserver.latches.latch_wait_time`

Deadlock collection (`collect_deadlocks: enabled: true`) is not supported on SQL Server 2014. The collection query uses `AT TIME ZONE`, a T-SQL operator introduced in SQL Server 2016. Enabling this feature on SQL Server 2014 causes a query syntax error (`Incorrect syntax near 'AT'`) on every check run. To avoid this error, set `collect_deadlocks: enabled: false` in your instance configuration.

[1]: /database_monitoring/setup_sql_server/
[2]: https://learn.microsoft.com/en-us/sql/relational-databases/security/choose-an-authentication-mode?view=sql-server-ver16#connecting-through-windows-authentication
[3]: https://learn.microsoft.com/en-us/sql/relational-databases/security/choose-an-authentication-mode?view=sql-server-ver16#connecting-through-sql-server-authentication
[4]: https://docs.datadoghq.com/agent/guide/windows-agent-ddagent-user/#installation
[5]: https://learn.microsoft.com/en-us/troubleshoot/sql/connect/login-failed-for-user
[6]: https://learn.microsoft.com/en-us/sql/connect/oledb/oledb-driver-for-sql-server?view=sql-server-ver16#3-microsoft-ole-db-driver-for-sql-server-msoledbsql
[7]: https://techcommunity.microsoft.com/t5/sql-server-blog/ole-db-driver-19-0-for-sql-server-released/ba-p/3170362
[8]: https://learn.microsoft.com/en-us/sql/connect/oledb/release-notes-for-oledb-driver-for-sql-server?view=sql-server-ver16#1863
[9]: https://community.hostek.com/t/ssl-security-error-for-microsoft-sql-driver/348
[10]: https://learn.microsoft.com/en-us/sql/integration-services/import-export-data/connect-to-an-odbc-data-source-sql-server-import-and-export-wizard?view=sql-server-ver16
[11]: https://docs.microsoft.com/en-us/sql/connect/odbc/linux/installing-the-microsoft-odbc-driver-for-sql-server-on-linux
[12]: https://learn.microsoft.com/en-us/sql/connect/odbc/download-odbc-driver-for-sql-server?view=sql-server-ver16
[13]: https://learn.microsoft.com/en-us/sql/connect/oledb/oledb-driver-for-sql-server?view=sql-server-ver16
[14]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/assets/configuration/spec.yaml#L201-L208
[15]: /agent/configuration/agent-commands/#other-commands
[16]: /database_monitoring/guide/sql_real_execution_plans/#troubleshooting
