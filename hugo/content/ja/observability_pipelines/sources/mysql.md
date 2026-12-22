---
description: ログパイプラインで MySQL ソースを使用する方法を学びます。
disable_toc: false
products:
- icon: logs
  name: ログ
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: MySQL Source
---
{{< product-availability >}}

## 概要 {#overview}

{{< callout url="#" btn_hidden="true" header="プレビューへの参加" >}}
MySQL ソースはプレビュー版です。アクセスをリクエストするには、アカウントマネージャーにお問い合わせください。
{{< /callout >}}

<div class="alert alert-danger">Datadog は、MySQL ソースに Worker バージョン 2.27.0 以降を推奨しています。複数のクエリとチェックポイントストレージには、バージョン 2.27.0 以降が必要です。</div>

{{% observability_pipelines/database_source/overview source="MySQL" %}}

### このソースを使用するタイミング {#when-to-use-this-source}

{{% observability_pipelines/database_source/when_to_use source="MySQL" %}}

## Worker によるクエリの実行方法 {#how-the-worker-runs-queries}

{{% observability_pipelines/database_source/query_types %}}

### インクリメンタルクエリ {#incremental-queries}

インクリメンタルクエリの場合、結果の一貫性を保つために、SQLクエリに以下を含める必要があります。

- MySQL ソースがスケジュールされた各実行時に `placeholder` を [チェックポイント値](#checkpoint-values)に置き換え、最新の結果を取得できるようにするための `WHERE <incremental_column> <operation> <placeholder>` 句。
  - `incremental_column`: インクリメンタル値を持つカラム。この値は、MySQL ソースの設定で指定したカラムの値と同じである必要があります。
  - `operation`: ユースケースに基づいて、`>`、`<`、`>=`、または `<=` を入力します。
  - `placeholder`: `?` を入力します。
- MySQL ソースが最新の値を取得できるよう、データベースが想定どおりの順序で行を返すための `ORDER BY <incremental_column>` 句。

例えば、次のクエリはすべてのオプションを使用しています。

```sql
SELECT * FROM orders WHERE order_id > ? ORDER BY order_id LIMIT 500;
```

最後のチェックポイント値が `7` の場合、このクエリは `order_id` カラムの値が `7` より大きいすべての行を取得します。

#### インクリメンタルカラム {#incremental-columns}

Worker はインクリメンタルカラムを使用して、各クエリの進行状況を追跡します。インクリメンタルクエリでは、以下のカラムタイプがサポートされています。

- `Varchar`
- `Int`, `float`, `real`, `bigint`, `number`
- `Timestamp`
- `Datetime`

Datadogでは、インクリメンタルカラムに一意のインクリメンタル識別子を使用することを推奨しています。`timestamp` のように一意ではない識別子を使用すると、次のような問題が発生する可能性があります。

- クエリで `>` や `<` などの厳密な演算子を使用した場合のデータ損失。
- `>=` などの等号を含む演算子を使用した場合のデータ重複。

#### チェックポイント値 {#checkpoint-values}

各インクリメンタルクエリには独自のチェックポイントがあり、Worker が送信した最後のインクリメンタルカラムの値が記録されます。クエリの実行中、Worker は最大 1,000 行のセットを送信するたびにチェックポイントを更新します。実行が途中で失敗またはタイムアウトした場合、次の実行は Worker が最後に送信した行の続きから再開されます。

Worker バージョン 2.27 以降では、Worker は 5 秒ごと、および停止時にデータディレクトリにチェックポイント値を保存します。データディレクトリは `DD_OP_DATA_DIR` によって設定され、デフォルトは `/var/lib/observability-pipelines-worker` です。Worker の再起動後またはパイプラインの更新後、各クエリは開始時のチェックポイント値ではなく、保存されたチェックポイント値から再開されます。予期しないシャットダウンやクラッシュの後、Worker は保存されたチェックポイントから再開します。

**注記**: 

- Worker バージョン 2.26.x 以前では、チェックポイント値はメモリ内にのみ保存されます。Worker の再起動後またはパイプラインの更新後、各クエリは開始時のチェックポイント値から再開されます。
- クエリの名前を変更したり、インクリメンタルカラムや開始時のチェックポイント値を変更したりすると、クエリはその開始時のチェックポイント値から再開されます。クエリを削除すると、保存されていたチェックポイント値は削除されます。
- Worker がデータディレクトリに書き込めない場合、チェックポイント値はメモリ内にのみ保持され、次の警告がログに記録されます: `Cannot store checkpoints in the data directory, keeping them in memory.`
- Kubernetes では、データディレクトリが永続ボリューム上にある場合にのみ、ポッドが再スケジュールされた後もチェックポイント値が保持されます。永続ボリュームを有効にするには、Observability Pipelines Helm チャートで `persistence.enabled: true` を設定します。詳細については、Worker のインストールページの [永続性とポッドのスケジューリング][8] セクションを参照してください。

### 複数のクエリ {#multiple-queries}

<div class="alert alert-danger">複数のクエリの実行は、Worker バージョン 2.27 以降で利用可能です。それより前のバージョンでは、パイプラインごとに 1 つのクエリのみが実行されます。</div>

{{% observability_pipelines/database_source/multiple_queries source="MySQL" %}}

## 前提条件 {#prerequisites}

MySQL ソースを設定する前に、Observability Pipelines が資格情報、接続性、クエリを使用前に検証できるよう、以下の前提条件を満たします。これらの手順を完了するには、MySQL Workbench やサードパーティ製ツールなど、Observability Pipelines 以外のツールを使用します。推奨ツールについては、[クエリ検証用の外部ツール](#external-tools-for-validating-queries) セクションを参照してください。

1. [データベースロールを作成する](#create-a-database-role)
1. [接続文字列を検証する](#validate-the-connection-string)
1. [SQL クエリを作成、検証、テストする](#write-validate-and-test-sql-queries)
1. [SQL クエリをローカルファイルに保存する](#store-the-sql-queries-in-local-files)

### データベースロールの作成 {#create-a-database-role}

ログ収集用のデータベース [ロール][4] がまだない場合は、作成します。ロールは次の条件を満たす必要があります。
- 読み取り専用アクセス権を持ち、データの変更や書き込みの権限がないこと。
- ログ収集に使用されるターゲットクエリを実行する権限があること。
- ログ収集に必要なデータベース、スキーマ、テーブルのみにスコープが限定されていること。

### 接続文字列の検証 {#validate-the-connection-string}

接続文字列は次の条件を満たす必要があります。

- 前のステップのロールを使用して認証できること。
- Observability Pipelines Worker が実行される環境からデータベースに正常に接続できること。
- 形式が `mysql://<username>:<password>@<host>:<port>/<database>` であること(例: `mysql://myUsername:myPassword@db.example.com:3306/mydatabase`)。
- 正しいホスト、ポート、データベース名、および認証メカニズムを使用すること。
- 実行時のエラーを回避するため、Observability Pipelines で設定する前にテストすること。

### SQL クエリの作成、検証、テスト {#write-validate-and-test-sql-queries}

SQL クエリを作成してテストします。Observability Pipelines でクエリを設定する前に、[外部ツール](#external-tools-for-validating-queries)を使用して検証します。[SQL クエリをローカルファイルに保存し](#4-store-the-sql-queries-in-local-files)、Worker が実行できるようにします。

**注記**: 

- Worker が実行するのは、`SELECT` と `SELECT DISTINCT` のステートメントによる読み取り専用クエリだけです。`INSERT`、`UPDATE`、`DELETE`、DDL ステートメントなど、データを変更するクエリは拒否されます。
- インクリメンタル実行では、パラメータ化されたクエリがサポートされています。詳細については、[インクリメンタルクエリ](#incremental-queries)を参照してください。
- 読み取り専用ロールを使用して各クエリが正常に実行され、想定されるスキーマが返されることを確認します。

#### クエリを検証するための外部ツール {#external-tools-for-validating-queries}

Datadogでは、クエリの検証およびテストに以下のツールを推奨しています。

- サードパーティツール: 
  - DBeaver
  - DataGrip
  - TablePlus
  - DbVisualizer
- MySQL ネイティブツール: MySQL Workbench

### SQL クエリをローカルファイルに保存 {#store-the-sql-queries-in-local-files}

Worker が実行する各 SQL クエリを、それぞれ個別のローカルファイルに保存します。

**注**: 

- 各 SQL クエリファイルには、クエリを 1 つだけ含める必要があります。
- ファイルは `observability-pipelines-worker` グループおよび `observability-pipelines-worker` ユーザーが所有しているか、少なくともグループまたはユーザーが読み取り可能である必要があります。
- ファイルは、デフォルトで `/var/lib/observability-pipelines-worker/config/` に設定されている構成データディレクトリ内に配置する必要があります。詳細については、[Advanced Worker Configurations][2]を参照してください。

## セットアップ {#setup}

<div class="alert alert-danger">シークレット管理の場合: MySQL URI 接続文字列の識別子のみを入力します。実際の値は入力し<b>ない</b>ようにします。</div>

最初に[前提条件の手順](#prerequisites)を完了します。次に、[パイプラインをセットアップ][1]する際に、MySQL ソースとその環境変数を設定します。以下の情報は、パイプラインUIで構成されます。

パイプライン UI で MySQL ソースを選択した後: 

1. URI 接続文字列の識別子を入力します。フィールドを空白のままにすると、[デフォルト](#secret-defaults)が使用されます。
    - パイプライン内に複数のデータベースソースがある場合、各ソースは一意の識別子を使用する必要があります。詳細については、[パイプラインでの複数のデータベースソースの使用](#using-multiple-database-sources-in-a-pipeline)を参照してください。
1. 各 SQL クエリのパラメータを設定します。
    1. クエリの名前を入力します。クエリ名は、各 MySQL ソース内で一意である必要があります。最大 64 文字で、英字、数字、アンダースコア (`_`)、ハイフン (`-`) のみを使用できます。
    1. 検証済みの SQL クエリを含むローカルファイルへのパスを入力します。
        - **注**: ファイルパスは、構成データディレクトリからの相対パスです。例えば、SQL ファイルのパスが `/var/lib/observability-pipelines-worker/config/db_queries/query.sql` の場合、パス `db_queries/query.sql` を入力します。
    1. クエリタイプ ({{< ui >}}Batch{{< /ui >}} または {{< ui >}}Incremental{{< /ui >}}) を選択します。詳細については、[Worker によるクエリの実行方法](#how-the-worker-runs-queries)を参照してください。
        - {{< ui >}}Incremental{{< /ui >}} の場合: 
          1. [増分カラム](#incremental-columns)を定義します。
          1. 開始時の[チェックポイント値](#checkpoint-values)を設定します。
    1. cron 構文を使用してクエリのスケジュールを定義します。以下は、さまざまなクエリスケジュールに対する cron 構文の例です。
      | クエリスケジュール             | cron 式 |
      |----------------------------|-----------------|
      | 毎時 17 分に | `17 */1 * * *`  |
      | 毎時 45 分に | `45 * * * *`    |
      | 毎分 | `*/1 * * * *`   |
      | 毎日 08:00 に | `0 8 * * *`     |
    1. {{< ui >}}Add query{{< /ui >}} をクリックして、別のクエリを追加します。詳細については、[複数のクエリ](#multiple-queries)セクションを参照してください。
1. (任意) {{< ui >}}Max connections{{< /ui >}} フィールドに、Worker がデータベースに対して開くことができる同時接続の最大数を入力します。フィールドを空白のままにすると、Worker はクエリごとに 1 つの接続を使用し、最大で 50 接続まで使用します。詳細については、[複数のクエリ](#multiple-queries)セクションを参照してください。

{{% observability_pipelines/secrets_env_var_note %}}

## パイプラインでの複数のデータベースソースの使用 {#using-multiple-database-sources-in-a-pipeline}

パイプラインには、複数の MySQL ソースやその他のデータベースソースを追加できます。各データベースソースは、URI 接続文字列に対して一意の識別子を使用する必要があります。2 つのデータベースソースが同じ識別子を使用している場合、または両方がデフォルトの `SOURCE_DATABASE_CONNECTION_STRING` 識別子を使用している場合、それらは同じ接続文字列を使用します。

各データベースソースについて、URI 接続文字列フィールドに異なる識別子を入力します。次に、各接続文字列をそれぞれの識別子で保存します: 

- **シークレット管理**: `MYSQL_ORDERS_CONNECTION_STRING` や `MYSQL_BILLING_CONNECTION_STRING` など、入力した識別子を使用して、各接続文字列をシークレットマネージャーに保存します。
- **環境変数**: 各接続文字列の環境変数を設定します。環境変数は、入力した識別子の先頭に `DD_OP_` を付加したものです。例えば、識別子として `MYSQL_ORDERS_CONNECTION_STRING` および `MYSQL_BILLING_CONNECTION_STRING` を入力した場合は、以下の環境変数を設定します: 

  ```
  DD_OP_MYSQL_ORDERS_CONNECTION_STRING=mysql://myUsername:myPassword@orders-db.example.com:3306/orders
  DD_OP_MYSQL_BILLING_CONNECTION_STRING=mysql://myUsername:myPassword@billing-db.example.com:3306/billing
  ```

## シークレットのデフォルト {#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "シークレット管理" %}}

- MySQL URI 接続文字列の識別子: 
	- データベースへの接続に必要なパラメータ(データベースエンジン、ホスト、ポート、認証情報など)を含む URI を参照します。
	- デフォルトの識別子は`SOURCE_DATABASE_CONNECTION_STRING`です。

{{% /tab %}}

{{% tab "環境変数" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/mysql %}}

{{% /tab %}}
{{< /tabs >}}

## 制限事項と要件{#limits-and-requirements}

### ワーカーとパイプライン{#worker-and-pipelines}

#### シングルノード実行の要件{#single-node-execution-requirements}

{{% observability_pipelines/database_source/single_node_execution source="MySQL" %}}

### 認証情報と IAM の外部管理 {#manage-credentials-and-iam-externally}

{{% observability_pipelines/database_source/manage_credentials_externally %}}

## ヘルス指標{#health-metrics}

すべてのソースから出力される[コンポーネントメトリクス][5]および[ソースバッファメトリクス][6]については、[パイプライン使用状況メトリクス][7]のドキュメントを参照してください。データベースソースメトリクスでフィルタリングまたはグループ化するには、タグ`component_type:database`を使用します。

### チェックポイントメトリクス{#checkpoint-metrics}

MySQLソースは、各増分クエリに対してこれらのメトリクスも出力し、`query_name`でタグ付けします。

**注**: チェックポイントメトリクスは、Worker バージョン 2.27 以降で利用可能です。Worker バージョン 2.26.x 以前では、最新のチェックポイント値については `Checkpoint updated` ログメッセージを参照してください。

{{% observability_pipelines/database_source/checkpoint_metrics %}}

#### チェックポイントの進行状況の監視 {#monitor-checkpoint-progress}

{{% observability_pipelines/database_source/monitor_checkpoint_progress %}}

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /ja/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/
[4]: https://dev.mysql.com/doc/refman/9.2/en/create-role.html
[5]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[6]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#source-buffer-metrics
[7]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[8]: /ja/observability_pipelines/configuration/install_the_worker/?platform=kubernetes#persistence-and-pod-scheduling