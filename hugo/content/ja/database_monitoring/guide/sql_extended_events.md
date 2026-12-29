---
aliases:
- /ja/database_monitoring/sql_extended_events
further_reading:
- link: /database_monitoring/
  tag: ドキュメント
  text: データベース監視
- link: /database_monitoring/setup_sql_server/
  tag: ドキュメント
  text: SQL Server のセットアップ
- link: /database_monitoring/guide/parameterized_queries/
  tag: ドキュメント
  text: パラメータ値を使用したクエリキャプチャの設定
- link: /database_monitoring/troubleshooting/
  tag: ドキュメント
  text: データベース監視のトラブルシューティング
title: SQL Server でのクエリ完了およびクエリエラーキャプチャの設定
---
この機能は、拡張イベント (XE) を使用して、SQL Server インスタンスからクエリ完了イベントとクエリエラーイベントを収集します。これにより、以下を可視化できます。
- パラメータ値を含む SQL クエリのメトリクスと動作
- 実行中に発生したエラーおよびタイムアウト

さまざまなデータベースシステムでのクエリパラメータのキャプチャについては、[パラメータ値を使用したクエリキャプチャの設定][1]を参照します。

[1]: /ja/database_monitoring/guide/parameterized_queries/

このデータは、以下の目的で役立ちます。
- パフォーマンス分析
- アプリケーションの動作のデバッグ
- 予期しないエラーやタイムアウトの監査


## 開始する前に {#before-you-begin}

このガイドを続ける前に、[SQL Server][1] インスタンスのデータベース監視を設定する必要があります。


サポートされているデータベース
: SQL Server

サポートされているデプロイメント
: すべてのデプロイタイプ。

サポートされている Agent バージョン
: 7.67.0+

## セットアップ {#setup}
{{< tabs >}}
{{% tab "Azure以外のSQL Server" %}}

1. SQL Server インスタンスで、以下の拡張イベント (XE) セッションを作成します。これらのセッションは、インスタンス内の任意のデータベースで作成できます。

`datadog_query_completions` XE セッションは、RPC(リモートプロシージャコール) 呼び出し、SQL バッチ、ストアドプロシージャからの長時間実行される SQL クエリ (1 秒超) をキャプチャします。

```sql
-- Query completions: RPC, batch, and stored procedure events
IF EXISTS (
    SELECT * FROM sys.server_event_sessions WHERE name = 'datadog_query_completions'
)
    DROP EVENT SESSION datadog_query_completions ON SERVER;
GO

CREATE EVENT SESSION datadog_query_completions ON SERVER -- datadog requires this exact session name
ADD EVENT sqlserver.rpc_completed ( -- capture remote procedure call completions
    ACTION ( -- datadog requires these exact actions for rpc_completed
        sqlserver.sql_text,
        sqlserver.database_name,
        sqlserver.username,
        sqlserver.client_app_name,
        sqlserver.client_hostname,
        sqlserver.session_id,
        sqlserver.request_id
    )
    WHERE (
        duration > 1000000 AND -- in microseconds, limit to queries with duration greater than 1 second
        sql_text <> ''
    )
),
ADD EVENT sqlserver.sql_batch_completed( -- capture batch completions
    ACTION ( -- datadog requires these exact actions for sql_batch_completed
        sqlserver.sql_text,
        sqlserver.database_name,
        sqlserver.username,
        sqlserver.client_app_name,
        sqlserver.client_hostname,
        sqlserver.session_id,
        sqlserver.request_id
    )
    WHERE (
        duration > 1000000 AND -- in microseconds, limit to queries with duration greater than 1 second
        sql_text <> ''
    )
),
ADD EVENT sqlserver.module_end( -- capture stored procedure completions
    SET collect_statement = (1)
    ACTION ( -- datadog requires these exact actions for module_end
        sqlserver.sql_text,
        sqlserver.database_name,
        sqlserver.username,
        sqlserver.client_app_name,
        sqlserver.client_hostname,
        sqlserver.session_id,
        sqlserver.request_id
    )
    WHERE (
        duration > 1000000 AND -- in microseconds, limit to queries with duration greater than 1 second
        sql_text <> ''
    )
)
ADD TARGET package0.ring_buffer -- do not change, datadog is only configured to read from ring buffer at this time
(
  SET MAX_MEMORY = 1024
)
WITH (
    MAX_MEMORY = 1024 KB, -- do not exceed 1024, values above 1 MB may result in data loss due to SQLServer internals
    TRACK_CAUSALITY = ON, -- allows datadog to correlate related events across activity ID
    EVENT_RETENTION_MODE = ALLOW_SINGLE_EVENT_LOSS,
    MAX_DISPATCH_LATENCY = 30 SECONDS,
    MEMORY_PARTITION_MODE = PER_NODE, -- improves performance on multi-core systems (not supported on RDS)
    STARTUP_STATE = ON
);

ALTER EVENT SESSION datadog_query_completions ON SERVER STATE = START;
GO
```

