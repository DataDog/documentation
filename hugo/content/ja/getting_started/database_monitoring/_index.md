---
description: データベースの健全性とパフォーマンスを監視し、低速なクエリのトラブルシューティングを行い、クエリの分析と最適化のためのダッシュボードを作成します。
further_reading:
- link: /database_monitoring/
  tag: ドキュメント
  text: データベース監視
- link: /database_monitoring/troubleshooting/
  tag: ドキュメント
  text: トラブルシューティング
- link: https://www.datadoghq.com/blog/database-performance-monitoring-datadog/
  tag: ブログ
  text: Datadog によるデータベースパフォーマンス監視
- link: https://dtdg.co/fe
  tag: 基礎スキルの習得
  text: インタラクティブなセッションに参加して Database Monitoring のスキルを向上
- link: https://learn.datadoghq.com/courses/database-monitoring
  tag: ラーニングセンター
  text: Datadog DBM を使用した Postgres データベースの監視
title: データベース監視の開始方法
---
## 概要 {#overview}

Datadog Database Monitoring は、データベースの健全性とパフォーマンスをより深く理解し、問題の根本原因を特定するのに役立ちます。

1か所で以下を表示できます。

* ホストレベルのメトリクス
* 実行計画
* 過去のクエリパフォーマンスメトリクス

このガイドに従って、サンプルの PostgreSQL データベースに Datadog Database Monitoring をセットアップします。次に、負荷の高いクエリを特定し、低速なクエリのトラブルシューティングを行い、クエリボリュームの変化を表示するダッシュボードを作成します。

## セットアップ {#setup}

### 前提条件 {#prerequisites}

開始する前に、[Datadog account][1] が必要です。

サンプルアプリケーションを実行するには、[GNU Make][2] と [Docker Desktop][3] がインストールされたマシンが必要です。Datadog の [API key][4] を用意します。

### サンプルアプリケーションのインストール {#install-the-example-application}

このサンプルアプリケーションは、PostgreSQL または MySQL データベース、Datadog Agent、現実的なデータベーストラフィックを継続的に生成する Go の注文アプリの 3 つのコンテナを実行します。アプリの実行中、Agent は以下のシグナルを Datadog に送信します。

| シグナル | 説明 |
|---|---|
| クエリメトリクス | クエリごとのレイテンシ、実行回数、調査された行数。|
| | 実行時にサンプリングされ、コストの高い操作を明らかにする実行計画。|
| フルテーブルスキャン | `SELECT * FROM orders WHERE status = ?` クエリには `status` のインデックスがないため、シーケンシャルスキャンが発生します。
| ロック競合 | このアプリは `SELECT ... FOR UPDATE` を使用して、同時に発生する行ロックをシミュレートします。|
| APM ↔ DBM の相関 | orders サービスのトレースがデータベースクエリにリンクされ、エンドツーエンドの可視性が得られます。|

このデータは、Datadog Database Monitoring で確認できます。

以下の手順に従って、macOS または Linux にサンプルアプリケーションをインストールします。

1. サンプルアプリケーションを含む [リポジトリ][5] をクローンします。
    ```
    git clone https://github.com/DataDog/dd-database-monitoring-example
    ```

2. `dd-database-monitoring-example` ディレクトリに移動します。
    ```
    cd dd-database-monitoring-example
    ```

3. 環境変数 `DD_API_KEY` に Datadog API キーを設定します。
    ```
    export DD_API_KEY=<API_KEY>
    ```

4. アプリケーションを起動します。監視するデータベースを選択します。
   - **PostgreSQL:**
     ```
     make postgres
     ```
   - **MySQL:**
     ```
     make mysql
     ```

   Datadog アカウントが US1 サイトにない場合は、`make` を実行する前に `DD_SITE` もエクスポートします。
   ```
   export DD_SITE=datadoghq.eu   # example: EU site
   ```

   このコマンドは、Ctrl + C を押して停止するまで実行され続けます。

## 負荷の高いクエリの特定{#identify-an-expensive-query}

どのクエリがデータベースの処理時間を最も多く消費していますか？調べるには、[Query Metrics] ビューを使用します。

1. [Database Monitoring][6] ページで、UI の {{< ui >}}Query metrics{{< /ui >}} タブをクリックします。

2. [Normalized Query] テーブルを {{< ui >}}Percent time{{< /ui >}} でソートし、データベースが実行に最も時間を費やしているクエリを確認します。

   データベースの処理時間を最も多く消費するクエリが先頭行に表示されます。`orders` テーブルを `status` でスキャンするクエリを探します。例えば、`SELECT * FROM orders WHERE status = ?` です。このクエリは `status` 列にインデックスがないため負荷が高く、データベースは実行のたびにテーブル全体をシーケンシャルスキャンします。

   {{< img src="database_monitoring/dbm_qm_sort_time.png" alt="処理時間の割合でソートされた正規化クエリ" style="width:100%;">}}

## 低速なクエリのトラブルシューティング{#troubleshoot-a-slow-query}

