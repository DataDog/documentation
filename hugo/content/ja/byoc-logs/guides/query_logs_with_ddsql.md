---
description: Datadog Notebooks で DDSQL を使用して、BYOC Logs インデックスに保存されたログをクエリする方法を学びます。
further_reading:
- link: /ddsql_reference/
  tag: ドキュメント
  text: DDSQL リファレンス
- link: /notebooks/advanced_analysis/
  tag: ドキュメント
  text: Notebooks の分析機能
- link: /byoc-logs/operate/search_logs/
  tag: ドキュメント
  text: BYOC Logs の検索
title: Notebooks で DDSQL を使用した BYOC Logs のクエリ
---
<div class="alert alert-info">BYOC Logs の DDSQL サポートはプレビュー版です。</div>

## 概要 {#overview}

[Datadog Notebooks][2] で [DDSQL][1] を使用し、BYOC (Bring Your Own Cloud) Logs インデックスに保存されたログに対して SQL クエリを実行します。DDSQL を使用すると、次のことができます。

- ログデータを集計、バケット化、ランク付けする
- 文字列関数、時間関数、ネットワーク関数を適用する
- ウィンドウ関数を使用する
- 1 つのクエリで複数の BYOC Logs クラスターのログを結合する

## 前提条件 {#prerequisites}

- ログが取り込まれている、稼働中の BYOC Logs デプロイメント。
- [Datadog Notebooks][3] へのアクセス権。
- BYOC Logs インデックス名。形式は `byoc--<CLUSTER_NAME>--<INDEX_NAME>`。[Log Explorer][4] の {{< ui >}}BYOC INDEXES{{< /ui >}} で確認できます。

## BYOC Logs のクエリ {#query-byoc-logs}

DDSQL で BYOC Logs をクエリするには、BYOC Logs インデックスからログを選択するデータソースセルを追加します。次に、分析セルからそのセルをクエリします。

### BYOC Logs データソースの追加 {#add-a-byoc-logs-data-source}

1. ノートブックで `/datasource` と入力して [<kbd>Enter</kbd>] を押すか、ページ下部の {{< ui >}}Data Source{{< /ui >}} タイルをクリックします。
1. データソースとして {{< ui >}}Logs{{< /ui >}} を選択します。
1. 検索バーに、BYOC Logs インデックスを含むクエリを入力します。例: 

   ```text
   index:byoc--cluster-1--application service:(checkout OR payments)
   ```

   クラスター内のすべてのインデックスをクエリするには、`index:byoc--<CLUSTER_NAME>` を使用します。
1. セルの名前を `app_logs` のような短い名前に変更します。この名前をSQLクエリのテーブル名として使用します。

クエリまたは結合を行うログセットごとに、個別のデータソースセルを追加します。このページの例では、2つのデータソースを使用しています。

| データソース名 | クエリ | 例で使用される属性 |
|------------------|-------|-----------------------------|
| `app_logs` | `index:byoc--cluster-1--application` | `@latency_ms` |
| `access_logs` | `index:byoc--cluster-2--access` | `@status_code`, `@duration_ms`, `@url`, `@user_agent` |

### SQLクエリを記述する {#write-a-sql-query}

1. ノートブックで `/sql` と入力して [<kbd>Enter</kbd>] を押すか、ページ下部の {{< ui >}}SQL Query{{< /ui >}} タイルをクリックします。
1. クエリを記述します。データソースセル名をテーブル名として使用します。
1. {{< ui >}}Run{{< /ui >}} をクリックします。

`timestamp`、`host`、`service`、`status`、`message` などの予約済み属性は、名前で参照します。その他の属性は、`@` プレフィックスを付けて二重引用符で囲んで参照します(例: `"@latency_ms"`)。例: 

```sql
SELECT service, COUNT(*) AS events
FROM app_logs
GROUP BY service
ORDER BY events DESC
```

## クエリの例 {#example-queries}

サポートされている構文と関数の全リストについては、[DDSQL リファレンス][1] を参照してください。