datadog_query_errors XE セッションは、[重大度 11 以上][1]の SQL エラーとクエリタイムアウト ([アテンションイベント][2]とも呼ばれます) をキャプチャし、Datadog がクエリの失敗とタイムアウトを報告できるようにします。

```sql
-- Errors and timeouts: SQL errors and attention events
IF EXISTS (
    SELECT * FROM sys.server_event_sessions WHERE name = 'datadog_query_errors'
)
    DROP EVENT SESSION datadog_query_errors ON SERVER;
GO
CREATE EVENT SESSION datadog_query_errors ON SERVER
ADD EVENT sqlserver.error_reported(
    ACTION( -- datadog requires these exact actions for error_reported
        sqlserver.sql_text,
        sqlserver.database_name,
        sqlserver.username,
        sqlserver.client_app_name,
        sqlserver.client_hostname,
        sqlserver.session_id,
        sqlserver.request_id
    )
    WHERE severity >= 11
),
ADD EVENT sqlserver.attention(
    ACTION( -- datadog requires these exact actions for attention
        sqlserver.sql_text,
        sqlserver.database_name,
        sqlserver.username,
        sqlserver.client_app_name,
        sqlserver.client_hostname,
        sqlserver.session_id,
        sqlserver.request_id
    )
)
ADD TARGET package0.ring_buffer -- do not change, datadog is only configured to read from ring buffer at this time
(
  SET MAX_MEMORY = 1024
)
WITH (
    MAX_MEMORY = 1024 KB, -- do not change, setting this larger than 1 MB may result in data loss due to SQLServer internals
    EVENT_RETENTION_MODE = ALLOW_SINGLE_EVENT_LOSS,
    MAX_DISPATCH_LATENCY = 30 SECONDS,
    MEMORY_PARTITION_MODE = PER_NODE, -- improves performance on multi-core systems (not supported on RDS)
    STARTUP_STATE = ON
);

ALTER EVENT SESSION datadog_query_errors ON SERVER STATE = START;
GO
```

   **注**: Amazon RDS for SQL Server を使用している場合は、このオプションは RDS インスタンスでサポートされていないため、両方のセッション構成から `MEMORY_PARTITION_MODE = PER_NODE` 行を削除します。

2. Datadog Agent の構成で、`sqlserver.d/conf.yaml` 内の `collect_xe` を有効にします。
利用可能なすべての構成オプションについては、[sample conf.yaml.example][3]を参照します。

```yaml
  collect_xe:
    query_completions:
      enabled: true
    query_errors:
      enabled: true
```
パラメータ値を含むクエリステートメントを収集するには、`sqlserver.d/conf.yaml` 内の `collect_raw_query_statement` を有効にします。パラメータのキャプチャについては、[パラメータ値を使用したクエリキャプチャの設定][1]を参照します。

```yaml
  collect_raw_query_statement:
    enabled: true
```

<div class="alert alert-info">生のクエリステートメントには、機密情報（クエリテキスト内のパスワードなど）や個人を特定できる情報が含まれている可能性があります。このオプションを有効にすると、Datadog はクエリサンプルに含まれる生のクエリステートメントを収集して取り込めるようになります。このオプションはデフォルトで無効になっています。</div>

[1]: https://learn.microsoft.com/en-us/sql/relational-databases/errors-events/database-engine-error-severities
[2]: https://learn.microsoft.com/en-us/sql/relational-databases/event-classes/attention-event-class
[3]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/datadog_checks/sqlserver/data/conf.yaml.example
{{% /tab %}}

{{% tab "Azure DB" %}}

1. Azure SQL Server データベースで、以下の拡張イベント (XE) セッションを作成します。

`datadog_query_completions` XE セッションは、RPC 呼び出し、SQL バッチ、ストアドプロシージャからの長時間実行される SQL クエリ (1 秒超) をキャプチャします。

