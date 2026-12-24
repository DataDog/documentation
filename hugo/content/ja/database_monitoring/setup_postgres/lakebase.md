---
description: Databricks Lakebase 上の Postgres 向け Database Monitoring をインストールして設定します。
further_reading:
- link: /integrations/postgres/
  tag: ドキュメント
  text: 基本的な Postgres 統合
- link: /database_monitoring/setup_postgres/selfhosted/
  tag: ドキュメント
  text: セルフホスト型 Postgres 向け Database Monitoring の設定
- link: https://docs.databricks.com/aws/en/oltp/projects/compatibility
  tag: 外部サイト
  text: Databricks Lakebase Postgres の互換性
title: Databricks Lakebase 向け Database Monitoring の設定
---
Database Monitoring は、クエリメトリクス、クエリサンプル、実行計画、データベースの状態、フェイルオーバー、イベントを公開することで、Postgres データベースの詳細な可視性を提供します。

Agent は、読み取り専用ユーザーとしてログインし、データベースから直接テレメトリを収集します。[Databricks Lakebase][1] データベースで Database Monitoring を有効にするには、次の設定を行います: 

1. [Lakebase の制限事項を確認する](#limitations-on-lakebase)
1. [Agent にデータベースへのアクセス権を付与する](#grant-the-agent-access)
1. [Agent をインストールして設定する](#install-the-agent)

## 始める前に{#before-you-begin}

サポートされる PostgreSQL のバージョン
: 18

サポートされる Agent のバージョン
: 7.85.0+

パフォーマンスへの影響
: Database Monitoring のデフォルトの Agent 設定は控えめですが、収集間隔やクエリのサンプリング率などをニーズに合わせて調整できます。ほとんどのワークロードでは、Agent が占める割合は、データベースのクエリ実行時間の 1% 未満、CPU の 1% 未満です。<br/><br/>
Database Monitoring は、基本 Agent 上でインテグレーションとして動作します ([ベンチマークを参照][2])。

プロキシ、ロードバランサー、およびコネクションプーラー
: Datadog Agent は、監視対象のホストに直接接続する必要があります。Agent の接続先を、コネクションプーラーのエンドポイントではなく、Lakebase のコンピューティングエンドポイントに設定します。Agent の実行中に異なるホストに接続すると、Agent は 2 つのホスト間の統計の差を計算するため、不正確なメトリクスが生成されます。

データセキュリティに関する考慮事項
: Agent がデータベースから収集するデータとその安全性を維持する方法については、[機密情報][3] を参照してください。

## Lakebase の制限 {#limitations-on-lakebase}

Lakebase では、`superuser` 接続、インスタンスレベルのパラメータ変更、ホストへのアクセス、Postgres ログへのアクセスは許可されません。詳細については、Databricks の [Lakebase の互換性][4] ドキュメントを参照してください。その結果、Database Monitoring が使用する以下の Postgres の設定および機能は変更も有効化もできず、関連データは制限されるか利用できません: 

| 設定または機能 | Lakebase での値 | Datadog での影響 |
| --- | --- | --- |
| `track_activity_query_size` | `1024` | 1,024 バイトを超えるクエリテキストはクエリサンプルとアクティブセッションで切り捨てられ、Agent は切り捨てられたクエリの実行計画を収集できません。|
| `track_io_timing` | `off` | I/O タイミングメトリクス (`postgresql.blk_read_time`、`postgresql.blk_write_time`、`postgresql.io.*_time` など) は常に `0` です。クエリメトリクスには、クエリごとのブロック読み取り時間および書き込み時間は含まれません。|
| `track_functions` | `none` | 関数メトリクス (`postgresql.function.*`) は収集されません。|
| `pg_stat_statements.track` | `top` | 関数およびストアドプロシージャ内で実行されるステートメントは、クエリメトリクス内で個別に追跡されません。|
| `pg_stat_statements.max` | `5000` | 使用頻度の最も低いクエリが追跡対象から除外されるまでに追跡される、正規化されたクエリの種類が少なくなります。|
| `pg_stat_statements.track_utility` | `on` | ユーティリティコマンド (`SHOW` など) がクエリメトリクスに表示されます。[クエリ統計から Agent のパスワードを消去する](#clear-the-agents-password-from-query-statistics)を参照してください。|
| `pg_buffercache`拡張機能 | インストール不可 | バッファキャッシュメトリクス (`postgresql.buffercache.*`) は収集されません。|
| `data_checksums` | `off` | `postgresql.checksums.checksum_failures`は収集されません。`postgresql.checksums.enabled`が報告されます。|
| `pg_stat_replication`プライマリ上 | 行なし | プライマリ側のレプリケーションメトリクス (`postgresql.replication.*`) は収集されません。`postgresql.replication_delay`、`postgresql.replication_delay_bytes`、`postgresql.wal_receiver.*` などのレプリカ側のメトリクスは収集されます。|
| Postgres ログ | アクセス不可 | [ログ収集][5] と [`auto_explain` プランの収集][6] は利用できません。|

Lakebase では、`shared_preload_libraries` にすでに `pg_stat_statements` が含まれているため、サーバーパラメータの変更や再起動は不要です。

**注**: Lakebase は、コンピュートがゼロまでスケールダウンした場合や再起動した場合、クエリ統計を保持しません。

## Agent にアクセス権を付与する {#grant-the-agent-access}

Datadog Agent が統計情報とクエリを収集するには、データベースサーバーへの読み取り専用アクセス権が必要です。

**プライマリ** (読み取り/書き込み) コンピュートで、次の SQL コマンドを実行します。Databricks の ID を使用し、Lakebase プロジェクトの所有者として `databricks_postgres` データベースに接続します。プロジェクトの所有者は Postgres の `superuser` ではありませんが、これらのコマンドに必要な権限を持っています。

ネイティブの Postgres パスワードを使用して `datadog` ユーザーを作成します: 

```SQL
CREATE USER datadog WITH password '<PASSWORD>';
ALTER ROLE datadog INHERIT;
```

**注**: Agent は、約 1 時間で期限切れになる Databricks OAuth トークンでは認証できません。`datadog` ユーザーはネイティブの Postgres パスワードを使用する必要があります。Lakebase は、事前にハッシュ化された SCRAM-SHA-256 検証用データではなく、プレーンテキストのパスワードのみを受け付けます。

監視対象の **すべてのデータベース** に、次のスキーマを作成します: 

```SQL
CREATE SCHEMA datadog;
GRANT USAGE ON SCHEMA datadog TO datadog;
GRANT USAGE ON SCHEMA public TO datadog;
GRANT pg_monitor TO datadog;
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
```

Lakebase が `postgres` データベースを管理しているため、その中にオブジェクトを作成できません。`postgres` データベースをスキップし、[Agent 設定](#install-the-agent)で除外します。

<div class="alert alert-info">追加のテーブルへのクエリが必要なデータ収集やカスタムメトリクスの場合は、 <code>SELECT</code> それらのテーブルに対する権限を <code>datadog</code> ユーザーに付与する必要がある場合があります。例: <code>grant SELECT on &lt;TABLE_NAME&gt; to datadog;</code>。詳細については、<a href="https://docs.datadoghq.com/integrations/faq/postgres-custom-metric-collection-explained/">PostgreSQL のカスタムメトリクス収集</a>を参照してください。</div>

### クエリ統計から Agent のパスワードを消去する {#clear-the-agents-password-from-query-statistics}

Lakebase では `pg_stat_statements.track_utility` が常に `on` であるため、`pg_stat_statements` はプレーンテキストのパスワードを含む `CREATE USER` ステートメントのテキストを保存します。`pg_read_all_stats` を持つロール (`pg_monitor` が付与されたロールを含む) は、そのテキストを読み取ることができます。

`datadog` ユーザーの作成後と、その後のパスワード変更後に、プロジェクトの所有者として次のコマンドを実行し、それらのエントリを削除します: 

```SQL
SELECT pg_stat_statements_reset(0, 0, queryid)
FROM pg_stat_statements
WHERE query ~* '^\s*(CREATE|ALTER)\s+(ROLE|USER)\s+"?datadog"?\s.*PASSWORD';
```

これは、それらのステートメントの統計のみを削除します。

<div class="alert alert-warning">を有効にすると、 <code>collect_raw_query_statement</code>Agent がパスワード変更ステートメントの実行中にそのステートメントをサンプリングすると、ステートメントの生のテキストを取得する可能性があります。クリアしても、 <code>pg_stat_statements</code> これを防ぐことはできません。</div>

### 実行計画関数の作成 {#create-the-explain-plan-function}

Agent が実行計画を収集できるように、**すべてのデータベース**で次の関数を作成します: 

```SQL
CREATE OR REPLACE FUNCTION datadog.explain_statement(
   l_query TEXT,
   OUT explain JSON
)
RETURNS SETOF JSON AS
$$
DECLARE
curs REFCURSOR;
plan JSON;

BEGIN
   SET TRANSACTION READ ONLY;

   OPEN curs FOR EXECUTE pg_catalog.concat('EXPLAIN (FORMAT JSON) ', l_query);
   FETCH curs INTO plan;
   CLOSE curs;
   RETURN QUERY SELECT plan;
END;
$$
LANGUAGE 'plpgsql'
RETURNS NULL ON NULL INPUT
SECURITY DEFINER;
```

### 列統計関数の作成 {#create-the-column-statistics-function}

Agent が `pg_stats` から列レベルのテーブル統計を収集できるように、**すべてのデータベース**で次の関数を作成します: 

```SQL
CREATE OR REPLACE FUNCTION datadog.column_statistics()
RETURNS TABLE (
    schemaname name, tablename name, attname name,
    n_distinct real, avg_width integer, null_frac real,
    inherited boolean, correlation real, most_common_freqs real[]
) AS
$$ SELECT schemaname, tablename, attname, n_distinct, avg_width, null_frac,
          inherited, correlation, most_common_freqs
          FROM pg_catalog.pg_stats
          WHERE schemaname NOT IN ('pg_catalog', 'information_schema'); $$
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, pg_temp;
```

チューニングオプションについては、[高度な設定][7] を参照してください。

### パスワードを安全に保存する {#securely-store-your-password}
{{% dbm-secret %}}

### データベースの権限を確認する {#verify-database-permissions}

権限が正しいことを確認するには、次のコマンドを実行し、Agent ユーザーがデータベースに接続してコアテーブルを読み取れることを確認します。

```shell
psql "host=<LAKEBASE_HOST> dbname=databricks_postgres user=datadog sslmode=require" -A \
  -c "select * from pg_stat_database limit 1;" \
  && echo -e "\e[0;32mPostgres connection - OK\e[0m" \
  || echo -e "\e[0;31mCannot connect to Postgres\e[0m"
psql "host=<LAKEBASE_HOST> dbname=databricks_postgres user=datadog sslmode=require" -A \
  -c "select * from pg_stat_activity limit 1;" \
  && echo -e "\e[0;32mPostgres pg_stat_activity read OK\e[0m" \
  || echo -e "\e[0;31mCannot read from pg_stat_activity\e[0m"
psql "host=<LAKEBASE_HOST> dbname=databricks_postgres user=datadog sslmode=require" -A \
  -c "select * from pg_stat_statements limit 1;" \
  && echo -e "\e[0;32mPostgres pg_stat_statements read OK\e[0m" \
  || echo -e "\e[0;31mCannot read from pg_stat_statements\e[0m"
```

パスワードの入力を求められたら、`datadog` ユーザーを作成したときに入力したパスワードを使用します。

## Agent のインストール {#install-the-agent}

Datadog Agent をインストールすると、Postgres の Database Monitoring に必要な Postgres チェックもインストールされます。Lakebase コンピュートエンドポイントに到達できるホストに Agent をインストールします。Agent をインストールしていない場合は、[Agent のインストール手順][8]を参照します。

Agent の `conf.d/postgres.d/conf.yaml` ファイルを編集して、Lakebase コンピュートを指すようにします。設定オプションの完全なリストについては、[サンプル postgres.d/conf.yaml][9]を参照します。

```yaml
init_config:
instances:
  - dbm: true
    host: '<LAKEBASE_HOST>'
    port: 5432
    username: datadog
    password: 'ENC[datadog_user_database_password]'
    dbname: databricks_postgres
    ## Lakebase requires TLS.
    ssl: require
    ## Exclude the Databricks-managed `postgres` database.
    collect_default_database: false
    ignore_databases:
      - template%
      - postgres
    database_autodiscovery:
      enabled: true
      exclude:
        - '^postgres$'
    collect_column_statistics:
      enabled: true
```

`<LAKEBASE_HOST>` を Lakebase コンピュートエンドポイントのホスト名に置き換えます。このホスト名は Lakebase プロジェクトの接続詳細で確認できます。

この構成には、次の Lakebase 固有の設定が必要です。

`ssl: require`
: Lakebase には TLS(トランスポート層セキュリティ) 接続が必要です。

`collect_default_database`、`ignore_databases`、および`database_autodiscovery.exclude`
: Lakebase は `postgres` データベースを管理します。`datadog` スキーマやその中の関数を作成できないため、このデータベースでは実行計画の取得に失敗します。そのデータベースを除外するように、3 つのオプションをすべて設定します。`true` の場合、Agent が `ignore_databases` から `postgres` を削除するため、`collect_default_database` は `false` にする必要があります。

**注**: パスワードに特殊文字が含まれる場合は、シングルクォートで囲みます。

変更を適用するには、[Agent を再起動][10]します。

### リードレプリカの監視 {#monitor-read-replicas}

Lakebase のリードレプリカを監視するには、レプリカのコンピュートエンドポイントを `host` として指定し、プライマリと同じ設定を使用して、`conf.yaml` に別のインスタンスを追加します。レプリカでセットアップ用の SQL(構造化照会言語) コマンドを実行する必要はありません。

### Agent のセットアップの確認 {#verify-agent-setup}

[Agent の status サブコマンドを実行][11]し、[Checks](チェック) セクションの `postgres` を確認します。[[Databases][12]](データベース) ページを参照して開始することもできます。

## トラブルシューティング {#troubleshooting}

説明に従ってインテグレーションと Agent をインストールして設定しても期待どおりに動作しない場合は、[トラブルシューティング][13]を参照します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.databricks.com/aws/en/oltp/
[2]: /ja/database_monitoring/agent_integration_overhead/?tab=postgres
[3]: /ja/database_monitoring/data_collected/#sensitive-information
[4]: https://docs.databricks.com/aws/en/oltp/projects/compatibility
[5]: /ja/database_monitoring/setup_postgres/selfhosted/#collecting-logs-optional
[6]: /ja/database_monitoring/setup_postgres/selfhosted/#collecting-plans-with-auto_explain-optional
[7]: /ja/database_monitoring/setup_postgres/advanced_configuration/#configuring-column-statistics-collection
[8]: https://app.datadoghq.com/account/settings/agent/latest
[9]: https://github.com/DataDog/integrations-core/blob/master/postgres/datadog_checks/postgres/data/conf.yaml.example
[10]: /ja/agent/configuration/agent-commands/#start-stop-and-restart-the-agent
[11]: /ja/agent/configuration/agent-commands/#agent-status-and-information
[12]: https://app.datadoghq.com/databases
[13]: /ja/database_monitoring/troubleshooting/?tab=postgres