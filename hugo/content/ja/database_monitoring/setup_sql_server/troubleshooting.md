---
description: SQL Server の Database Monitoring セットアップのトラブルシューティング
title: SQL Server の DBM セットアップのトラブルシューティング
---
このページでは、SQL Server で Database Monitoring をセットアップおよび使用する際の一般的な問題と、その解決方法について詳しく説明します。Datadog では、Agent のバージョンリリースに伴い変わる可能性があるため、常に最新の安定版 Agent バージョンを使用し、最新の [セットアップドキュメント][1]に従うことを推奨しています。

## Agent の diagnose コマンドでセットアップを検証する {#agent-diagnose}

Agent v7.81.0 以降、SQL Server インテグレーションは Agent の [diagnose コマンド][15]を通じてセットアップを検証します。構成された各インスタンスについて、コマンドは以下を確認します。

- Agent が SQL Server に接続できること
- 構成された ODBC ドライバーがインストールされていること
- SQL Server のバージョンがサポートされていること
- Agent に Database Monitoring に必要な権限 (`VIEW SERVER STATE`、`CONNECT ANY DATABASE`、`VIEW ANY DEFINITION`、各監視対象データベースへのアクセス、および `msdb` に対する `SELECT` など) が付与されていること

`check-datadog` diagnose スイートを実行します。

{{< tabs >}}
{{% tab "Windows" %}}

管理者特権の PowerShell プロンプトから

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