```sql
-- Query completions: RPC, batch, and stored procedure events
IF EXISTS (
    SELECT * FROM sys.database_event_sessions WHERE name = 'datadog_query_completions'
)
    DROP EVENT SESSION datadog_query_completions ON DATABASE;
GO

CREATE EVENT SESSION datadog_query_completions ON DATABASE -- datadog requires this exact session name
ADD EVENT sqlserver.rpc_completed ( -- capture remote procedure call completions
    ACTION ( -- datadog requires these exact actions for rpc_completed
        sqlserver.sql_text,
        sqlserver.database_name,
        sqlserver.username,
        sqlserver.client_app_name,
        sqlserver.client_hostname,
        sqlserver.session_id,
        sqlserver.request_id
    )
    WHERE (
        duration > 1000000 AND -- in microseconds, limit to queries with duration greater than 1 second
        sql_text <> ''
    )
),
ADD EVENT sqlserver.sql_batch_completed( -- capture batch completions
    ACTION ( -- datadog requires these exact actions for sql_batch_completed
        sqlserver.sql_text,
        sqlserver.database_name,
        sqlserver.username,
        sqlserver.client_app_name,
        sqlserver.client_hostname,
        sqlserver.session_id,
        sqlserver.request_id
    )
    WHERE (
        duration > 1000000 AND -- in microseconds, limit to queries with duration greater than 1 second
        sql_text <> ''
    )
),
ADD EVENT sqlserver.module_end( -- capture stored procedure completions
    SET collect_statement = (1)
    ACTION ( -- datadog requires these exact actions for module_end
        sqlserver.sql_text,
        sqlserver.database_name,
        sqlserver.username,
        sqlserver.client_app_name,
        sqlserver.client_hostname,
        sqlserver.session_id,
        sqlserver.request_id
    )
    WHERE (
        duration > 1000000 AND -- in microseconds, limit to queries with duration greater than 1 second
        sql_text <> ''
    )
)
ADD TARGET package0.ring_buffer -- do not change, datadog is only configured to read from ring buffer at this time
(
  SET MAX_MEMORY = 1024
)
WITH (
    MAX_MEMORY = 1024 KB, -- do not exceed 1024, values above 1 MB may result in data loss due to SQLServer internals
    TRACK_CAUSALITY = ON, -- allows datadog to correlate related events across activity ID
    EVENT_RETENTION_MODE = ALLOW_SINGLE_EVENT_LOSS,
    MAX_DISPATCH_LATENCY = 30 SECONDS,
    MEMORY_PARTITION_MODE = PER_NODE, -- improves performance on multi-core systems
    STARTUP_STATE = ON
);

ALTER EVENT SESSION datadog_query_completions ON DATABASE STATE = START;
GO
```

datadog_query_errors XE セッションは、[重大度 11 以上][1]の SQL エラーとクエリタイムアウト ([アテンションイベント][2]とも呼ばれます) をキャプチャし、Datadog がクエリの失敗とタイムアウトを報告できるようにします。

```sql
-- Errors and timeouts: SQL errors and attention events
IF EXISTS (
    SELECT * FROM sys.database_event_sessions WHERE name = 'datadog_query_errors'
)
    DROP EVENT SESSION datadog_query_errors ON DATABASE;
GO
CREATE EVENT SESSION datadog_query_errors ON DATABASE
ADD EVENT sqlserver.error_reported(
    ACTION( -- datadog requires these exact actions for error_reported
        sqlserver.sql_text,
        sqlserver.database_name,
        sqlserver.username,
        sqlserver.client_app_name,
        sqlserver.client_hostname,
        sqlserver.session_id,
        sqlserver.request_id
    )
    WHERE severity >= 11
),
ADD EVENT sqlserver.attention(
    ACTION( -- datadog requires these exact actions for attention
        sqlserver.sql_text,
        sqlserver.database_name,
        sqlserver.username,
        sqlserver.client_app_name,
        sqlserver.client_hostname,
        sqlserver.session_id,
        sqlserver.request_id
    )
)
ADD TARGET package0.ring_buffer -- do not change, datadog is only configured to read from ring buffer at this time
(
  SET MAX_MEMORY = 1024
)
WITH (
    MAX_MEMORY = 1024 KB, -- do not change, setting this larger than 1 MB may result in data loss due to SQLServer internals
    EVENT_RETENTION_MODE = ALLOW_SINGLE_EVENT_LOSS,
    MAX_DISPATCH_LATENCY = 30 SECONDS,
    MEMORY_PARTITION_MODE = PER_NODE, -- improves performance on multi-core systems
    STARTUP_STATE = ON
);

ALTER EVENT SESSION datadog_query_errors ON DATABASE STATE = START;
GO
```

2. Datadog Agent の構成で、`sqlserver.d/conf.yaml` 内の `collect_xe` を有効にします。
利用可能なすべての構成オプションについては、[sample conf.yaml.example][3]を参照します。

