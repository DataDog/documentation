---
description: SQL Server のデータベースモニタリング設定のトラブルシューティング
title: SQL Server の DBM 設定のトラブルシューティング
---
このページでは、SQL Server でデータベースモニタリングを設定および使用する際の一般的な問題と、その解決方法について詳しく説明します。Datadog では、最新の安定版 Agent を使用し、Agent のバージョンリリースに伴って変更される可能性がある最新の[セットアップドキュメント][1]に従うことを推奨します。

## Agent の診断コマンドによるセットアップの検証 {#agent-diagnose}

Agent v7.81.0 以降、SQL Server インテグレーションは Agent の[診断コマンド][15]を使用してセットアップを検証します。設定された各インスタンスについて、コマンドは以下を確認します: 

- Agent が SQL Server に接続できること
- 設定された ODBC ドライバーがインストールされていること
- SQL Server のバージョンがサポートされていること
- Agent にデータベースモニタリングで必要な権限があること。これには、`VIEW SERVER STATE`、`CONNECT ANY DATABASE`、`VIEW ANY DEFINITION`、各監視対象データベースへのアクセス権、`msdb` に対する `SELECT` が含まれます

`check-datadog` 診断スイートを実行します: 

{{< tabs >}}
{{% tab "Windows" %}}

管理者権限の PowerShell プロンプトから: 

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

