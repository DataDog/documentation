---
description: セルフホスト型 ClickHouse 向けに Database Monitoring をインストールして設定します。
further_reading:
- link: /database_monitoring/
  tag: ドキュメント
  text: Database Monitoring
- link: /integrations/clickhouse/
  tag: ドキュメント
  text: ClickHouse Integration
- link: /database_monitoring/troubleshooting/
  tag: ドキュメント
  text: Database Monitoring のトラブルシューティング
- link: /database_monitoring/guide/database_identifier/
  tag: ドキュメント
  text: データベース識別子の指定
- link: /database_monitoring/guide/clickhouse_agent_upgrade
  tag: ドキュメント
  text: Agent 7.84 より前のバージョンからの ClickHouse インテグレーションのアップグレード
title: セルフホスト型 ClickHouse 向け Database Monitoring のセットアップ
---
<div class="alert alert-info">
この機能はプレビュー版であり、Datadog Agent v7.84 以降が必要です。Agent 7.84 より前のバージョンで ClickHouse 向け Database Monitoring を設定した場合は、アップグレード前に <a href="/database_monitoring/guide/clickhouse_agent_upgrade/">ClickHouse インテグレーションのアップグレード</a>を参照して、追加の権限を付与します。Datadog Database Monitoring for ClickHouse のプレビューに参加しているお客様には、プレビュー期間中の利用分について<strong>料金は請求されません</strong>。追加の有効化は不要です。以下のセットアップ手順に従って開始します。
</div>

Datadog Database Monitoring (DBM) for ClickHouse は、クエリメトリクス、実行中のクエリのサンプル、完了したクエリの記録を収集して ClickHouse クラスターの詳細な可視性を提供し、運用環境全体での問題の解決とクエリパフォーマンスの最適化を支援します。

## 始める前に{#before-you-begin}

サポートされている ClickHouse のバージョン
: 23.x 以降 (23.x、24.x、25.x、26.3)。推奨最小バージョン: 23.8 LTS。

サポートされている Agent のバージョン
: 7.84+

## 収集されるデータ{#data-collected}

Database Monitoring は、ClickHouse から以下のデータを収集します。

**データベースインスタンス**
: バージョン、ホスト名、構成を含むインスタンス情報の定期的な収集 (5 分ごと)。`tags`オプションで定義されたカスタムタグは、環境、リージョン、クラスター、またはその他のカスタムディメンションによるフィルタリングやグループ化のためにインスタンスに付与されます。

**クエリメトリクス**
: 実行されたクエリの集計パフォーマンスメトリクス。これにより、クエリの動作や経時的な傾向を分析できます。`system.query_log`から収集されます。

**クエリサンプル**
: 現在実行中のクエリのある時点でのスナップショットが `system.processes` から 1 秒間隔で取得されます。ClickHouse のクエリは 1 秒未満で完了することが多いため、短時間で終了するクエリはサンプルに常に表示されるとは限りません。

**クエリの完了**
: 正常に実行されたすべてのクエリを網羅する、完了した個々のクエリ実行の記録。クエリの完了をクエリサンプルと併用することで、サンプリング中に観測されなかった短時間で終了するクエリを含め、すべてのクエリアクティビティを漏れなく把握できます。

