---
aliases:
- /ja/cloudprem/operate/search_logs/
description: Datadog で BYOC Logs データを検索および分析する方法を学びます。
further_reading:
- link: /byoc-logs/ingest/
  tag: ドキュメント
  text: BYOC Logs にログを取り込みます。
- link: /byoc-logs/operate/troubleshooting/
  tag: ドキュメント
  text: BYOC Logs のトラブルシューティング
- link: /byoc-logs/guides/query_logs_with_ddsql/
  tag: ドキュメント
  text: Notebooks で DDSQL を使用して BYOC Logs をクエリする
- link: /logs/explorer/search_syntax/
  tag: ドキュメント
  text: ログ検索構文
- link: https://www.datadoghq.com/blog/byoc-cross-cluster-queries/
  tag: ブログ
  text: チームや AI エージェント向けのクラスター間クエリを使用して、Datadog BYOC 全体でデータを統合する
title: BYOC Logs を検索する
---
## Log Explorer で BYOC Logs を探索する {#explore-byoc-logs-in-log-explorer}

BYOC (Bring Your Own Cloud) Logs のインデックス名は、次の形式に従います。

```text
byoc--<cluster_id>--<index_name>
```

BYOC Logs インデックスを検索するには:

1. [Datadog Log Explorer][1] に移動します。
2. 左側のファセットパネルの {{< ui >}}BYOC INDEXES{{< /ui >}} で、検索するインデックスを 1 つ以上選択します。

特定のインデックスを選択して検索を絞り込むか、クラスター内のすべてのインデックスを選択してそれらを横断的に検索できます。

検索バーから修飾名を使用して、特定のインデックスを検索することもできます。たとえば、`cluster-1` 内の `application` インデックスを検索するには:

```text
index:byoc--cluster-1--application
```

## BYOC Logs クラスター全体を検索する {#search-across-byoc-logs-clusters}

Log Explorer、ダッシュボード、ログモニター、または公開 Logs API を使用して、1 つのクエリで複数の BYOC Logs クラスターを検索します。選択したクラスターからの結果が結合されます。

### Log Explorer を使用する {#use-log-explorer}

[Log Explorer][1] の検索バーで、各クラスター ID の前に `byoc--` を付けます。`index:` の後に、`OR` で区切ったクラスター ID を括弧で囲んでグループ化します。例:

```text
index:(byoc--cluster-1 OR byoc--cluster-2)
```

`cluster-1` と `cluster-2` を、お使いの BYOC Logs クラスター ID に置き換えます。

選択したクラスターからの一致するログが 1 つのリストに表示されます。検索フィルターと時間範囲への変更は、選択したすべてのクラスターに適用されます。

### ダッシュボードとログモニターを使用する {#use-dashboards-and-log-monitors}

[ダッシュボードウィジェット][3] または [ログモニター][4] のログ検索クエリに、`index:(byoc--cluster-1 OR byoc--cluster-2)` のようなクロスクラスタークエリを入力します。

- ダッシュボードでは、リージョンをまたいだサービスのエラー追跡など、複数の BYOC Logs クラスターにわたるログを可視化できます。
- ログモニターでは、複数の BYOC Logs クラスターにまたがる条件に基づいてアラートを送信できます。

### Logs API を使用する {#use-the-logs-api}

[ログ検索エンドポイント][2] (`POST /api/v2/logs/events/search`) にリクエストを送信します。`filter.query` を、複数の BYOC Logs クラスターを指定するクエリに設定します。たとえば、次のようにします。

```json
{
  "filter": {
    "from": "now-15m",
    "to": "now",
    "query": "index:(byoc--cluster-1 OR byoc--cluster-2)"
  }
}
```

## DDSQL で BYOC Logs をクエリする {#query-byoc-logs-with-ddsql}

[Datadog Notebooks][5] では、[DDSQL][6] ([Preview](プレビュー)) を使用して BYOC Logs インデックスをクエリできます。`app_logs` という名前のログデータソースセルを追加し、`index:byoc--cluster-1--application` のようなクエリを入力してから、SQL 分析セルから名前でそのセルをクエリします。たとえば、次のようにします。

```sql
SELECT service, COUNT(*) AS events
FROM app_logs
GROUP BY service
ORDER BY events DESC
```

セットアップの手順とその他のクエリ例については、[Query BYOC Logs with DDSQL in Notebooks][7] を参照します。

## 検索の制限事項 {#search-limitations}

BYOC Logs のインデックスを、他の Datadog ログインデックスと同時にクエリすることはできません。さらに、Flex Logs は BYOC Logs ではサポートされていません。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/logs
[2]: /ja/api/latest/logs/#search-logs
[3]: /ja/dashboards/widgets/
[4]: /ja/monitors/types/log/
[5]: /ja/notebooks/advanced_analysis/
[6]: /ja/ddsql_reference/
[7]: /ja/byoc-logs/guides/query_logs_with_ddsql/