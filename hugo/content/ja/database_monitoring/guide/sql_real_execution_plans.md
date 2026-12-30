---
description: 拡張イベントセッションから、実行時間の長い SQL Server ステートメントの実際の実行プランを、実行時のパラメータ値とともに収集します。
further_reading:
- link: /database_monitoring/
  tag: ドキュメント
  text: データベースモニタリング
- link: /database_monitoring/setup_sql_server/
  tag: ドキュメント
  text: SQL Server のセットアップ
- link: /database_monitoring/guide/sql_extended_events/
  tag: ドキュメント
  text: SQL Server でのクエリ完了およびクエリエラー収集の構成
- link: /database_monitoring/guide/parameterized_queries/
  tag: ドキュメント
  text: データベースモニタリングによる SQL クエリパラメータ値のキャプチャ
- link: /database_monitoring/setup_sql_server/troubleshooting/
  tag: ドキュメント
  text: SQL Server 向けデータベースモニタリングのトラブルシューティング
title: SQL Server での実際の実行プランの収集
---
この機能は、Extended Events (拡張イベント、XE) を使用して、低速な SQL Server クエリの実際の実行プランを収集します。デフォルトでは、データベースモニタリングは推定プランを収集します。これは、SQL Server がクエリをどのように実行しようとしていたかを示すものです。実際の実行プランは、特定の 1 回の実行中に何が起こったかを示します。これには以下が含まれます。

- 実行時のパラメータ値（プランのコンパイル時に使用されたパラメータ値の隣に表示）
- 各演算子の実際の行数と実行回数
- ステートメントのメモリ許可、並列度、経過時間、および CPU 時間

このデータは、以下の目的で役立ちます。

- 特定の実行が低速であった理由の把握
- 不適切なプランにつながるパラメータ値の特定
- メモリ許可と並列度の調査

## 仕組み {#how-it-works}

`datadog_query_plans`という名前の [Extended Events][2] セッションを作成します。SQL Server は、セッションで設定した実行時間を超える各ステートメントの実際の実行プランを書き込みます。エージェントは 10 秒ごとにセッションを読み取り、プランを Datadog に送信します。

エージェントはセッションの作成、変更、開始、停止を行いません。プランの量を制限するため、クエリおよびプラン形状ごとに 1 時間あたり最大 4 つのプランを収集し、最も実行時間が長かったものを保持します。

## イベントの選択 {#choose-an-event}

セッションでは、次の2つのイベントのいずれかを使用します。