以下の例では、[BYOC Logs データソースの追加](#add-a-byoc-logs-data-source)セクションで説明した `app_logs` と `access_logs` のデータソースセルを使用します。テーブル名と属性名を自身のものに置き換えます。

### サービスごとのレイテンシ統計 {#latency-statistics-per-service}

このクエリを使用して、サービス間の平均、最大、およびパーセンタイルレイテンシを比較します。

```sql
SELECT service,
       COUNT(*) AS events,
       ROUND(AVG("@latency_ms"), 2) AS avg_ms,
       MAX("@latency_ms") AS max_ms,
       APPROX_PERCENTILE(0.95) WITHIN GROUP (ORDER BY "@latency_ms") AS p95_ms,
       APPROX_PERCENTILE(0.99) WITHIN GROUP (ORDER BY "@latency_ms") AS p99_ms
FROM app_logs
GROUP BY service
ORDER BY p99_ms DESC
```

### ログをレイテンシ別に分類 {#bucket-logs-by-latency}

このクエリを使用して、ログをレイテンシ範囲ごとにグループ化し、各範囲内のログ数をカウントします。

```sql
SELECT CASE
         WHEN "@latency_ms" < 10 THEN 'a. under 10ms'
         WHEN "@latency_ms" < 100 THEN 'b. 10-100ms'
         WHEN "@latency_ms" < 1000 THEN 'c. 100ms-1s'
         ELSE 'd. over 1s'
       END AS latency_bucket,
       COUNT(*) AS events
FROM app_logs
GROUP BY CASE
         WHEN "@latency_ms" < 10 THEN 'a. under 10ms'
         WHEN "@latency_ms" < 100 THEN 'b. 10-100ms'
         WHEN "@latency_ms" < 1000 THEN 'c. 100ms-1s'
         ELSE 'd. over 1s'
       END
ORDER BY latency_bucket
```

### サービスごとのサーバーエラー率 {#server-error-rate-per-service}

このクエリを使用して、5xxレスポンスの割合が最も高いサービスを特定します。

```sql
SELECT service,
       COUNT(*) AS requests,
       SUM(CASE WHEN "@status_code" >= 500 THEN 1 ELSE 0 END) AS server_errors,
       ROUND(100.0 * SUM(CASE WHEN "@status_code" >= 500 THEN 1 ELSE 0 END) / COUNT(*), 2) AS error_pct
FROM access_logs
GROUP BY service
ORDER BY error_pct DESC
```

### 分あたりのログボリューム {#log-volume-per-minute}

このクエリを使用して、1分間隔でログをカウントし、ボリュームの急増または急減を特定します。

```sql
SELECT DATE_TRUNC('minute', timestamp) AS minute,
       COUNT(*) AS events
FROM app_logs
GROUP BY DATE_TRUNC('minute', timestamp)
ORDER BY minute
```

### ユーザーエージェントによるリクエストの分類 {#classify-requests-by-user-agent}

このクエリを使用して、ユーザーエージェントに基づき、ボットやモバイルデバイスなどのクライアントタイプ別にリクエストをグループ化します。

```sql
SELECT CASE
         WHEN REGEXP_LIKE("@user_agent", 'bot|crawl|spider', 'i') THEN 'bot'
         WHEN REGEXP_LIKE("@user_agent", 'Android', 'i') THEN 'android'
         WHEN REGEXP_LIKE("@user_agent", 'iPhone|iPad', 'i') THEN 'ios'
         ELSE 'other'
       END AS client_type,
       COUNT(*) AS requests
FROM access_logs
GROUP BY CASE
         WHEN REGEXP_LIKE("@user_agent", 'bot|crawl|spider', 'i') THEN 'bot'
         WHEN REGEXP_LIKE("@user_agent", 'Android', 'i') THEN 'android'
         WHEN REGEXP_LIKE("@user_agent", 'iPhone|iPad', 'i') THEN 'ios'
         ELSE 'other'
       END
ORDER BY requests DESC
```

### サービスごとの上位 3 つのホスト {#top-three-hosts-per-service}

このクエリを使用して、各サービス内のログボリュームでホストをランク付けし、上位 3 つを返します。

```sql
SELECT service, host, events
FROM (
  SELECT service,
         host,
         COUNT(*) AS events,
         ROW_NUMBER() OVER (PARTITION BY service ORDER BY COUNT(*) DESC) AS rn
  FROM app_logs
  GROUP BY service, host
) AS ranked
WHERE rn <= 3
ORDER BY service, events DESC
```

### 2 つの BYOC Logs クラスターからのログの結合 {#join-logs-from-two-byoc-logs-clusters}

このクエリを使用して、あるクラスターのアプリケーションレイテンシと、別のクラスターの HTTP サーバーエラー率を比較します。

```sql
SELECT a.service,
       ROUND(a.avg_latency_ms, 2) AS app_avg_latency_ms,
       x.server_error_pct
FROM (SELECT service, AVG("@latency_ms") AS avg_latency_ms
      FROM app_logs
      GROUP BY service) AS a
INNER JOIN
     (SELECT service,
             ROUND(100.0 * SUM(CASE WHEN "@status_code" >= 500 THEN 1 ELSE 0 END) / COUNT(*), 2) AS server_error_pct
      FROM access_logs
      GROUP BY service) AS x
  ON a.service = x.service
ORDER BY x.server_error_pct DESC
```

### 共通テーブル式を使用したクエリの結合 {#combine-queries-with-a-common-table-expression}

共通テーブル式 (CTE) を使用して中間結果を定義し、その名前でクエリします。このクエリは、ログが 100 件を超えるサービスのみを残します。

```sql
WITH per_service AS (
  SELECT service, COUNT(*) AS events, AVG("@latency_ms") AS avg_ms
  FROM app_logs
  GROUP BY service
)
SELECT service, events, ROUND(avg_ms, 2) AS avg_ms
FROM per_service
WHERE events > 100
ORDER BY events DESC
```

## 制限事項と推奨事項 {#limitations-and-recommendations}

- インライン計算フィールドはサポートされていません。値を導出するには、分析セルで `CASE` ステートメントや算術演算などの SQL 式を使用します。
- 正規表現関数および `UNNEST` は、`message` などの大きなフィールドではタイムアウトする可能性があります。URL やユーザーエージェントなど、より短い属性に適用します。
- IP アドレス属性でネットワークアドレス関数を使用するには、まずその属性を `inet` にキャストします。例: `CAST("@client_ip" AS inet) << CAST('10.0.0.0/8' AS inet)`。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/ddsql_reference/
[2]: /ja/notebooks/advanced_analysis/
[3]: https://app.datadoghq.com/notebook/list
[4]: https://app.datadoghq.com/logs