デフォルトでは、このコマンドは実行中の Agent サービス内で、Agent のサービスアカウントとして診断を実行します。`agent.exe check sqlserver` コマンドを使用するとサービスアカウントではなくログインユーザーとして接続されるため、Windows 認証をテストするには diagnose コマンドが推奨される方法です。Windows 認証のセットアップについては、「[ユーザーはログインできませんでした](#login-failed-for-user)」セクションを参照してください。

**注**: コマンドが Agent サービスに到達できない場合、`Error running diagnose in Agent process` と表示され、現在のユーザーとして診断が実行されます。`--local` フラグを使用した場合も、現在のユーザーとして実行されます。いずれの場合も、結果に Agent サービスアカウントのアクセス権は反映されません。

## 一般的なコネクションの問題の診断 {#common-connection-issues}

### SQL Server に接続できない「ユーザーはログインできませんでした」 {#login-failed-for-user}

Agent が SQL Server インスタンスに接続する方法は 2 つあります。

1. [Windows 認証][2] (Windows ホストでのみ利用可能)

2. [SQL Server 認証][3]

Windows 認証はデフォルトの認証モードであり、SQL Server 認証よりも安全です。Windows 認証を使用することで、ドメインレベルで Windows グループを作成し、グループ全体に対して SQL Server 上でログインを作成できます。Windows認証を使用するには、以下を行う必要があります。

1. [Agent のインストール][4]時に作成されたサービスアカウントを使用し、このアカウントが SQL Server に対する適切なアクセス権を持っていることを確認してください。

2. `connection_string: "Trusted_Connection=yes"` を設定し、`username` および `password` フィールドを省略します。`Trusted_Connection=yes` コネクション属性は、ログイン検証に Windows 認証を使用するよう OLE DB Driver for SQL Server に指示します。

SQL Server 認証は Windows ユーザーアカウントに基づくものではなく、認証に使用するログインはインスタンス内で作成され、SQL Server 自体に保存されます。SQL 認証では、接続するために SQL Server インスタンス構成で `username` および `password` を設定する必要があります。

接続時にログインエラーが発生する場合は、まず Datadog Agent ユーザーとしてインスタンスにログインできることを確認することが重要です。これを行う簡単な方法は、`sqlcmd` などのコマンドラインユーティリティを使用することです。

例:

```bash
# this example uses SQL Authentication
sqlcmd -S <INSTANCE_ENDPOINT> -U datadog -P <DATADOG_PASSWORD> -d master

# this example uses Windows Authentication
# Run this command in powershell via selecting the `run as user...` option to run as the ddagentuser
sqlcmd -S <INSTANCE_ENDPOINT> -d master -E
```

`datadog` ユーザーが SQL Server インスタンスにログインできない場合は、そのユーザーが存在することを確認してください。次に、[セットアップドキュメント][1]に記載されている権限をそのユーザーが持っていることを確認してください。Agent のサービスアカウントとしてコネクションと権限をテストするには、『[Agent の diagnose コマンドでセットアップを検証する](#agent-diagnose)』セクションで説明されている Agent diagnose コマンドを実行してください。Windows 認証は、Agent と同じホスト上で実行されている SQL Server インスタンスに Agent が接続する場合にサポートされます。

Microsoft もこのタイプのエラーをトラブルシューティングするために役立つドキュメントを提供しており、[こちらから参照][5]できます。

### SQL Server TCP コネクションエラー {#tcp-connection-error}

TCP コネクションの問題は、Agent のセットアップ構成に誤りがある場合によく発生します。ドライバーによって提供されるエラーメッセージは、必ずしも明確ではありません。

たとえば、次のエラーは TCP コネクションが失敗したために発生します。

```bash
TCP-connection(ERROR: getaddrinfo failed). Exception: unable to connect: could not open database requested by login
```

一般的なエラーを次に示します。

**「ユーザーはログインできませんでした」**: これは、Agent がホストへのコネクションの確立には成功したものの、何らかの理由でログインが拒否されたことを意味します。

トラブルシューティングするには、以下の手順に従います。

1. Agent のログイン資格情報を確認します。

2. sqlcmd を使用して、その資格情報を使って手動でログインを試みます。例: `sqlcmd -S localhost -U datadog -P ${SQL_PASSWORD} -d master`

**「ログインで要求されたデータベースを開けません」**: このエラーは、ネットワークの問題、または不明なデータベースが原因で発生します。

トラブルシューティングするには、以下の手順に従います。

1. Agent からデータベースへのネットワーク接続を確認するために、`telnet {host} {port}` を実行して Agent からホストへの TCP コネクションを確認します。

2. sqlcmd を使用して手動でログインを試し、構成されたデータベースに問題がないか確認します。例: `sqlcmd -S localhost -U datadog -P ${SQL_PASSWORD} -d master`

####  「Invalid connection string attribute」のため{#due-to-invalid-connection-string-attribute}

Windows では次の ADO プロバイダーがサポートされています: `SQLOLEDB`、`MSOLEDBSQL`、`MSOLEDBSQL19`、`SQLNCLI11`。

`SQLOLEDB` および `SQLNCLI11` プロバイダーでは、いくつかの問題が原因でエラーメッセージ `Invalid connection string attribute` が表示されることがあります。例:

```
datadog_checks.sqlserver.connection.SQLConnectionError:
Unable to connect to SQL Server for instance foo.com,1433 - master:
OperationalError(com_error(-2147352567, 'Exception occurred.',
(0, 'Microsoft OLE DB Provider for SQL Server',
'Invalid connection string attribute', None, 0, -2147467259), None),
'Error opening connection to "ConnectRetryCount=2;Provider=SQLOLEDB;Data Source=foo.com,1433;Initial Catalog=master;User ID=datadog;Password=******;"')
```

このエラーは、失敗の理由 (たとえば、不明なホスト名、TCPコネクションが確立されていない、無効なログイン資格情報、不明なデータベースなど) に関係なく表示されます。

エラーメッセージで HResult エラーコードを確認してください。これらは既知のコードの例です。

`-2147217843` **「ユーザーはログインできませんでした」**: これは、Agent がホストへのコネクションの確立には成功したものの、何らかの理由でログインが拒否されたことを意味します。

`-2147467259`**「ログインで要求されたデータベースを開けません」**: このエラーは、ネットワークの問題、または不明なデータベースが原因で発生します。

どちらの手順でも問題が解決しない場合、または表示されたエラーコードがリストにない場合、Datadog は `MSOLEDBSQL` ドライバーまたは `Microsoft ODBC Driver for SQL Server` の使用を推奨します。これらのドライバーはより詳細なエラーメッセージを表示するため、コネクションが失敗している理由のトラブルシューティングに役立ちます。

### SQL Server「Unable to connect: Adaptive Server is unavailable or does not exist」{#adaptive-server-unavailable}

このエラーは、`host` フィールドが正しく設定されていないことが原因で発生する場合があります。インテグレーションについては、`host`フィールドを `host:server,port` 構文で設定してください。

たとえば、`host` を次のように設定した場合:

```
host: sqlserver-foo.cfxxae8cilce.us-east-1.rds.amazonaws.com
```
ポートを追加し、代わりに次のように設定する必要があります。

```
host: sqlserver-foo.cfxxae8cilce.us-east-1.rds.amazonaws.com,1433
```

### SSL プロバイダー: The certificate chain was issued by an authority that is not trusted {#certificate-verify-fail}

#### Microsoft OLE DB Driver 2019 {#microsoft-ole-db-driver-2019}

このエラーは、[破壊的変更][7]が導入されたため、[`MSOLEDBSQL` 2019][6] ドライバーへのアップグレード後によく発生します。ドライバーの最新バージョンでは、SQL インスタンスへのすべてのコネクションはデフォルトで暗号化されます。

Microsoft OLE DB Driver for SQL Server の最新バージョンを使用しており、暗号化されたコネクションを必要とする SQL Server インスタンスに接続しようとしている場合は、以下の回避策のいずれかを使用できます。

1. 自己署名証明書とサーバーの Force Encryption 設定 (AWS 上の `rds.force_ssl=1`) を使用して、クライアントが暗号を使って接続するようにしている場合、以下を実行します。

   - クライアントの信頼チェーンの一部として信頼される証明書に変更します。
   - 自己署名証明書をクライアント上の信頼された証明書として追加します。
   - コネクション文字列に `Trust Server Certificate=True;` を追加します。

これについては、[Microsoft のドキュメント][7]で詳しく説明されています。

2. SQL Server インスタンスへの接続に暗号化が必要ない場合 (AWS 上の `rds.force_ssl=0`)、`Use Encryption for Data=False;` を含めるようにコネクション文字列を更新します。例:

  ```yaml
  instances:
    - host: <INSTANCE_ENDPOINT>,<PORT>
      connection_string: "Trust Server Certificate=True;Use Encryption for Data=False;"
      connector: adodbapi
      adoprovider: MSOLEDBSQL19
  ```

3. デフォルトで暗号化を使用しない [MSOLEDBSQL ドライバーの 2018 年版][8]をインストールします。ドライバーをインストールした後、`adoprovider` を `MSOLEDBSQL` に更新してください。例:

  ```yaml
  instances:
    - host: <INSTANCE_ENDPOINT>,<PORT>
      connection_string: "Trusted_Connection=yes;"
      connector: adodbapi
      adoprovider: MSOLEDBSQL
  ```

#### Microsoft OLE DB および ODBC ドライバーのその他のバージョン{#other-microsoft-ole-db-and-odbc-driver-versions}

`MSOLEDBSQL` 2019 以外の OLE DB ドライバーまたは ODBC ドライバーを使用している場合、このエラーはコネクション文字列に `TrustServerCertificate=yes` を設定することで解決できます。たとえば、`ODBC` ドライバーの場合、以下のようにします。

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

これは、古いバージョンの SQL Server ODBC ドライバーの既知の問題です。エラーメッセージ内のコネクション文字列を確認することで、Agent がどのバージョンのドライバーを使用しているかを確認できます。

たとえば、エラーメッセージのコネクション文字列に `Provider=SQL Server` が表示されている場合、ODBC ドライバーを新しいバージョンにアップグレードするとエラーが解消されます。

この問題の詳細については、こちらの [Microsoft ブログ投稿][9]を参照してください。

### 空のコネクション文字列 {#empty-connection-string}

Datadog の SQL Server チェックは `adodbapi` Python ライブラリに依存していますが、このライブラリには SQL Server へのコネクション文字列を作成する際に使用できる文字にいくつかの制限があります。Agent が SQL Server への接続で問題に遭遇し、Agent の collector.logs に以下のようなエラーが見つかる場合、`sqlserver.yaml` に `adodbapi` で問題を引き起こす文字が含まれている可能性があります。

```text
OperationalError: (KeyError('Python string format error in connection string->',), 'Error opening connection to ""')
```

現時点で、この特定の接続問題を引き起こすことがわかっている文字は `%` 文字のみです。`sqlserver.yaml` ファイルで `%` 文字を使用する必要がある (たとえば、Datadog SQL Server ユーザーのパスワードに `%` が含まれている) 場合、一つ一つの `%` の代わりに `%%` を2つ含めることで、その文字をエスケープする必要があります。

## 一般的な SQL Server ドライバーの問題の診断 {#common-driver-issues}

### データソース名が見つからず、デフォルトのドライバーが指定されていない {#data-source-name-not-found}

これは、Linux で ODBC ドライバーのデフォルト設定を使用している際によく見られるエラーです。これは、`/etc/odbcinst.ini` ファイルでドライバーに設定されている [DSN][10] が、Agent の設定で指定されているドライバー名と一致しない場合に発生する可能性があります。

たとえば、Agent のデフォルトの ODBC ドライバー (`{ODBC Driver 18 for SQL Server}`) を使用する場合、インスタンス設定に以下を含める必要があります。

```yaml
  connector: odbc
```

Agent が起動して SQL Server インスタンスへのコネクションを確立しようとすると、`/etc/odbcinst.ini` ファイルを参照してドライバーバイナリへのパスを探します。

たとえば、この `/etc/odbcinst.ini` ファイルでドライバーを次のように設定しているとします。

    

```text
    $ cat /etc/odbcinst.ini
    [ODBC Driver 18 for SQL Server]
    Description=Microsoft ODBC Driver 18 for SQL Server
    Driver=/opt/microsoft/msodbcsql/lib64/libmsodbcsql-13.1.so.7.0
    UsageCount=1
    ```

上記の例の DSN は `[ODBC Driver 18 for SQL Server]` であり、これは Agent が使用しているデフォルトのドライバー名と一致します。ドライバーの DSN が Agent が使用しているドライバー名と一致しない場合、`Data source not found` エラーが発生します。

インスタンス構成の `dsn` を、`/etc/odbcinst.ini` ファイルで設定されている内容と一致するように設定することが可能です。例:

    

```text
    $ cat /etc/odbcinst.ini
    [Custom]
    Description=Microsoft ODBC Driver 18 for SQL Server
    Driver=/opt/microsoft/msodbcsql/lib64/libmsodbcsql-13.1.so.7.0
    UsageCount=1
    ```

インスタンス構成で、`dsn` フィールドを次のように設定します。

```yaml
  connector: odbc
  dsn: "Custom"
```

### プロバイダーまたはドライバーが見つかりません {#provider-not-found}

このエラーメッセージの文言はドライバーによって異なる場合がありますが、通常 `ODBC` では次のように表示されます。

1. `Can't open lib .* file not found`
2. `Data source name not found.* and no default driver specified`

また、`MSOLEDBSQL` プロバイダーの場合、エラーメッセージは次のようになります。

  ```text
  Provider cannot be found. It may not be properly installed.
  ```

これは、Agent が実行されているホストにドライバーまたはプロバイダーが正しくインストールされていないことを意味します。選択したドライバーのインストール手順をすべて実行したことを確認してください。

Agent がドライバーを見つけられていない可能性があります。これは Linux 上の ODBC ドライバーでよく見られます。Linux で ODBC ドライバーをインストールする方法の詳細については、『[Linux ホストで SQL Server に接続する](#connecting-to-sql-server-on-a-linux-host)』セクションを参照してください。

ドライバーの選択については、Agentでドライバーを適切に設定する方法を説明した[『SQL Server ドライバーを選択する』セクション](#picking-a-sql-server-driver)を参照してください。

### Linux ホストで SQL Server に接続する{#connecting-to-sql-server-on-a-linux-host}

SQL Server (Linux または Windows でホストされているもの) を Linux ホストに接続するには、以下の手順に従います。

1. お使いの Linux ディストリビューション用の [Microsoft ODBC Driver][11] をインストールします。
   使用するドライバー名が不明な場合は、`/etc/odbcinst.ini` の先頭にある角括弧内で確認できます。

    ```text
    $ cat /etc/odbcinst.ini
    [ODBC Driver 13 for SQL Server]
    Description=Microsoft ODBC Driver 13 for SQL Server
    Driver=/opt/microsoft/msodbcsql/lib64/libmsodbcsql-13.1.so.7.0
    UsageCount=1
    ```
2. `odbc.ini` および `odbcinst.ini` ファイルを `/opt/datadog-agent/embedded/etc` フォルダーにコピーします。
3. 必要に応じて、pyodbc モジュールをインストールします。これは、Agent の Python 環境内で pip install pyodbc を実行することで行えます。例:

    ```shell
    $ sudo /opt/datadog-agent/embedded/bin/pip install pyodbc
    ```
3. SQL Server `conf.yaml` を odbc コネクタを使用するように構成し、`odbcinst.ini` ファイルに示されている通りに適切なドライバーを指定します。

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

### SQL Server ドライバーを選択する {#picking-a-driver}

Agent が SQL Server インスタンスに接続するには、[Microsoft ODBC ドライバー][12]または [OLE DB ドライバー][13]のいずれかをインストールする必要があります。

選択したドライバーによって、インスタンス構成の [connector][14] フィールドに設定する値が決まります。

たとえば、[Microsoft ODBC ドライバー][12]の場合は以下の通りです。

  ```yaml
  connector: odbc
  driver: '{ODBC Driver 18 for SQL Server}'
  ```

[OLE DB ドライバー][13]の場合は以下の通りです。

  ```yaml
  connector: adodbapi
  adoprovider: MSOLEDBSQL
  ```

これらの値は、コネクション文字列の `Provider` 部分にマッピングするために使用されます。

たとえば、`adoprovider: MSOLEDBSQL` を設定した場合、コネクション文字列には `Provider=MSOLEDBSQL` が含まれることになります。これは、インストールされているドライバーバージョンの名前と一致している必要があります。

[Microsoft OLE DBドライバー][13]の最新バージョンでは、ドライバー名が`MSOLEDBSQL`から`MSOLEDBSQL19`に変更されました。つまり、インスタンス設定は次のようになるはずです。

  ```yaml
  connector: adodbapi
  adoprovider: MSOLEDBSQL19
  ```

選択したドライバーの最新バージョンを使用することをお勧めします。

## その他の一般的な問題{#other-common-issues}

### SQL Server のユーザータグがクエリメトリクスとプランサンプルにない {#sql-server-user-tag-is-missing-on-the-query-metrics-and-plan-samples}

SQL Server の技術的な制約により、クエリを実行したユーザーを正しく収集できないため、クエリメトリクスとプランサンプルで `user` タグはサポートされなくなりました。

Query Activity イベントと Database Load メトリクスでは `user` タグを利用できます。

### CREATE PROCEDURE クエリがこれほど多いのはなぜですか{#why-are-there-so-many-create-procedure-queries}

7.40.0 より前のバージョンの Agent には、`PROCEDURE` 統計が過大にカウントされるバグが存在します。これにより、Database Monitoring のクエリメトリクス UI には `CREATE PROCEDURE...` の実行が多数表示されます。この問題を修正するには、Datadog Agent を最新バージョンにアップグレードしてください。

### SQL Server Agent Jobs が収集されず、「SELECT 権限がオブジェクト 'sysjobs' で拒否されました」というエラーが発生する{#sql-server-agent-jobs-are-not-being-collected-with-error-the-select-permission-was-denied-on-the-object-sysjobs}

SQL Server Agent Jobs のチェックには、`msdb` データベースに対する `SELECT` 権限が必要です。`The SELECT permission was denied on the object 'sysjobs'` というエラーが発生する場合は、AgentがSQL Serverインスタンスへの接続に使用しているユーザーに `SELECT` 権限を付与してください。

```SQL
USE msdb;
CREATE USER datadog FOR LOGIN datadog;
GRANT SELECT to datadog;
```

## 既知の制限{#known-limitations}

### SQL Server 2012{#sql-server-2012}

SQL Server 2012 では、以下のメトリクスは使用できません。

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

デッドロックの収集 (`collect_deadlocks: enabled: true`) は、SQL Server 2012 でサポートされません。収集クエリは、SQL Server 2016 で導入された T-SQL 演算子である `AT TIME ZONE` を使用します。SQL Server 2012 でこの機能を有効にすると、チェックが実行されるたびにクエリ構文エラー (`Incorrect syntax near 'AT'`) が発生します。このエラーを回避するには、インスタンス構成で `collect_deadlocks: enabled: false` を設定してください。

### SQL Server 2014{#sql-server-2014}

SQL Server 2014 では、以下のメトリクスは使用できません。

- `sqlserver.ao.secondary_lag_seconds`
- `sqlserver.latches.latch_wait_time`

デッドロックの収集 (`collect_deadlocks: enabled: true`) は、SQL Server 2014 でサポートされません。収集クエリは、SQL Server 2016 で導入された T-SQL 演算子である `AT TIME ZONE` を使用します。SQL Server 2014 でこの機能を有効にすると、チェックが実行されるたびにクエリ構文エラー (`Incorrect syntax near 'AT'`) が発生します。このエラーを回避するには、インスタンス構成で `collect_deadlocks: enabled: false` を設定してください。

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