```yaml
  collect_xe:
    query_completions:
      enabled: true
    query_errors:
      enabled: true
```
パラメータ値を含むクエリステートメントを収集するには、`sqlserver.d/conf.yaml` 内の `collect_raw_query_statement` を有効にします。パラメータのキャプチャについては、[パラメータ値を使用したクエリキャプチャの設定][1]を参照します。

```yaml
  collect_raw_query_statement:
    enabled: true
```

<div class="alert alert-info">生のクエリステートメントや実行プランには、機密情報（クエリテキスト内のパスワードなど）や個人を特定できる情報が含まれている可能性があります。このオプションを有効にすると、Datadog はクエリサンプルや EXPLAIN プランに含まれる生のクエリステートメントと実行プランを収集して取り込めるようになります。このオプションはデフォルトで無効になっています。</div>

[1]: https://learn.microsoft.com/en-us/sql/relational-databases/errors-events/database-engine-error-severities
[2]: https://learn.microsoft.com/en-us/sql/relational-databases/event-classes/attention-event-class
[3]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/datadog_checks/sqlserver/data/conf.yaml.example

{{% /tab %}}

{{< /tabs >}}

## 環境に合わせた拡張イベントのチューニング（オプション） {#tuning-extended-events-for-your-environment-optional}

特定のニーズに合わせて拡張イベントセッションをカスタマイズできます。

### クエリ実行時間のしきい値 {#query-duration-threshold}
デフォルトのクエリ実行時間のしきい値は `duration > 1000000` (1 秒) です。この値を調整して、キャプチャするクエリの数を制御します。

- **より多くのクエリをキャプチャする**: しきい値を下げます (例: 500 ms の場合は `duration > 500000`)
- **より少ないクエリをキャプチャする**: しきい値を上げます (例: 5 秒の場合は `duration > 5000000`)
<div class="alert alert-danger">しきい値を低く設定しすぎると、イベントの過剰な収集によるサーバーのパフォーマンスへの影響、バッファオーバーフローによるイベントの損失、Datadog が収集間隔ごとに最新の 1000 イベントしか収集しないことによるデータの欠落が発生する可能性があります。</div>

### メモリ割り当て {#memory-allocation}
- デフォルト値は `MAX_MEMORY = 1024 KB` です。
- 1024 KB を超えると[SQL Server の内部制限][3]によってデータが失われる可能性があるため、この値を超えないようにしてください。
- イベント量の多いサーバーでは、最大 1024 KB に維持することを推奨します。
- イベント量の少ないサーバーでは、512 KB の設定で十分な場合があります。

### イベントフィルタリング {#event-filtering}

イベントの量を減らすには、`WHERE` 句にフィルタを追加できます。例: 

  ```sql
  WHERE (
      duration > 1000000 AND
      sql_text <> '' AND
      -- Add custom filters here
      database_name = 'YourImportantDB' AND -- Only track specific databases
      username <> 'datadog' -- Exclude Datadog Agent queries or specific users
  )
  ```

### パフォーマンスに関する考慮事項 {#performance-considerations}

拡張イベントは軽量に設計されていますが、多少のオーバーヘッドが発生する可能性があります。パフォーマンスの問題に気付いた場合は、次のことを検討してください。

- [クエリ実行時間のしきい値](#query-duration-threshold)を引き上げて、キャプチャされるクエリの数を制限します。
- [より具体的なフィルタ](#event-filtering)を追加して、イベントの量を減らします。
- ピーク負荷時には、次のコマンドを実行して、一方または両方のセッションを無効にします。

```sql
IF EXISTS (
    SELECT * FROM sys.server_event_sessions WHERE name = 'datadog_query_completions'
)
    DROP EVENT SESSION datadog_query_completions ON SERVER;
GO
IF EXISTS (
    SELECT * FROM sys.server_event_sessions WHERE name = 'datadog_query_errors'
)
    DROP EVENT SESSION datadog_query_errors ON SERVER;
GO
```

### Azure固有の考慮事項 {#azure-specific-considerations}

Azure SQL Database環境は、通常、リソースがより制限されています。パフォーマンスへの影響を最小限に抑えるには、次のことを行います。

下位レベルのサービス層を使用している場合は、- [より制限の厳しいフィルタ](#event-filtering)を使用します。
- エラスティックプールを使用している場合は、すべてのデータベースにわたるパフォーマンスへの影響を監視します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/database_monitoring/setup_sql_server/
[2]: https://github.com/DataDog/integrations-core/blob/master/sqlserver/datadog_checks/sqlserver/data/conf.yaml.example
[3]: https://techcommunity.microsoft.com/blog/sqlserversupport/you-may-not-see-the-data-you-expect-in-extended-event-ring-buffer-targets8230-/315838