**実行計画**
: クエリのパフォーマンス診断に役立てるため、クエリの完了で観測されたクエリが参照するテーブルに対して `EXPLAIN` を実行して収集されるクエリ実行計画。`SELECT` ステートメント (`WITH` クエリを含む) のみが、実行計画の収集をサポートしています。実行計画を含む収集されたすべてのデータは、難読化されます。この収集には、[セットアップ](#setup)で説明されているシステムテーブルへのアクセス権に加え、監視対象のクエリが参照するテーブルに対する `SELECT` アクセス権が必要です。

**パーツとマージ**
: アクティブなパーツ、デタッチされたパーツ、バックグラウンドマージ、保留中のミューテーション、レプリケーションキューの深さなど、`system.parts`、`system.detached_parts`、`system.merges`、`system.mutations`、`system.replication_queue`、`system.merge_tree_settings` から収集されたストレージの健全性データ。これは、マージの停滞やレプリケーションのバックログの増大など、ストレージやレプリケーションの問題を特定するのに役立ちます。

**非同期挿入**
: 非同期挿入アクティビティ。Agent 7.83 以降で使用可能で、デフォルトでは無効になっています。`system.asynchronous_inserts`からの保留中のバッファスナップショットは、どれだけのデータがフラッシュ待ちの状態にあるか、また各バッファがいつフラッシュされる予定かを示します。`system.asynchronous_insert_log` のフラッシュレコードには、各フラッシュ、その成否、書き込まれたバイト数と行数が示されます。これは、フラッシュの失敗や、フラッシュによる排出よりも速くデータが蓄積しているバッファを特定するのに役立ちます。

## セットアップ{#setup}

### ステップ 1: Datadog Agent へのアクセス権の付与{#step-1-grant-datadog-agent-access}

専用の `datadog` ユーザーを作成します: 

```sql
CREATE USER datadog IDENTIFIED BY '<PASSWORD>';
```

システムテーブルに必要な権限を付与します。

```sql
GRANT SELECT ON system.metrics TO datadog;
GRANT SELECT ON system.events TO datadog;
GRANT SELECT ON system.asynchronous_metrics TO datadog;
GRANT SELECT ON system.errors TO datadog;
GRANT SELECT ON system.parts TO datadog;
GRANT SELECT ON system.replicas TO datadog;
GRANT SELECT ON system.dictionaries TO datadog;
GRANT SELECT ON system.macros TO datadog;
GRANT SELECT ON system.clusters TO datadog;
GRANT SELECT ON system.settings TO datadog;
GRANT SELECT ON system.table_engines TO datadog;
GRANT SELECT ON system.one TO datadog;
GRANT SELECT ON system.query_log TO datadog;
GRANT SELECT ON system.processes TO datadog;
GRANT SELECT ON system.detached_parts TO datadog;
GRANT SELECT ON system.merges TO datadog;
GRANT SELECT ON system.mutations TO datadog;
GRANT SELECT ON system.replication_queue TO datadog;
GRANT SELECT ON system.merge_tree_settings TO datadog;
GRANT REMOTE ON *.* TO datadog;
```

`system.processes` と `system.query_log` の権限は、DBM のクエリ収集に必要です。`system.parts`、`system.detached_parts`、`system.merges`、`system.mutations`、`system.replication_queue`、`system.merge_tree_settings` の権限は、パーツとマージ (ストレージの健全性) の収集に必要です。`system.macros`、`system.clusters`、`system.settings`、`system.table_engines`、`system.one` の権限は、各インスタンスのクラスター、ホスティングタイプ、ノードを特定するために必要です。残りの権限は、ClickHouse のコアインフラストラクチャメトリクスの収集を可能にします。

<div class="alert alert-info">
上記の権限は、クエリメトリクス、クエリサンプル、クエリ完了、およびパーツとマージの収集には十分です。これらの権限は、Agent にアプリケーションデータへのアクセス権を<strong>付与しません</strong>。
</div>

#### オプション: 実行計画の収集に必要なアクセス権{#optional-grant-access-for-explain-plan-collection}

実行計画の収集には、上記のシステムテーブルだけでなく、監視対象のクエリが参照するテーブルに対する `SELECT` アクセス権が必要です: 

```sql
GRANT SELECT ON <database>.* TO datadog;
```

この権限が付与されていない場合、Agent はそれらのテーブルに対するクエリに対して `EXPLAIN` を実行できません。クエリメトリクス、クエリサンプル、クエリの完了は引き続き収集されますが、影響を受けるクエリの実行計画は収集されず、Datadog にはそれらのクエリに関する収集エラーが表示されます。

#### オプション: 非同期挿入の監視に必要なアクセス権{#optional-grant-access-for-async-insert-monitoring}

非同期挿入の監視 (Agent 7.83 以降) を有効にする場合は、非同期挿入のシステムテーブルへのアクセス権を付与します: 

```sql
GRANT SELECT ON system.asynchronous_inserts TO datadog;
GRANT SELECT ON system.asynchronous_insert_log TO datadog;
```

`system.asynchronous_inserts` は、保留中のバッファスナップショット (`collect_pending_async_inserts`) に必要です。`system.asynchronous_insert_log` は、フラッシュレコード (`collect_async_inserts`) に必要です。両方を有効にするには、インスタンス設定に以下を追加します: 

```yaml
    collect_pending_async_inserts:
      enabled: true
    collect_async_inserts:
      enabled: true
```

### ステップ 2: Agent の設定{#step-2-configure-the-agent}

セルフホスト型デプロイメントの場合、Datadog Agent は各 ClickHouse ノードに個別に接続する必要があります。ノードごとに個別の `instances` エントリを追加します。1 つの Agent で、同じ設定ファイルに複数のインスタンスを定義し、複数のノードを監視できます。

<div class="alert alert-info">
このインテグレーションは、ネイティブ TCP プロトコル (ポート 9000/9440) ではなく、ClickHouse の <strong>HTTP インターフェース</strong> (ポート 8123/8443) を使用します。
</div>

- **HTTP** (デフォルト): ポート `8123`
- **HTTPS/TLS**: `tls_verify: true` を使用するポート `8443`

```yaml
# /etc/datadog-agent/conf.d/clickhouse.d/conf.yaml

init_config:

instances:
  - dbm: true
    server: clickhouse-node-01.example.com
    port: 8123
    username: datadog
    password: <PASSWORD>

    tags:
      - env:production
      - node:clickhouse-01

    query_metrics:
      enabled: true
      collection_interval: 10

    query_samples:
      enabled: true
      collection_interval: 1

    query_completions:
      enabled: true
      collection_interval: 10

  # Add an entry for each additional node
  - dbm: true
    server: clickhouse-node-02.example.com
    port: 8123
    username: datadog
    password: <PASSWORD>

    tags:
      - env:production
      - node:clickhouse-02

    query_metrics:
      enabled: true
      collection_interval: 10

    query_samples:
      enabled: true
      collection_interval: 1

    query_completions:
      enabled: true
      collection_interval: 10
```

## データベース識別子のカスタマイズ{#customizing-the-database-identifier}

`database_identifier` オプションは、DBM でデータベースインスタンスがどのように表示されるかを制御します。これは、デフォルトの `server:port` 形式ではなく、人間が判読可能な意味のある識別子を使用したい場合に便利です。

```yaml
instances:
  - dbm: true
    server: clickhouse-01
    port: 8123
    # ... other settings ...

    database_identifier:
      template: "$env-$server:$port"

    tags:
      - env:production
```

`env:production`、`server: clickhouse-01`、および `port: 8123` を使用すると、次のようになります。

| テンプレート | 結果 |
|----------|--------|
| `$server:$port` (デフォルト) | `clickhouse-01:8123` |
| `$env-$server:$port` | `production-clickhouse-01:8123` |

## 設定リファレンス {#configuration-reference}

### 接続設定 {#connection-settings}

| フィールド | 型 | 必須 | デフォルト | 説明 |
|-------|------|----------|---------|-------------|
| `server` | 文字列 | はい | - | ClickHouse サーバーのホスト名または IP アドレス。|
| `port` | 整数 | いいえ | `8123` | HTTP ポート。HTTPS/TLS の場合は `8443` を使用します。Agent はネイティブ TCP プロトコル (ポート 9000) ではなく、HTTP インターフェースを使用します。|
| `username` | 文字列 | いいえ | `default` | Agent が認証に使用する ClickHouse ユーザーアカウント。Datadogでは、権限が制限された専用の `datadog` ユーザーを推奨しています。|
| `password` | 文字列 | いいえ | - | 指定されたユーザーのパスワード。|
| `db` | 文字列 | いいえ | `default` | 接続先のデータベース。ほとんどのメトリクスはシステムテーブルから取得されるため、通常は `default` が適切です。|

### TLS 設定 {#tls-settings}

| フィールド | 型 | デフォルト | 説明 |
|-------|------|---------|-------------|
| `tls_verify` | ブール値 | `false` | TLS を有効にします。HTTPS (ポート 8443) を使用する場合は `true` に設定します。|
| `verify` | ブール値 | `true` | サーバーの SSL 証明書を検証します。本番環境で `false` に設定することはセキュリティリスクとなります。|
| `tls_ca_cert` | 文字列 | - | カスタム CA 証明書ファイルへのパス。ClickHouse が内部証明書または自己署名証明書で構成されている場合に使用します。|

### DBM 設定 {#dbm-settings}

| フィールド | 型 | デフォルト | 説明 |
|-------|------|---------|-------------|
| `dbm` | ブール値 | `false` | Database Monitoring を有効にします。クエリメトリクス、サンプル、クエリ完了データの収集に必要です。|

### データベース識別子 {#database-identifier}

| フィールド | 型 | デフォルト | 説明 |
|-------|------|---------|-------------|
| `database_identifier.template` | 文字列 | `$server:$port` | 一意のデータベース識別子のテンプレート。サポートされている変数: `$server`、`$port`、および任意のカスタムタグキー (例: `$env`、`$region`)。カスタムタグを使用して、環境間でインスタンスを区別します: `$env-$server:$port`。|

### クエリメトリクス {#query-metrics}

`system.query_log`から集計されたクエリ統計を収集します。

| フィールド | 型 | デフォルト | 説明 |
|-------|------|---------|-------------|
| `query_metrics.enabled` | ブール値 | `true` | クエリメトリクスの収集を有効にします。`dbm: true` が必要です。|
| `query_metrics.collection_interval` | 数値 | `10` | 収集間隔 (秒)。|

### クエリサンプル {#query-samples}

`system.processes`から現在実行中のクエリを収集します。

| フィールド | 型 | デフォルト | 説明 |
|-------|------|---------|-------------|
| `query_samples.enabled` | ブール値 | `true` | クエリサンプルの収集を有効にします。`dbm: true` が必要です。|
| `query_samples.collection_interval` | 数値 | `1` | 収集間隔 (秒)。|
| `query_samples.payload_row_limit` | 整数 | `1000` | スナップショットあたりのアクティブなクエリの最大数。|

### クエリ完了 {#query-completions}

`system.query_log`から個々の完了したクエリのレコードを収集します。

| フィールド | 型 | デフォルト | 説明 |
|-------|------|---------|-------------|
| `query_completions.enabled` | ブール値 | `true` | クエリ完了の収集を有効にします。`dbm: true` が必要です。|
| `query_completions.collection_interval` | 数値 | `10` | 収集間隔 (秒)。|
| `query_completions.samples_per_hour_per_query` | 数値 | `15` | 一意のクエリシグネチャごとに 1 時間あたり収集されるサンプルの最大数。|

### 保留中の非同期挿入 {#pending-async-inserts}

`system.asynchronous_inserts`から保留中の非同期挿入バッファのスナップショットを収集します。Agent 7.83 以降が必要です。

| フィールド | 型 | デフォルト | 説明 |
|-------|------|---------|-------------|
| `collect_pending_async_inserts.enabled` | ブール値 | `false` | 保留中の非同期挿入バッファの収集を有効にします。`dbm: true` が必要です。|
| `collect_pending_async_inserts.collection_interval` | 数値 | `10` | 収集間隔 (秒)。|
| `collect_pending_async_inserts.max_samples_per_collection` | 整数 | `1000` | 実行ごとに収集されるバッファの最大数。|

### 非同期挿入フラッシュ {#async-insert-flushes}

`system.asynchronous_insert_log`から個々の非同期挿入フラッシュのレコードを収集します。Agent 7.83 以降が必要です。

| フィールド | 型 | デフォルト | 説明 |
|-------|------|---------|-------------|
| `collect_async_inserts.enabled` | ブール値 | `false` | 非同期挿入フラッシュの収集を有効にします。`dbm: true` が必要です。|
| `collect_async_inserts.collection_interval` | 数値 | `60` | 収集間隔 (秒)。|
| `collect_async_inserts.max_samples_per_collection` | 整数 | `1000` | 実行ごとに収集されるフラッシュレコードの最大数。 |

{{< partial name="whats-next/whats-next.html" >}}