Datadog Database Monitoring では、低速なクエリを特定するだけでなく、原因の診断も行えます。クエリのExplain Plan（実行計画）は、データベースがクエリを解決するために実行する手順を示します。[Query Samples](クエリサンプル) ビューでサンプルをクリックすると、Explain Plan を表示できます。

1. [Database Monitoring][6] で {{< ui >}}Samples{{< /ui >}} タブを選択して、[Query Samples] ビューに移動します。

2. {{< ui >}}In{{< /ui >}} ドロップダウンで {{< ui >}}Explain Plans{{< /ui >}} を選択します。

3. [Normalized Query] テーブルを {{< ui >}}Duration{{< /ui >}} でソートします。

   {{< img src="database_monitoring/dbm_qs_explain_plan_duration.png" alt="所要時間順に並べ替えられた正規化クエリサンプル">}}

4. テーブル内で {{< ui >}}Explain Plan{{< /ui >}} 列にデータがあるクエリを見つけ、クリックして [Sample Details](サンプルの詳細) ページを開きます。

5. {{< ui >}}Explain Plan{{< /ui >}} の下で {{< ui >}}List View{{< /ui >}} をクリックします。リストビューでは、データベースがクエリを実行するために行う各ステップ（操作タイプ、実行対象のテーブル、コスト見積もりなど）が詳細に表示されるため、クエリが遅い理由を理解するための出発点となります。

   {{< img src="database_monitoring/dbm_qs_explain_plan_list_view.png" alt="orders テーブルでの Seq Scan を示すクエリ実行計画">}}

## トレースとデータベースクエリの関連付け {#correlate-traces-and-database-queries}

orders アプリは、生成したデータベースクエリに自動的にリンクされる APM トレースを出力します。この関連付けを使用して、遅いトレースと原因となったクエリの間をシームレスに移動します。

1. [APM > Traces][7] に移動し、orders サービスのトレースを見つけます。

2. トレースのフレームチャートで、データベーススパンをクリックして詳細パネルを開きます。

3. 詳細パネルで {{< ui >}}View in DBM{{< /ui >}} をクリックすると、Database Monitoring の該当クエリに直接移動します。

逆に、Database Monitoring のクエリサンプルで {{< ui >}}View Trace{{< /ui >}} をクリックすると、元の APM トレースが開きます。

{{< img src="database_monitoring/dbm_apm_correlation.png" alt="DBM クエリサンプルにリンクされた APM トレース" style="width:100%;">}}

## データベースの健全性とパフォーマンスの可視化 {#visualize-database-health-and-performance}

データベースの健全性とパフォーマンスを一目で把握するには、Datadog Database Monitoring のメトリクスをダッシュボードに追加します。

### クエリボリュームの変化を表示 {#view-changes-in-query-volume}

例えば、{{< ui >}}Change{{< /ui >}} ウィジェットを追加してクエリ数のメトリクスを追跡すると、過去 1 時間のクエリボリュームの絶対的な変化を確認できます。

1. UI で {{< ui >}}Dashboards{{< /ui >}} > {{< ui >}}New Dashboard{{< /ui >}} を選択します。

2. ダッシュボードの名前を入力します。{{< ui >}}New Dashboard{{< /ui >}} ボタンをクリックして、新しいダッシュボードに移動します。

2. ダッシュボードにコンテンツを追加するには、{{< ui >}}Add Widgets{{< /ui >}} をクリックします。

3. ウィジェットカルーセルで {{< ui >}}Change{{< /ui >}} ウィジェットを選択します。

4. {{< ui >}}Metric{{< /ui >}} ドロップダウンで `postgresql.queries.count` を選択します。このメトリクスは、PostgreSQL データベースに送信されたクエリの数をカウントします。MySQL を監視している場合は、代わりに `mysql.queries` を使用します。

5. ウィジェットがホストごとにクエリを集計するように、{{< ui >}}Break it down by{{< /ui >}} ドロップダウンで `host` を選択します。

   {{< img src="database_monitoring/dashboard_change_postgres.png" alt="postgres クエリメトリクス用の変化ウィジェットの設定" style="width:100%;">}}

7. {{< ui >}}Save{{< /ui >}} ボタンをクリックします。ダッシュボードに新しいウィジェットが表示されます。

   {{< img src="database_monitoring/dashboard_change_widget.png" alt="クエリ数を表示する変化ウィジェット" style="width:100%;">}}

### すぐに使えるダッシュボードを表示{#view-out-of-the-box-dashboards}

Datadog Database Monitoring が提供するすぐに使えるダッシュボードで、現在のデータベースアクティビティやリソース使用率などを確認できます。

ダッシュボードにアクセスするには、[Database Monitoring][6] ページで {{< ui >}}Dashboards{{< /ui >}} タブを選択し、表示するダッシュボードを選びます。

すぐに使えるダッシュボードは、クローンを作成してニーズに合わせて変更できます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/free-datadog-trial/
[2]: https://www.gnu.org/software/make/
[3]: https://www.docker.com/products/docker-desktop/
[4]: https://app.datadoghq.com/organization-settings/api-keys
[5]: https://github.com/DataDog/dd-database-monitoring-example
[6]: https://app.datadoghq.com/databases
[7]: https://app.datadoghq.com/apm/traces