デフォルトでは、このコマンドは実行中の Agent サービス内で、Agent のサービスアカウントとして診断を実行します。`agent.exe check sqlserver` コマンドは代わりにログイン中のユーザーとして接続するため、Windows 認証をテストするには診断コマンドを使用することを推奨します。Windows 認証の設定については、[ユーザーのログインに失敗しました](#login-failed-for-user) のセクションを参照します。

**注**: コマンドが Agent サービスに到達できない場合は、`Error running diagnose in Agent process` と表示し、現在のユーザーとして診断を実行します。`--local` フラグを使用した場合も、現在のユーザーとして診断を実行します。いずれの場合も、結果には Agent のサービスアカウントのアクセス権は反映されません。

## 一般的な接続の問題の診断 {#common-connection-issues}

### SQL Server に接続できない「ユーザーのログインに失敗しました」 {#login-failed-for-user}

Agent が SQL Server インスタンスに接続する方法は 2 つあります。

1. [Windows 認証][2] (Windows ホストでのみ利用可能)

2. [SQL Server Authentication][3]

Windows 認証はデフォルトの認証モードで、SQL Server 認証よりも安全です。Windows 認証を使用すると、ドメインレベルで Windows グループを作成し、グループ全体に対するログインを SQL Server 上に作成できます。Windows 認証を使用するには、次の手順を実行します。

1. [Agent のインストール][4]時に作成されたサービスアカウントを使用し、このアカウントに SQL Server への適切なアクセス権があることを確認します。

2. `connection_string: "Trusted_Connection=yes"` を設定し、`username` および `password` フィールドを省略します。`Trusted_Connection=yes` 接続属性は、SQL Server 用 OLE DB Driver に対し、ログイン検証に Windows 認証を使用するよう指示します。

SQL Server 認証は Windows ユーザーアカウントに基づくものではありません。代わりに、ログインは SQL Server インスタンス内で作成され、SQL Server 自体に保存されます。SQL 認証で接続するには、SQL Server インスタンスの構成で `username` および `password` を設定する必要があります。

接続時にログインエラーが発生する場合は、まず Datadog Agent ユーザーとしてインスタンスにログインできることを確認します。これを行う簡単な方法は、`sqlcmd` などのコマンドラインユーティリティを使用することです。

例: 

```bash
# this example uses SQL Authentication
sqlcmd -S <INSTANCE_ENDPOINT> -U datadog -P <DATADOG_PASSWORD> -d master

# this example uses Windows Authentication
# Run this command in powershell via selecting the `run as user...` option to run as the ddagentuser
sqlcmd -S <INSTANCE_ENDPOINT> -d master -E
```

`datadog` ユーザーが SQL Server インスタンスにログインできない場合は、そのユーザーが存在することを確認します。次に、[セットアップドキュメント][1]に記載されている権限があることを確認します。Agent のサービスアカウントとして接続と権限をテストするには、[Agent の診断コマンドによるセットアップの検証](#agent-diagnose) セクションで説明されている Agent の診断コマンドを実行します。Windows 認証は、Agent が同じホスト上で実行されている SQL Server インスタンスに接続する場合にサポートされます。

Microsoft は、これらの種類のエラーのトラブルシューティングに役立つドキュメントも提供しています。[こちら][5]を参照します。

### SQL Server TCP 接続エラー {#tcp-connection-error}

Agent の設定に誤りがある場合、TCP 接続の問題がよく発生します。ドライバーによって提供されるエラーメッセージは、必ずしも明確ではありません。

たとえば、次のエラーは TCP 接続の失敗が原因で発生します: 

```bash
TCP-connection(ERROR: getaddrinfo failed). Exception: unable to connect: could not open database requested by login
```

一般的なエラーには次のようなものがあります: 

**「ユーザーのログインに失敗しました」**: Agent はホストへの接続の確立に成功しましたが、何らかの理由でログインが拒否されたことを意味します。

トラブルシューティングの手順: 

1. Agent のログイン資格情報を確認します

2. sqlcmd を使用して、それらの資格情報で手動でログインを試みます。例: `sqlcmd -S localhost -U datadog -P ${SQL_PASSWORD} -d master`

**「ログイン時に要求されたデータベースを開けませんでした」**: このエラーは、ネットワークの問題、または不明なデータベースが原因で発生します。

トラブルシューティングの手順: 

1. `telnet {host} {port}` を実行して Agent からホストへの TCP 接続を確認し、Agent からデータベースへのネットワーク接続があることを確認します。

2. sqlcmd を使用して手動でログインを試み、設定されたデータベースに問題がないか確認します。例: `sqlcmd -S localhost -U datadog -P ${SQL_PASSWORD} -d master`

####  「無効な接続文字列属性」が原因{#due-to-invalid-connection-string-attribute}

Windows では、次の ADO プロバイダーがサポートされています: `SQLOLEDB`、`MSOLEDBSQL`、`MSOLEDBSQL19`、`SQLNCLI11`。

`SQLOLEDB` および `SQLNCLI11` プロバイダーは、いくつかの問題が原因でエラーメッセージ `Invalid connection string attribute` を表示する場合があります。例: 

```
datadog_checks.sqlserver.connection.SQLConnectionError:
Unable to connect to SQL Server for instance foo.com,1433 - master:
OperationalError(com_error(-2147352567, 'Exception occurred.',
(0, 'Microsoft OLE DB Provider for SQL Server',
'Invalid connection string attribute', None, 0, -2147467259), None),
'Error opening connection to "ConnectRetryCount=2;Provider=SQLOLEDB;Data Source=foo.com,1433;Initial Catalog=master;User ID=datadog;Password=******;"')
```

失敗の理由 (ホスト名が不明、TCP 接続が確立されていない、ログイン資格情報が無効、データベースが不明など) に関係なく、同じエラーが表示されます。

エラーメッセージで HResult エラーコードを確認します。既知のコードの例を以下に示します: 

`-2147217843` **「ユーザーのログインに失敗しました」**: Agent はホストへの接続の確立に成功しましたが、何らかの理由でログインが拒否されたことを意味します。

`-2147467259`**「ログイン時に要求されたデータベースを開けませんでした」**: このエラーは、ネットワークの問題、または不明なデータベースが原因で発生します。

どちらの手順でも問題が解決しない場合、または表示されたエラーコードが記載されていない場合は、Datadog は `MSOLEDBSQL` ドライバーまたは `Microsoft ODBC Driver for SQL Server` の使用を推奨します。ドライバーはより詳細なエラーメッセージを提供するため、接続が失敗している原因のトラブルシューティングに役立ちます。

### SQL Server に接続できない: 'Unable to connect: Adaptive Server is unavailable or does not exist' {#adaptive-server-unavailable}

このエラーは、`host` フィールドが正しく設定されていないことが原因で発生する場合があります。インテグレーションでは、`host` フィールドを次の構文で設定します: `host:server,port`。

たとえば、`host` を次のように設定した場合: 

```
host: sqlserver-foo.cfxxae8cilce.us-east-1.rds.amazonaws.com
```
ポートを追加し、代わりに次のように設定する必要があります: 

```
host: sqlserver-foo.cfxxae8cilce.us-east-1.rds.amazonaws.com,1433
```

### SSL Provider: The certificate chain was issued by an authority that is not trusted {#certificate-verify-fail}

#### Microsoft OLE DB Driver 2019 {#microsoft-ole-db-driver-2019}

このエラーは、導入された[破壊的変更][7]により、[`MSOLEDBSQL` 2019][6] ドライバーにアップグレードした後によく発生します。ドライバーの最新バージョンでは、SQL インスタンスへのすべての接続がデフォルトで暗号化されます。

Microsoft OLE DB Driver for SQL Server の最新バージョンを使用しており、暗号化された接続が必要な SQL Server インスタンスに接続しようとしている場合は、次のいずれかの回避策を使用できます: 

1. 自己署名証明書とサーバーの Force Encryption 設定(AWS では `rds.force_ssl=1`)を使用して、クライアントが暗号化された接続を使用するようにしている場合: 

   - クライアントの信頼チェーンの一部として信頼されている証明書に変更します。
   - 自己署名証明書をクライアント上の信頼された証明書として追加します。
   - 接続文字列に `Trust Server Certificate=True;` を追加します。

これについては、[Microsoft のドキュメント][7]で詳しく説明されています

2. SQL Server インスタンスへの接続に暗号化が不要な場合(AWS では `rds.force_ssl=0`)、接続文字列を更新して `Use Encryption for Data=False;` を含めます。例: 

  ```yaml
  instances:
    - host: <INSTANCE_ENDPOINT>,<PORT>
      connection_string: "Trust Server Certificate=True;Use Encryption for Data=False;"
      connector: adodbapi
      adoprovider: MSOLEDBSQL19
  ```

3. デフォルトで暗号化を使用しない[MSOLEDBSQL ドライバーの 2018 年版][8]をインストールします。ドライバーをインストールした後、`adoprovider` を `MSOLEDBSQL` に更新します。例: 

  ```yaml
  instances:
    - host: <INSTANCE_ENDPOINT>,<PORT>
      connection_string: "Trusted_Connection=yes;"
      connector: adodbapi
      adoprovider: MSOLEDBSQL
  ```

#### その他の Microsoft OLE DB および ODBC ドライバーのバージョン {#other-microsoft-ole-db-and-odbc-driver-versions}

`MSOLEDBSQL` 2019 以外の OLE DB ドライバーや ODBC ドライバーを使用している場合、接続文字列に `TrustServerCertificate=yes` を設定することでこのエラーを解決できます。例えば、`ODBC` ドライバーの場合: 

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

### SQL Server に接続できない: 'SSL Security error (18)' {#ssl-security-error}

これは、古いバージョンの SQL Server ODBC ドライバーで知られている問題です。エラーメッセージ内の接続文字列を確認することで、エージェントがどのバージョンのドライバーを使用しているかを確認できます。

例えば、エラーメッセージの接続文字列に `Provider=SQL Server` が含まれている場合は、ODBC ドライバーを新しいバージョンにアップグレードすることでエラーが解決します。

この問題の詳細については、こちらの[Microsoft のブログ記事][9]で説明されています。

### 空の接続文字列 {#empty-connection-string}

Datadog の SQL Server チェックは `adodbapi` Python ライブラリに依存していますが、このライブラリには SQL Server への接続文字列を作成する際に使用できる文字にいくつかの制限があります。エージェントで SQL Server への接続に問題が発生し、エージェントの collector.logs に以下のようなエラーが見つかる場合、`sqlserver.yaml` に `adodbapi` で問題を引き起こす文字が含まれている可能性があります。

```text
OperationalError: (KeyError('Python string format error in connection string->',), 'Error opening connection to ""')
```

現時点で、この特定の接続問題を引き起こすことが判明している文字は `%` のみです。`sqlserver.yaml` ファイルで `%` 文字を使用する必要がある場合(例えば、Datadog SQL Server ユーザーのパスワードに `%` が含まれている場合)、`%` 1 つにつき、代わりに 2 つ連続した `%%` を記述してエスケープする必要があります。

## 一般的な SQL Server ドライバーの問題の診断 {#common-driver-issues}

### データソース名が見つからず、デフォルトのドライバーが指定されていません {#data-source-name-not-found}

これは、Linux で ODBC ドライバーのデフォルト設定を使用している際によく見られるエラーです。これは、`/etc/odbcinst.ini` ファイルでドライバーに対して設定されている[DSN][10]が、エージェント設定で設定されているドライバー名と一致しない場合に発生することがあります。

例えば、エージェントでデフォルトの ODBC ドライバー(`{ODBC Driver 18 for SQL Server}`)を使用する場合、インスタンス設定には以下を含める必要があります。

```yaml
  connector: odbc
```

エージェントが起動して SQL Server インスタンスへの接続を確立しようとすると、`/etc/odbcinst.ini` ファイルを探してドライバーバイナリへのパスを見つけます。

例えば、この `/etc/odbcinst.ini` ファイルはドライバーを次のように設定します。

    

```text
    $ cat /etc/odbcinst.ini
    [ODBC Driver 18 for SQL Server]
    Description=Microsoft ODBC Driver 18 for SQL Server
    Driver=/opt/microsoft/msodbcsql/lib64/libmsodbcsql-13.1.so.7.0
    UsageCount=1
    ```

上記の例の DSN は `[ODBC Driver 18 for SQL Server]` であり、これはエージェントが使用しているデフォルトのドライバー名と一致します。ドライバーの DSN がエージェントが使用しているドライバー名と一致しない場合、`Data source not found` エラーが発生します。

インスタンス設定の `dsn` を、`/etc/odbcinst.ini` ファイルで設定されている内容と一致するように設定できます。例: 

    

```text
    $ cat /etc/odbcinst.ini
    [Custom]
    Description=Microsoft ODBC Driver 18 for SQL Server
    Driver=/opt/microsoft/msodbcsql/lib64/libmsodbcsql-13.1.so.7.0
    UsageCount=1
    ```

インスタンス設定では、次のように `dsn` フィールドを設定します。

```yaml
  connector: odbc
  dsn: "Custom"
```

### プロバイダーまたはドライバーが見つかりません {#provider-not-found}

このエラーメッセージの文言はドライバーによって異なる場合がありますが、通常 `ODBC` の場合は次のようになります。

1. `Can't open lib .* file not found`
2. `Data source name not found.* and no default driver specified`

また、`MSOLEDBSQL` プロバイダーの場合、エラーメッセージは次のようになります。

  ```text
  Provider cannot be found. It may not be properly installed.
  ```

これは、エージェントが実行されているホストにドライバーまたはプロバイダーが正しくインストールされていないことを意味します。使用するドライバーのインストール手順をすべて実施したことを確認してください。

エージェントがドライバーを見つけられていない可能性があります。これは、Linux 上の ODBC ドライバーでより一般的です。Linux に ODBC ドライバーをインストールする方法の詳細については、[Linux ホスト上の SQL Server への接続](#connecting-to-sql-server-on-a-linux-host)セクションを参照してください。

ドライバーの選択とエージェントでの適切な構成方法については、[SQL Server ドライバーの選択セクション](#picking-a-sql-server-driver)を参照してください。

### Linux ホスト上の SQL Server への接続 {#connecting-to-sql-server-on-a-linux-host}

Linux ホストから、Linux または Windows でホストされている SQL Server に接続するには: 

1. お使いの Linux ディストリビューション用の[Microsoft ODBC Driver][11]をインストールします。
   使用するドライバー名が不明な場合は、`/etc/odbcinst.ini` の先頭にある括弧で囲まれた部分を確認してください。

    ```text
    $ cat /etc/odbcinst.ini
    [ODBC Driver 13 for SQL Server]
    Description=Microsoft ODBC Driver 13 for SQL Server
    Driver=/opt/microsoft/msodbcsql/lib64/libmsodbcsql-13.1.so.7.0
    UsageCount=1
    ```
2. `odbc.ini` ファイルと `odbcinst.ini` ファイルを `/opt/datadog-agent/embedded/etc` フォルダーにコピーします。
3. 必要に応じて、pyodbc モジュールをインストールします。これは、エージェントの Python 環境内で pip install pyodbc を実行することで行えます。例: 

    ```shell
    $ sudo /opt/datadog-agent/embedded/bin/pip install pyodbc
    ```
3. SQL Server `conf.yaml` を構成して odbc コネクタを使用し、`odbcinst.ini` ファイルに示されている適切なドライバーを指定します。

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

### SQL Server ドライバーの選択 {#picking-a-driver}

エージェントが SQL Server インスタンスに接続するには、[Microsoft ODBC driver][12]または[OLE DB driver][13]のいずれかをインストールする必要があります。

選択したドライバーによって、インスタンス設定の [connector][14] フィールドに何を設定するかが決まります。

例えば、[Microsoft ODBC driver][12]の場合は以下の通りです。

  ```yaml
  connector: odbc
  driver: '{ODBC Driver 18 for SQL Server}'
  ```

[OLE DB driver][13]の場合は以下の通りです。

  ```yaml
  connector: adodbapi
  adoprovider: MSOLEDBSQL
  ```

これらの値は、接続文字列の `Provider` 部分にマッピングするために使用されます。

例えば、`adoprovider: MSOLEDBSQL` を設定した場合、接続文字列には `Provider=MSOLEDBSQL` が含まれます。これは、インストールしたドライバーのバージョン名と一致している必要があります。

[Microsoft OLE DB driver][13]の最新バージョンでは、ドライバー名が `MSOLEDBSQL` から `MSOLEDBSQL19` に変更されたため、インスタンス設定には以下のように記述する必要があります。

  ```yaml
  connector: adodbapi
  adoprovider: MSOLEDBSQL19
  ```

選択したドライバーの最新バージョンを常に使用することを推奨します。

## その他の一般的な問題{#other-common-issues}

### Query Metrics および Plan Samples で SQL Server ユーザータグが欠落している {#sql-server-user-tag-is-missing-on-the-query-metrics-and-plan-samples}

`user` タグは、SQL Server の技術的な制限により、クエリを実行したユーザーを正確に収集できないため、Query Metrics および Plan Samples ではサポートされなくなりました。

`user` タグは、Query Activity イベントおよび Database Load メトリクスで使用できます。

### "CREATE PROCEDURE" クエリが多い理由{#why-are-there-so-many-create-procedure-queries}

7.40.0 より前のバージョンのエージェントには、`PROCEDURE` 統計が過大にカウントされるバグがあります。これにより、データベース監視の [Query Metrics](クエリメトリクス) UI で `CREATE PROCEDURE...` の実行が多数表示されます。この問題を修正するには、Datadog エージェントを最新バージョンにアップグレードします。

### SQL Server Agent Jobs が「The SELECT permission was denied on the object 'sysjobs'」というエラーにより収集されない{#sql-server-agent-jobs-are-not-being-collected-with-error-the-select-permission-was-denied-on-the-object-sysjobs}

SQL Server Agent Jobs のチェックには、`msdb` データベースに対する `SELECT` 権限が必要です。`The SELECT permission was denied on the object 'sysjobs'` というエラーが表示される場合は、エージェントが SQL Server インスタンスへの接続に使用するユーザーに `SELECT` 権限を付与します。

```SQL
USE msdb;
CREATE USER datadog FOR LOGIN datadog;
GRANT SELECT to datadog;
```

### 「The datadog_query_plans XE session doesn't exist or isn't running」という警告が表示され、実際の実行プランが見つからない{#real-execution-plans-are-missing-with-the-warning-the-datadog-query-plans-xe-session-doesnt-exist-or-isnt-running}

実際の実行プランの収集 (`collect_xe.query_plans`) では、ユーザーが作成して開始する `datadog_query_plans` Extended Events セッションを読み取ります。エージェントがこれを作成または開始することはありません。セッションが存在しないか停止している場合、エージェントはこの警告をログに記録し、`query_plans_xe_session_missing` ヘルスイベントを報告します。エージェントの `diagnose` コマンドの `query-plans-xe-session` の結果にも警告が表示されます。

デプロイ環境に対応するスクリプトでセッションを作成するか、セッションを開始します: 

```SQL
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = START;
```

スクリプトおよびこのセッションに関するその他の警告については、[SQL Server での実際の実行プランの収集][16] を参照してください。

## 既知の制限事項{#known-limitations}

### SQL Server 2012 {#sql-server-2012}

SQL Server 2012 では、以下のメトリクスは利用できません。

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

デッドロックの収集 (`collect_deadlocks: enabled: true`) は、SQL Server 2012 ではサポートされていません。収集クエリは、SQL Server 2016 で導入された T-SQL 演算子 `AT TIME ZONE` を使用します。SQL Server 2012 でこの機能を有効にすると、チェックを実行するたびにクエリ構文エラー (`Incorrect syntax near 'AT'`) が発生します。このエラーを回避するには、インスタンス構成で `collect_deadlocks: enabled: false` を設定します。

### SQL Server 2014 {#sql-server-2014}

SQL Server 2014 では、以下のメトリクスは利用できません。

- `sqlserver.ao.secondary_lag_seconds`
- `sqlserver.latches.latch_wait_time`

デッドロックの収集 (`collect_deadlocks: enabled: true`) は、SQL Server 2014 ではサポートされていません。収集クエリは、SQL Server 2016 で導入された T-SQL 演算子 `AT TIME ZONE` を使用します。SQL Server 2014 でこの機能を有効にすると、チェックを実行するたびにクエリ構文エラー (`Incorrect syntax near 'AT'`) が発生します。このエラーを回避するには、インスタンス構成で `collect_deadlocks: enabled: false` を設定します。

[1]: /ja/database_monitoring/setup_sql_server/
[2]: https://learn.microsoft.com/en-us/sql/relational-databases/security/choose-an-authentication-mode?view=sql-server-ver16#connecting-through-windows-authentication
[3]: https://learn.microsoft.com/en-us/sql/relational-databases/security/choose-an-authentication-mode?view=sql-server-ver16#connecting-through-sql-server-authentication
[4]: https://docs.datadoghq.com/ja/agent/guide/windows-agent-ddagent-user/#installation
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
[15]: /ja/agent/configuration/agent-commands/#other-commands
[16]: /ja/database_monitoring/guide/sql_real_execution_plans/#troubleshooting