| | 軽量（デフォルト） | 詳細 |
|---|---|---|
| イベント | `query_post_execution_plan_profile` | `query_post_execution_showplan` |
| SQL Serverプロファイリング | [軽量プロファイリング][3] | 標準プロファイリング |
| パラメータ値、実際の行数、メモリ許可、並列度、およびステートメント時間 | はい | はい |
| 各演算子の CPU 時間、経過時間、読み取り回数 | いいえ | はい |
| 待機統計およびスピル警告 | いいえ | はい |
| オーバーヘッド | 低い | 高い（[オーバーヘッド](#overhead)を参照） |

Datadogでは、軽量イベントの使用を推奨しています。特定の問題を調査するために詳細が必要な場合は、たとえば短い時間帯に、詳細イベントを使用してください。

## 開始前の確認 {#before-you-begin}

このガイドの手順に従う前に、[SQL Server][4] インスタンスのデータベースモニタリングを設定する必要があります。

サポートされているデータベース
: SQL Server 2019 以降、SQL Server 2017 CU14 以降、Azure SQL Database、および Azure SQL Managed Instance

サポートされているデプロイメント
: セルフホスト、Amazon RDS、Google Cloud SQL、Azure SQL Database、およびAzure SQL Managed Instance

サポートされているエージェントのバージョン
: 7.87.0+

権限
: エージェントには、データベースモニタリングのセットアップに必要な権限以外の権限は必要ありません。セッションを作成するには、`ALTER ANY EVENT SESSION` 権限 (Azure SQL Database の場合は `ALTER ANY DATABASE EVENT SESSION`) を持つログインを使用します。

## オーバーヘッド {#overhead}

セッションの実行中、SQL Server はサーバー上のすべてのステートメントをプロファイリングし、実際の実行プランを生成します。セッション内の実行時間フィルターはキャプチャされるプランの数を制限しますが、プロファイリングのコストは制限しません。

Datadog による SQL Server 2019、2022、および 2025 でのテストでは、セッションにより各ステートメントに以下の CPU 時間が追加されました。本番環境でセッションを実行する前に、独自のワークロードでオーバーヘッドを測定します。

| イベント | 小さなステートメント | 30 ms 以上のステートメント |
|---|---|---|
| 軽量 | 約 0.25 ms、または 1 秒あたり 10,000 ステートメントの場合で CPU コア約 2～2.5 個分 | 0～1% |
| 詳細 | 約 0.35 ms | 2～4% |

<div class="alert alert-warning">他のツールのセッションがオーバーヘッドを増加させる可能性があります。サーバー上のいずれかのセッションが使用している場合 <code>query_post_execution_showplan</code>、SQL Serverは軽量イベントに対しても標準のプロファイリングを使用します。</div>

多数の短いステートメントが実行される高負荷の OLTP (オンライントランザクション処理) サーバーでは、Datadog は [時間枠を設けてセッションを実行すること](#run-the-session-in-time-windows)を推奨します。

## セットアップ {#setup}

### セッションの作成 {#create-the-session}

管理者としてデプロイメント用のスクリプトを実行します。セッションには `datadog_query_plans` という名前を付ける必要があり、スクリプト内のアクションを含める必要があります。`WHERE` 句では: 

- `duration > 1000000` は、1 秒を超えて実行されるステートメントをキャプチャします。(`duration` はマイクロ秒単位です。)
- `sqlserver.username <> N'datadog'`エージェント自身のクエリを除外します。`datadog` をエージェントのログイン名に置き換えます。

詳細イベントを使用するには、スクリプト内の `query_post_execution_plan_profile` を `query_post_execution_showplan` に置き換えます。

**注**: `datadog_query_completions` セッションでも  を使用している場合、`TRACK_CAUSALITY = ON` は各プランを同じリクエストの [クエリ完了イベント][5] にリンクします。

{{< tabs >}}
{{% tab "セルフホスト型" %}}

セッションは、SQL Server のログディレクトリ内のファイルにプランを書き込みます。

```sql
CREATE EVENT SESSION datadog_query_plans ON SERVER
ADD EVENT sqlserver.query_post_execution_plan_profile (
    ACTION (sqlserver.database_name, sqlserver.session_id, sqlserver.request_id, sqlserver.username,
            sqlserver.client_app_name, sqlserver.client_hostname, sqlserver.query_hash,
            sqlserver.query_plan_hash, sqlserver.plan_handle, sqlserver.tsql_frame)
    WHERE duration > 1000000 AND sqlserver.username <> N'datadog'
)
ADD TARGET package0.event_file (SET filename = N'datadog_query_plans', max_file_size = 64, max_rollover_files = 4)
WITH (MAX_MEMORY = 8192 KB, EVENT_RETENTION_MODE = ALLOW_SINGLE_EVENT_LOSS,
      MAX_DISPATCH_LATENCY = 30 SECONDS, TRACK_CAUSALITY = ON, STARTUP_STATE = ON);
GO
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = START;
```

{{% /tab %}}
{{% tab "Amazon RDS" %}}

拡張イベントは、Amazon RDS for SQL Server の Enterprise エディションおよび Standard エディションで利用可能です。RDS では、ファイルターゲットは `D:\rdsdbdata\log` ディレクトリ内のみに許可されており、セッションメモリは `xe_session_max_memory` パラメータで指定された値に制限されます (デフォルトは 4 MB です)。詳細については、[Using extended events with Amazon RDS for Microsoft SQL Server][1] を参照します。

```sql
CREATE EVENT SESSION datadog_query_plans ON SERVER
ADD EVENT sqlserver.query_post_execution_plan_profile (
    ACTION (sqlserver.database_name, sqlserver.session_id, sqlserver.request_id, sqlserver.username,
            sqlserver.client_app_name, sqlserver.client_hostname, sqlserver.query_hash,
            sqlserver.query_plan_hash, sqlserver.plan_handle, sqlserver.tsql_frame)
    WHERE duration > 1000000 AND sqlserver.username <> N'datadog'
)
ADD TARGET package0.event_file (
    SET filename = N'D:\rdsdbdata\log\datadog_query_plans.xel', max_file_size = 64, max_rollover_files = 4)
WITH (MAX_MEMORY = 4096 KB, EVENT_RETENTION_MODE = ALLOW_SINGLE_EVENT_LOSS,
      MAX_DISPATCH_LATENCY = 30 SECONDS, TRACK_CAUSALITY = ON, STARTUP_STATE = ON);
GO
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = START;
```

**注**: マルチ AZ (可用性ゾーン) デプロイメントでは、RDS はセッションをスタンバイレプリカにコピーしません。フェイルオーバー後、新しいプライマリでセッションを開始します。セッションが存在しない場合は、先に作成します。

[1]: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/SQLServer.ExtendedEvents.html
{{% /tab %}}
{{% tab "Google Cloud SQL" %}}

Cloud SQL for SQL Server では、ファイルターゲットは `/var/opt/mssql/xevents/` ディレクトリ内のみに許可されており、セッションのメモリ、ファイルサイズ、およびディスパッチ待機時間が制限されます。詳細については、[Analyze database performance with Extended Events][1] を参照します。

```sql
CREATE EVENT SESSION datadog_query_plans ON SERVER
ADD EVENT sqlserver.query_post_execution_plan_profile (
    ACTION (sqlserver.database_name, sqlserver.session_id, sqlserver.request_id, sqlserver.username,
            sqlserver.client_app_name, sqlserver.client_hostname, sqlserver.query_hash,
            sqlserver.query_plan_hash, sqlserver.plan_handle, sqlserver.tsql_frame)
    WHERE duration > 1000000 AND sqlserver.username <> N'datadog'
)
ADD TARGET package0.event_file (
    SET filename = N'/var/opt/mssql/xevents/datadog_query_plans.xel', max_file_size = 64, max_rollover_files = 4)
WITH (MAX_MEMORY = 8192 KB, EVENT_RETENTION_MODE = ALLOW_SINGLE_EVENT_LOSS,
      MAX_DISPATCH_LATENCY = 30 SECONDS, TRACK_CAUSALITY = ON, STARTUP_STATE = ON);
GO
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = START;
```

**注**: Cloud SQL は、既存の読み取りレプリカにセッションをコピーしません。読み取りレプリカでプランを収集するには、そのレプリカ上でセッションを作成します。

[1]: https://cloud.google.com/sql/docs/sqlserver/extended-events
{{% /tab %}}
{{% tab "Azure SQL Database" %}}

Azure SQL Database では、セッションはデータベースにスコープ設定されます。エージェントが接続する各データベースで作成します。

セッションは、プランを Azure Blob Storage に書き込むか、メモリ内に保持できます。Blob Storage はより多くのプランを保持できるため、推奨されるオプションです。

#### プランを Azure Blob Storage に書き込む {#write-the-plans-to-azure-blob-storage}

1. [Azure Storage で event_file ターゲットを使用したイベントセッションを作成する][1] で説明されているように、このセッション用のストレージアカウントとコンテナーを作成します。Agent は、名前が `datadog_query_plans` で始まるコンテナー内のすべてのブロブを読み取るため、専用のコンテナーを使用します。

2. データベース内に、コンテナーの資格情報を作成します。資格情報の名前は、末尾にスラッシュがないコンテナー URL にする必要があります。SAS (共有アクセス署名) トークンまたはサーバーのマネージド ID を使用できます: 
   - SAS トークンには、`Read`、`Write`、`Delete`、`List` の権限、IP アドレス制限がないこと、セッション終了後の有効期限が必要です。
   - マネージド ID には、コンテナーに対する **Storage Blob Data Contributor** ロールが必要です。

   ```sql
   CREATE DATABASE SCOPED CREDENTIAL [https://<STORAGE_ACCOUNT>.blob.core.windows.net/<CONTAINER>]
   WITH IDENTITY = 'SHARED ACCESS SIGNATURE', SECRET = '<SAS_TOKEN>';
   -- With the managed identity, use: WITH IDENTITY = 'MANAGED IDENTITY';
   ```

3. セッションを作成して開始します:

   ```sql
   CREATE EVENT SESSION datadog_query_plans ON DATABASE
   ADD EVENT sqlserver.query_post_execution_plan_profile (
       ACTION (sqlserver.database_name, sqlserver.session_id, sqlserver.request_id, sqlserver.username,
               sqlserver.client_app_name, sqlserver.client_hostname, sqlserver.query_hash,
               sqlserver.query_plan_hash, sqlserver.plan_handle, sqlserver.tsql_frame)
       WHERE duration > 1000000 AND sqlserver.username <> N'datadog'
   )
   ADD TARGET package0.event_file (
       SET filename = N'https://<STORAGE_ACCOUNT>.blob.core.windows.net/<CONTAINER>/datadog_query_plans.xel',
           max_file_size = 64)
   WITH (MAX_MEMORY = 8192 KB, EVENT_RETENTION_MODE = ALLOW_SINGLE_EVENT_LOSS,
         MAX_DISPATCH_LATENCY = 30 SECONDS, TRACK_CAUSALITY = ON, STARTUP_STATE = ON);
   GO
   ALTER EVENT SESSION datadog_query_plans ON DATABASE STATE = START;
   ```

**注**: SQL Server は古いブロブを削除しません。削除するには、[Azure Storage 管理ポリシー][2]を使用します。

#### プランをメモリ内に保持する {#keep-the-plans-in-memory}

前のスクリプトで、`event_file` ターゲットの代わりに `ring_buffer` ターゲットを使用します: 

```sql
ADD TARGET package0.ring_buffer (SET MAX_MEMORY = 4096)
```

リングバッファには約 120 個の小さなプランが保持されます。バッファがいっぱいになると、新しいプランが最も古いプランを置き換え、置き換えられたプランは復元できません。Agent がプランを読み取る前にプランが失われるのを防ぐには、`WHERE` 句の期間を長くしてセッションがキャプチャするプランの数を減らすか、Agent の設定で `collection_interval` を下げて Agent がセッションを読み取る頻度を増やします。

[1]: https://learn.microsoft.com/en-us/sql/relational-databases/extended-events/targets-for-extended-events-in-sql-server#create-an-event-session-with-event_file-target-in-azure-storage
[2]: https://learn.microsoft.com/en-us/azure/storage/blobs/lifecycle-management-overview
{{% /tab %}}
{{% tab "Azure SQL Managed Instance" %}}

セッションは、プランを Azure Blob Storage に書き込むか、メモリ内に保持できます。Blob Storageはより多くのプランを保持できるため、推奨されるオプションです。

#### プランをAzure Blob Storageに書き込む {#write-the-plans-to-azure-blob-storage-1}

1. [Azure Storage で event_file ターゲットを使用してイベントセッションを作成する][1]で説明されているように、このセッション用のストレージアカウントとコンテナーを作成します。Agent は、名前が `datadog_query_plans` で始まるコンテナー内のすべてのブロブを読み取るため、専用のコンテナーを使用します。

2. `master` データベースで、コンテナーの資格情報を作成します。資格情報の名前は、末尾にスラッシュがないコンテナー URL にする必要があります。SAS トークンまたはマネージドインスタンスのマネージド ID を使用できます: 
   - SAS トークンには、`Read`、`Write`、`Delete`、`List` の権限、IP アドレス制限がないこと、セッション終了後の有効期限が必要です。
   - マネージド ID には、コンテナーに対する **Storage Blob Data Contributor** ロールが必要です。

   ```sql
   USE master;
   IF NOT EXISTS (SELECT 1 FROM sys.symmetric_keys WHERE name = '##MS_DatabaseMasterKey##')
       CREATE MASTER KEY ENCRYPTION BY PASSWORD = '<PASSWORD>';
   CREATE CREDENTIAL [https://<STORAGE_ACCOUNT>.blob.core.windows.net/<CONTAINER>]
   WITH IDENTITY = 'SHARED ACCESS SIGNATURE', SECRET = '<SAS_TOKEN>';
   -- With the managed identity, use: WITH IDENTITY = 'MANAGED IDENTITY';
   ```

3. セッションを作成して開始します:

   ```sql
   CREATE EVENT SESSION datadog_query_plans ON SERVER
   ADD EVENT sqlserver.query_post_execution_plan_profile (
       ACTION (sqlserver.database_name, sqlserver.session_id, sqlserver.request_id, sqlserver.username,
               sqlserver.client_app_name, sqlserver.client_hostname, sqlserver.query_hash,
               sqlserver.query_plan_hash, sqlserver.plan_handle, sqlserver.tsql_frame)
       WHERE duration > 1000000 AND sqlserver.username <> N'datadog'
   )
   ADD TARGET package0.event_file (
       SET filename = N'https://<STORAGE_ACCOUNT>.blob.core.windows.net/<CONTAINER>/datadog_query_plans.xel',
           max_file_size = 64)
   WITH (MAX_MEMORY = 8192 KB, EVENT_RETENTION_MODE = ALLOW_SINGLE_EVENT_LOSS,
         MAX_DISPATCH_LATENCY = 30 SECONDS, TRACK_CAUSALITY = ON, STARTUP_STATE = ON);
   GO
   ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = START;
   ```

**注**: SQL Server は古いブロブを削除しません。削除するには、[Azure Storage 管理ポリシー][2]を使用します。

#### プランをメモリ内に保持する {#keep-the-plans-in-memory-1}

前のスクリプトで `event_file` ターゲットを `ring_buffer` ターゲットに置き換えて使用します: 

```sql
ADD TARGET package0.ring_buffer (SET MAX_MEMORY = 4096)
```

リングバッファには約 120 個の小さなプランが保持されます。バッファがいっぱいになると、新しいプランが最も古いプランを置き換え、置き換えられたプランは復元できません。Agent がプランを読み取る前にプランが失われるのを防ぐには、`WHERE` 句の期間を長くしてセッションがキャプチャするプランの数を減らすか、Agent の設定で `collection_interval` を下げて Agent がセッションを読み取る頻度を増やします。

[1]: https://learn.microsoft.com/en-us/sql/relational-databases/extended-events/targets-for-extended-events-in-sql-server#create-an-event-session-with-event_file-target-in-azure-storage
[2]: https://learn.microsoft.com/en-us/azure/storage/blobs/lifecycle-management-overview
{{% /tab %}}
{{< /tabs >}}

### Agent の設定 {#configure-the-agent}

Datadog Agent の設定で、`sqlserver.d/conf.yaml` 内の `collect_xe` の下にある `query_plans` を有効にし、[Agent を再起動][7]します。利用可能なすべての設定オプションについては、[サンプルの conf.yaml.example][6]を参照します。

```yaml
instances:
  - dbm: true
    host: '<HOSTNAME>,<PORT>'
    # ...
    collect_xe:
      query_plans:
        enabled: true
```

`collect_xe.query_plans` の下に以下のオプションを設定することもできます: 

| オプション | 説明 | デフォルト |
|---|---|---|
| `collection_interval` | Agent がセッションを読み取る頻度 (秒単位)。| `10` |
| `max_events` | 各収集時に Agent が読み取るイベントの最大数。| `1000` |
| `samples_per_hour_per_query` | クエリおよびプラン形状ごとに 1 時間あたりに収集されるプランの最大数。| `4` |
| `max_plan_size_bytes` | このサイズを超えるプランはスキップされます。| `1000000` |

**注**: 初回の収集時、Agent はセッション内の最新のプランから読み取りを開始します。Agent の起動前にキャプチャされたプランは送信されません。

### 時間枠を指定してセッションを実行 {#run-the-session-in-time-windows}

オーバーヘッドを制限するために、問題の調査中やオフピーク時など、特定の時間帯のみセッションを実行することができます。`STARTUP_STATE = OFF`でセッションを作成し、以下のコマンドで開始および停止します。SQL Server Agent ジョブを使用してスケジュールを設定できます。

```sql
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = START;
ALTER EVENT SESSION datadog_query_plans ON SERVER STATE = STOP;
```

Azure SQL Database では、`ON SERVER` を `ON DATABASE` に置き換えます。`ring_buffer` ターゲットでセッションを停止すると、保持されているプランは破棄されます。セッションが停止している間、Agent はセッションが見つからないと報告します。

**注**: SQL Server 2017 では、セッションの開始と停止によって軽量プロファイリングのオンとオフが切り替わります。頻繁に開始と停止を繰り返す場合、Microsoft はサーバー全体で軽量プロファイリングをオンに保つために[トレース フラグ 7412][8]の使用を推奨しています。

セッションを削除するには、`DROP EVENT SESSION datadog_query_plans ON SERVER;` を実行します。

## データプライバシー {#data-privacy}

Agent は、各プランを送信する前に、パラメータ値やステートメントテキストを含むプラン内の値を難読化します。[`collect_raw_query_statement`][9]を有効にすると、Agent は各プランの未加工のコピーも送信します。**Database Monitoring Parameterized Queries Read** [権限][10]を持つユーザーのみが、未加工のプランを参照できます。

セッションのファイルとブロブには未加工の値を含むプランが格納されるため、これらへのアクセスを制限してください。

## API を使用して実際のプランをクエリする {#query-real-plans-with-the-api}

実際のプランとは、`@db.plan.type:real` 属性を持つプランイベントのことです。例えば、クエリの実際のプランを取得するには、`dbm_type:plan @db.plan.type:real @db.query_signature:<QUERY_SIGNATURE>` を検索します。詳細については、[Building Applications with the Database Monitoring API][11]を参照します。

最も有用な属性は以下のとおりです: 

| 属性 | 説明 |
|-----------|-------------|
| `@db.plan.source` | プランをキャプチャした XE (拡張イベント) イベント: `xe_query_post_execution_plan_profile` または `xe_query_post_execution_showplan`。|
| `@db.plan.definition` | 難読化された実行プランの XML。|
| `@db.plan.signature` | クエリプランハッシュ。同じプラン形状の推定プランは、同じシグネチャを持ちます。|
| `@db.query_signature` | [クエリメトリック][1]と同じクエリシグネチャ。|
| `@db.statement` | 難読化されたステートメント。|
| `@db.plan.collection_errors` | `statement_text_unavailable`Agent がプランを読み取る前にステートメントがプランキャッシュから消えた場合。|
| `@sqlserver.query_start`、`@sqlserver.duration_ms` |  実行の開始時刻と経過時間 (ミリ秒単位)。|
| `@sqlserver.cpu_time` | 実行の CPU (中央処理装置) 時間 (マイクロ秒単位)。|
| `@sqlserver.dop` | 実際の並列度。|
| `@sqlserver.granted_memory_kb`、`@sqlserver.used_memory_kb` |  ステートメントに割り当てられたメモリと、使用されたメモリ。|
| `@sqlserver.database_name`、`@sqlserver.username`、`@sqlserver.client_app_name` |  実行のデータベース、ユーザー、およびアプリケーション。|

## トラブルシューティング {#troubleshooting}

Agent は、収集のたびにセッションを確認します。Agent の[`diagnose` コマンド][12]を実行して、`query-plans-xe-session` 診断としてセッションを確認することもできます。

| 問題 | Agent が報告する内容 | 解決策 |
|---|---|---|
| セッションが存在しないか、停止しています。| このページへのリンクを含む Agent のログの警告と、`query_plans_xe_session_missing` ヘルスイベント。| [セッションを作成](#create-the-session)するか、開始します。Azure SQL Database では、Agent が接続するデータベース内に作成します。[時間枠を指定した](#run-the-session-in-time-windows)セッションが停止している間は、この警告が表示されることが想定されています。|
| セッションには`event_file`または`ring_buffer`ターゲットがありません。| `query_plans_xe_target_unsupported`ヘルスイベント。| セッションを削除し、お使いのデプロイに対応するスクリプトを使用して再作成します。|
| セッションはサポートされているイベントを使用していません。| `diagnose`コマンドからの警告。| セッションを削除し、2 つのイベントのいずれかを使用して再作成します。|
| `CREATE EVENT SESSION`は、イベントまたはアクションが存在しないため失敗します。| | SQL Server のバージョンを確認します。軽量イベントには、SQL Server 2019 以降、または SQL Server 2017 CU14 以降が必要です。|

### 一部の実行でプランが欠落しています {#plans-are-missing-for-some-executions}

セッションは、その`WHERE`句に一致する実行のみをキャプチャします。`ring_buffer` ターゲットを使用すると、Agent による 2 回の読み取りの間にプランが失われる可能性もあります。さらに、Agent は以下をスキップします。

- クエリとプラン形状ごとの `samples_per_hour_per_query` 制限を超えるプラン
- `max_plan_size_bytes`を超えるサイズのプラン、または1回の収集でプランの合計サイズが約64 MBを超える場合のプラン
- 実行時統計のないプラン
- ステートメントのコンパイル中に SQL Server が実行する統計更新のプラン

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/database_monitoring/query_metrics/
[2]: https://learn.microsoft.com/en-us/sql/relational-databases/extended-events/extended-events
[3]: https://learn.microsoft.com/en-us/sql/relational-databases/performance/query-profiling-infrastructure
[4]: /ja/database_monitoring/setup_sql_server/
[5]: /ja/database_monitoring/guide/sql_extended_events/
[6]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/datadog_checks/sqlserver/data/conf.yaml.example
[7]: /ja/agent/configuration/agent-commands/#restart-the-agent
[8]: https://learn.microsoft.com/en-us/sql/t-sql/database-console-commands/dbcc-traceon-trace-flags-transact-sql
[9]: /ja/database_monitoring/guide/parameterized_queries/
[10]: /ja/account_management/rbac/permissions/#database-monitoring
[11]: /ja/database_monitoring/guide/build_apps_with_dbm_api/
[12]: /ja/agent/configuration/agent-commands/#other-commands