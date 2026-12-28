---
aliases:
- /ja/real_user_monitoring/explorer/search_syntax/
description: RUM Explorer の検索構文（用語、演算子、ブール論理など）を学び、イベントフィルタリングのための複雑なクエリを作成します。
further_reading:
- link: /getting_started/search/
  tag: ドキュメント
  text: Datadog での検索の開始方法
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: ドキュメント
  text: イベントの検索
title: 検索構文
---
## 概要 {#overview}

クエリは用語と演算子で構成されます。

用語には 2 つのタイプがあります。

*  **単一用語**とは、`test`や`hello`のような単一の単語です。

*  **シーケンス**とは、`"hello dolly"`のように二重引用符で囲まれた単語のグループです。

複数の用語を組み合わせて複雑なクエリを作成するには、以下のいずれかのブール演算子を使用できます。

| **演算子** | **説明**                                                                                       |
|--------------|-------------------------------------------------------------------------------------------------------|
| `AND`        | **積集合**: 両方の用語が選択したビューに含まれます(何も追加されない場合、デフォルトで AND が使用されます)。|
| `OR`         | **和集合**: いずれかの用語が選択したビューに含まれます。                                            |
| `-`          | **除外**: 次の用語がビューに含まれません。                                                 |

## オートコンプリート {#autocomplete}

検索バーのオートコンプリート機能を使用して、既存の値でクエリを補完します。

{{< img src="real_user_monitoring/explorer/search/search_bar_autocomplete2.png" alt="検索バーのオートコンプリート" style="width:90%;" >}}

## 特殊文字のエスケープ {#escape-special-characters}

特殊文字を含むファセット値で検索する場合は、エスケープ処理または二重引用符が必要です。以下の文字は特殊文字とみなされ: `?`、`>`、`<`、`:`、`=`、`"`、`~`、`/`、および `\` は `\` 文字でエスケープする必要があります。

同じロジックがビューファセット名内のスペースにも適用されます。ビューファセットにはスペースを含めるべきではありませんが、含まれている場合はスペースをエスケープする必要があります。

例えば、ファセット名が`user.first name`の場合、スペースをエスケープしてファセット検索を実行します: `@user.first\ name:myvalue`。

## ワイルドカード{#wildcards}

複数文字のワイルドカード検索を実行するには、`*`記号を使用します。例えば、`@http.url:https:\/\/*`は `https://` で始まる URL を持つすべてのビューに一致します。

## 数値{#numerical-values}

数値属性の検索を実行するには、`<`、`>`、`<=`、または`>=`を使用します。例として、エラーが 5 件を超えるすべてのセッションを取得します: `@session.error.count:>5`。

特定の範囲内の数値属性を検索できます。例として、エラー数が 3 から 10 の間のすべてのセッションを取得します: `@session.error.count:[3 TO 10]`。

## 検索例{#search-examples}

`@view.url_path:"/department/sofas"`
: 属性 `@view.path` に `/department/sofas` を含むすべてのビューを検索します。

`@view.url_path:\/department\/sofas\/*`
: 属性 `view.path` に `/department/sofas/` で始まる値を含むすべてのビューを検索します。

`@view.loading_time:[1s TO 3s] @view.url_path:\/department\/sofas\/*`
: `loading_time` が 1 秒から 3 秒の間で、属性 `@view.url_path` に `/department/sofas/` で始まる値を持つすべてのビューを検索します。

## 保存された検索{#saved-searches}

[Saved Views][1] には、検索クエリ、列、並べ替え順序、時間範囲、およびファセットが含まれます。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/saved_views