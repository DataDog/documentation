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

{{< callout url="#" btn_hidden="true" header="Preview への参加" >}}
MySQL ソースは Preview です。アクセスをリクエストするには、アカウントマネージャーにお問い合わせください。
{{< /callout >}}

<div class="alert alert-danger">Datadog では、MySQL ソースに Worker バージョン 2.27.0 以降の使用を推奨しています。複数のクエリとチェックポイントストレージには、バージョン 2.27.0 以降が必要です。</div>

{{% observability_pipelines/database_source/overview source="MySQL" %}}

### このソースを使用するタイミング {#when-to-use-this-source}

{{% observability_pipelines/database_source/when_to_use source="MySQL" %}}

## Worker がクエリを実行する方法 {#how-the-worker-runs-queries}

{{% observability_pipelines/database_source/query_types %}}

### インクリメンタルクエリ {#incremental-queries}

インクリメンタルクエリの場合、結果の一貫性を保つために SQL クエリは以下を満たす必要があります。

- MySQL ソースが各スケジュール実行時に `placeholder` を [チェックポイント値](#checkpoint-values) に置き換え、最新の結果を取得できるようにするための `WHERE <incremental_column> <operation> <placeholder>` 句。
  - `incremental_column`: インクリメンタル値を持つカラム。この値は、MySQL ソースの設定で指定したカラムの値と同じである必要があります。
  - `operation`: ユースケースに基づいて、`>`、`<`、`>=`、または `<=` を入力します。
  - `placeholder`: `?` を入力します。
- MySQL ソースが最新の値を取得できるよう、データベースから行を期待される順序で返すための `ORDER BY <incremental_column>` 句。

これは、すべてのオプションを使用した例です。`SELECT * FROM orders WHERE order_id > ? ORDER BY order_id LIMIT 500;`最後のチェックポイント値が `7` の場合、このクエリは `order_id` カラムの値が `7` より大きいすべての行を取得します。

#### インクリメンタルカラム {#incremental-columns}

インクリメンタルカラムは、各新規クエリの進捗状況を追跡するために使用されます。インクリメンタルクエリでは、以下のカラムタイプがサポートされています。

- `Varchar`
- `Int`, `float`, `real`, `bigint`, `number`
- `Timestamp`
- `Datetime`

Datadog では、インクリメンタルカラムに一意のインクリメンタル識別子を使用することを推奨しています。一意ではない識別子 (`timestamp` など) を使用すると、次のような問題が発生する可能性があります。

- クエリで `>` や `<` などの厳密な演算子を使用した場合のデータ損失。
- `>=` などの包含演算子を使用した場合のデータ重複。

#### チェックポイント値 {#checkpoint-values}

各インクリメンタルクエリには独自のチェックポイントがあり、Worker が送信した最後のインクリメンタルカラムの値が記録されます。クエリの実行中、Worker は最大 1,000 行のセットを送信するたびにチェックポイントを更新します。実行が途中で失敗またはタイムアウトした場合、次の実行は Worker が送信した最後の行の続きから再開されます。

Worker バージョン 2.27 以降では、Worker は 5 秒ごと、および停止時にデータディレクトリにチェックポイント値を保存します。データディレクトリは `DD_OP_DATA_DIR` によって設定され、デフォルトは `/var/lib/observability-pipelines-worker` です。Worker の再起動後またはパイプラインの更新後、各クエリは開始時のチェックポイント値ではなく、保存されたチェックポイント値から再開されます。予期しないシャットダウンやクラッシュの後、Worker は保存されたチェックポイントから再開されます。

**注**: 

- Worker バージョン 2.26.x 以前では、チェックポイント値はメモリ内にのみ保存されます。Worker の再起動後またはパイプラインの更新後、各クエリは開始時のチェックポイント値から再開されます。
- クエリの名前、インクリメンタルカラム、または開始時のチェックポイント値を変更すると、クエリは開始時のチェックポイント値から再開されます。クエリを削除すると、保存されていたチェックポイント値も削除されます。
- Worker がデータディレクトリに書き込めない場合、チェックポイント値はメモリ内にのみ保持され、次の警告がログに記録されます: `Cannot store checkpoints in the data directory, keeping them in memory.`
- Kubernetes では、データディレクトリが永続ボリューム上にある場合にのみ、ポッドの再スケジュール後もチェックポイント値が保持されます。永続ボリュームを有効にするには、Observability Pipelines Helm チャートで `persistence.enabled: true` を設定します。詳細については、Install the Worker ページの [永続性とポッドのスケジューリング][8] セクションを参照してください。

### 複数のクエリ {#multiple-queries}

<div class="alert alert-danger">複数のクエリの実行は、Worker バージョン 2.27 以降で利用可能です。以前のバージョンでは、パイプラインごとに 1 つのクエリのみが実行されます。</div>

MySQL ソースのクエリは、それぞれ独自のスケジュールで並列に実行され、1 つのデータベース接続プールを共有します: 

- デフォルトでは、プールにはクエリごとに 1 つの接続があり、最大 50 接続まで可能です。
- データベースへの負荷を制限するには、{{< ui >}}Max connections{{< /ui >}} フィールドに 1 から 50 の値を設定します。詳細については、[セットアップ](#setup) セクションを参照してください。
- 同時に実行されるクエリの数が接続数を超える場合、クエリは 5 分間のクエリタイムアウトに達するまで空き接続を待機します。
- MySQL ソースは最大 1,000 個のクエリを実行できます。

## 前提条件 {#prerequisites}

MySQL ソースを設定する前に、Observability Pipelines が資格情報、接続性、クエリを使用前に検証できるよう、以下の前提条件を満たします。これらの手順を完了するには、MySQL Workbench やサードパーティ製ツールなど、Observability Pipelines の外部にある [ツール](#external-tools-for-validating-queries) を使用します。

1. [データベースロールを作成する](#1-create-a-database-role)。
1. [接続文字列を検証する](#2-validate-the-connection-string)。
1. [SQLクエリを作成、検証、テストする](#3-write-validate-and-test-sql-queries)。
1. [SQLクエリをローカルファイルに保存する](#4-store-the-sql-queries-in-local-files)。

### 1. データベースロールの作成 {#1-create-a-database-role}

ログ収集用のデータベース [ロール][4] がまだない場合は、作成します。ロールは以下の要件を満たす必要があります。
- データの変更や書き込み権限を持たない、読み取り専用アクセス権があること。
- ログ収集に使用するターゲットクエリを実行する権限があること。
- ログ収集に必要なデータベース、スキーマ、テーブルのみにスコープが限定されていること。

### 2. 接続文字列の検証 {#2-validate-the-connection-string}

接続文字列は以下の要件を満たす必要があります。

- 前のステップで作成したロールを使用して認証できること。
- Observability Pipelines Worker が実行される環境からデータベースに正常に接続できること。
- 形式は `mysql://<username>:<password>@<host>:<port>/<database>` であること (例: `mysql://myUsername:myPassword@db.example.com:3306/mydatabase`)。
- 正しいホスト、ポート、データベース名、および認証メカニズムを使用すること。
- 実行時のエラーを回避するため、Observability Pipelines で設定する前にテストすること。

### 3. SQL クエリの作成、検証、テスト {#3-write-validate-and-test-sql-queries}

SQL クエリを作成してテストします。すべての SQL クエリを、Observability Pipelines で設定する前に、Observability Pipelines の外部にある [ツール](#external-tools-for-validating-queries) を使用して検証します。[Worker が実行できるように、SQL クエリをローカルファイルに保存します](#4-store-the-sql-queries-in-local-files)。

**注**: 

- 読み取り専用クエリのみが実行されます。これは、`SELECT` および `SELECT DISTINCT` ステートメントのみがサポートされていることを意味します。データを変更するクエリ (`INSERT`、`UPDATE`、`DELETE`、`DDL`) はすべて拒否されます。
- パラメータ化されたクエリは増分実行に対応しています。詳細については、[増分クエリ](#incremental-queries)を参照します。
- 各クエリが読み取り専用ロールで正常に実行され、期待されるスキーマを返すことを確認します。

#### クエリを検証するための外部ツール {#external-tools-for-validating-queries}

Datadogでは、クエリの検証およびテストに以下のツールを推奨しています。

- サードパーティ製ツール:
  - DBeaver
  - DataGrip
  - TablePlus
  - DbVisualizer
- ネイティブ MySQL ツール: MySQL Workbench

### 4. SQL クエリをローカルファイルに保存する {#4-store-the-sql-queries-in-local-files}

Worker が実行する各 SQL クエリを、それぞれ別のローカルファイルに保存します。

**注**: 

- 各 SQL クエリファイルには、クエリを 1 つだけ含める必要があります。
- ファイルは `observability-pipelines-worker` グループと `observability-pipelines-worker` ユーザーが所有するか、少なくともそのグループまたはユーザーが読み取れる必要があります。
- ファイルは構成データディレクトリ内に配置する必要があります。デフォルトのディレクトリは `/var/lib/observability-pipelines-worker/config/` です。詳細については、[Advanced Worker Configurations][2] を参照します。

## セットアップ {#setup}

<div class="alert alert-danger">シークレット管理の場合: MySQL URI 接続文字列の識別子のみを入力します。実際の値は入力し <b>ない</b>でください。</div>

最初に [前提条件の手順](#prerequisites)を完了します。次に、[パイプラインをセットアップ][1]する際に、MySQL ソースとその環境変数を設定します。以下の情報はパイプライン UI で設定します。

パイプライン UI で MySQL ソースを選択した後: 

1. URI 接続文字列の識別子を入力します。空白のままにすると、[デフォルト](#secret-defaults)が使用されます。
    - パイプライン内に複数のデータベースソースがある場合、各ソースは一意の識別子を使用する必要があります。詳細については、[パイプラインで複数のデータベースソースを使用する](#using-multiple-database-sources-in-a-pipeline)を参照してください。
1. 各 SQL クエリのパラメータを設定します。
    1. クエリの名前を入力します。クエリ名は、各 MySQL ソース内で一意である必要があります。最大 64 文字までで、英数字、アンダースコア (`_`)、ハイフン (`-`) のみを使用できます。
    1. 検証済みの SQL クエリを含むローカルファイルへのパスを入力します。
        - **注**: すべてのファイルパスは構成データディレクトリからの相対パスとして扱われます。例えば、SQL ファイルのパスが `/var/lib/observability-pipelines-worker/config/config/db_queries/query.sql` の場合、パス `/db_queries/query.sql` を入力します。
    1. クエリタイプ ({{< ui >}}Batch{{< /ui >}} または {{< ui >}}Incremental{{< /ui >}}) を選択します。詳細については、[Worker がクエリを実行する方法](#how-the-worker-runs-queries)を参照します。
        - {{< ui >}}Incremental{{< /ui >}} の場合: 
          1. [増分列](#incremental-columns)を定義します。
          1. 開始時の[チェックポイント値](#checkpoint-values)を設定します。
    1. cron 構文を使用してクエリのスケジュールを定義します。以下は、さまざまなクエリスケジュールの cron 構文の例です。
      | クエリスケジュール             | cron 式 |
      |----------------------------|-----------------|
      | 毎時 17 分 | `17 */1 * * *`  |
      | 毎時 45 分 | `45 * * * *`    |
      | 1 分ごと                | `*/1 * * * *`   |
      | 毎日午前 8 時に 1 回         | `0 8 * * *`     |
    1. [{{< ui >}}Add query{{< /ui >}}] をクリックして別のクエリを追加します。詳細については、[複数のクエリ](#multiple-queries)セクションを参照します。
1. (オプション) {{< ui >}}Max connections{{< /ui >}} フィールドに、Worker がデータベースに対して開ける同時接続の最大数を入力します。空白のままにすると、Worker はクエリごとに 1 つ、最大 50 の接続を使用します。詳細については、[複数のクエリ](#multiple-queries)セクションを参照します。

{{% observability_pipelines/secrets_env_var_note %}}

## パイプラインで複数のデータベースソースを使用する{#using-multiple-database-sources-in-a-pipeline}

パイプラインには複数の MySQL ソースやその他のデータベースソースを追加できます。各データベースソースは、URI 接続文字列に一意の識別子を使用する必要があります。2 つのデータベースソースが同じ識別子を使用する場合、または両方がデフォルトの `SOURCE_DATABASE_CONNECTION_STRING` 識別子を使用する場合、同じ接続文字列が使用されます。

各データベースソースの URI 接続文字列フィールドに、それぞれ異なる識別子を入力します。次に、各接続文字列を独自の識別子で保存します。

- **シークレット管理**: 各接続文字列を、入力した識別子 (`MYSQL_ORDERS_CONNECTION_STRING` や `MYSQL_BILLING_CONNECTION_STRING` など) でシークレットマネージャーに保存します。
- **環境変数**: 各接続文字列に対して環境変数を設定します。環境変数名は、入力した識別子の先頭に `DD_OP_` を付けたものです。例えば、識別子として `MYSQL_ORDERS_CONNECTION_STRING` と `MYSQL_BILLING_CONNECTION_STRING` を入力した場合、次の環境変数を設定します。

  ```
  DD_OP_MYSQL_ORDERS_CONNECTION_STRING=mysql://myUsername:myPassword@orders-db.example.com:3306/orders
  DD_OP_MYSQL_BILLING_CONNECTION_STRING=mysql://myUsername:myPassword@billing-db.example.com:3306/billing
  ```

## シークレットのデフォルト{#secret-defaults}

{{% observability_pipelines/set_secrets_intro %}}

{{< tabs >}}
{{% tab "シークレット管理" %}}

- MySQL URI 接続文字列の識別子: 
	- データベースへの接続に必要なパラメータ (データベースエンジン、ホスト、ポート、認証情報など) を含む URI を参照します。
	- デフォルトの識別子は `SOURCE_DATABASE_CONNECTION_STRING` です。

{{% /tab %}}

{{% tab "環境変数" %}}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/mysql %}}

{{% /tab %}}
{{< /tabs >}}

## 制限と要件{#limits-and-requirements}

### Worker とパイプライン{#worker-and-pipelines}

#### シングルノード実行の要件{#single-node-execution-requirements}

- Observability Pipelines Workers は、シェアードナッシングアーキテクチャでデプロイされます。
- Datadog では、MySQL ソースを使用するパイプラインを 1 つの Worker ノードだけにデプロイすることを推奨しています。そうしないと、複数の Worker が同じデータを重複して取得するおそれがあります。

### 認証情報と IAM の外部管理{#manage-credentials-and-iam-externally}

データベースのユーザー、ロール、権限は、Datadog の外部で作成および管理する必要があります。

## ヘルスメトリクス{#health-metrics}

すべてのソースから出力される[コンポーネントメトリクス][5]と[ソースバッファメトリクス][6]については、[Pipelines 使用状況メトリクス][7]のドキュメントを参照します。データベースソースのメトリクスをフィルタリングまたはグループ化するには、タグ `component_type:database` を使用します。

### チェックポイントメトリクス{#checkpoint-metrics}

MySQL ソースも、各増分クエリに対してこれらのメトリクスを出力し、`query_name` でタグ付けします。

**注**: : チェックポイントメトリクスは、Worker バージョン 2.27 以降で利用できます。Worker バージョン 2.26.x 以前では、最新のチェックポイント値について `Checkpoint updated` ログメッセージを参照します。

`pipelines.database_checkpoint_value`
: 最新のチェックポイント値。Workerは、増分列に数値またはタイムスタンプが含まれている場合にのみ、このメトリクスを出力します。タイムスタンプは Unix 秒単位で報告されます。

`pipelines.database_checkpoint_last_updated_timestamp_seconds`
: チェックポイント値が最後に更新された時刻 (Unix 秒単位)。

#### チェックポイントの進行状況を監視する{#monitor-checkpoint-progress}

増分クエリが新しいデータを取得しなくなったときにアラートを受け取るには、`pipelines.database_checkpoint_value` を対象に `query_name` でグループ化し、アラートタイプを [**Change**](変更) に設定した[メトリクスモニター][9]を作成します。評価ウィンドウ内の変化が `0` 以下になったときにアラートを出すようにモニターを設定します。

クエリの実行間隔と、テーブルに新しい行が追加される通常の間隔の両方より長い評価ウィンドウを選択します。データの受信頻度が低いテーブルや実行間隔が長いクエリの場合は、誤ったアラートを避けるために、より長いウィンドウを使用します。

チェックポイント値が減少したときにアラートを出すこともできます。値の減少は、クエリが開始時のチェックポイント値から再開されたことを意味し、データの重複につながる可能性があります。これが発生する場合については、[チェックポイント値](#checkpoint-values)を参照します。

**注**: `pipelines.database_checkpoint_value`は、数値型またはタイムスタンプ型の増分列に対してのみ出力されます。その他の列タイプについては、代わりに`pipelines.database_checkpoint_last_updated_timestamp_seconds`を監視します。

[1]: https://app.datadoghq.com/observability-pipelines
[2]: /ja/observability_pipelines/configuration/install_the_worker/advanced_worker_configurations/
[4]: https://dev.mysql.com/doc/refman/9.2/en/create-role.html
[5]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[6]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#source-buffer-metrics
[7]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[8]: /ja/observability_pipelines/configuration/install_the_worker/?platform=kubernetes#persistence-and-pod-scheduling
[9]: /ja/monitors/types/metric/?tab=change