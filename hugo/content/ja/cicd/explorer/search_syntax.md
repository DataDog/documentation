---
aliases:
- /ja/continuous_integration/explorer/search_syntax/
description: CI Visibility Explorerで、すべてのパイプライン実行を検索する方法を学びます。
further_reading:
- link: /getting_started/search/
  tag: ドキュメント
  text: Datadogで検索を始める
- link: /continuous_integration/search
  tag: ドキュメント
  text: パイプラインのフィルタリングとグループ化
- link: /continuous_integration/explorer/facets
  tag: ドキュメント
  text: ファセットについて学ぶ
title: CI Visibility Explorerの検索構文
---
## 概要 {#overview}

クエリフィルタは、用語と演算子で構成されます。

用語には2つのタイプがあります。

* **単一の用語**とは、`pipeline`や`hello`のような単一の単語のことです。

* **シーケンス**とは、`"hello dolly"`のように二重引用符で囲まれた単語のグループのことです。

複数の用語を組み合わせて複雑なクエリを作成するには、次の大文字と小文字を区別するブール演算子のいずれかを使用できます。

| **演算子** | **説明**                                                                                        | **例**                  |
|--------------|--------------------------------------------------------------------------------------------------------|------------------------------|
| `AND`        | **積集合**: 両方の用語が選択されたイベントに含まれます(何も追加しない場合は、デフォルトで AND が使用されます)。| authentication AND failure |
| `OR`         | **和集合**: いずれかの用語が選択されたイベントに含まれます。| authentication OR password |
| `-`          | **除外**: 後続の用語がイベントに含まれません(個々の生テキスト検索に適用されます)。| authentication AND -password |

## 属性とタグの検索 {#search-on-attributes-and-tags}

属性やタグを検索するためにファセットを定義する必要はありません。特定の属性を検索するには、`@`を追加して、属性を検索していることを指定します。属性検索では、大文字と小文字が区別されます。フリーテキスト検索を使用して、大文字と小文字を区別しない結果を取得します。

例えば、`git.repository.id`属性に関心があり、値`Datadog/documentation`でフィルタリングする場合は、`@git.repository.id:"github.com/Datadog/documentation"`を使用します。

特殊文字を含む属性値を検索するには、エスケープまたは二重引用符が必要です。例えば、値`hello:world`を持つ属性`my_attribute`の場合は、`@my_attribute:hello\:world`または`@my_attribute:"hello:world"`を使用して検索します。

単一の特殊文字またはスペースに一致させるには、`?`ワイルドカードを使用します。例えば、値`hello world`を持つ属性`my_attribute`の場合は、`@my_attribute:hello?world`を使用して検索します。

タグの詳細については、[タグの使用][2]を参照してください。

## ワイルドカード{#wildcards}

### 複数文字ワイルドカード{#multi-character-wildcard}

複数文字のワイルドカード検索を実行するには、次のように `*` 記号を使用します。

* `service:web*` は、`web` で始まるサービスを持つすべてのログメッセージに一致します。
* `web*``web` で始まるすべてのログメッセージに一致します。
* `*web``web` で終わるすべてのログメッセージに一致します。

**注**: ワイルドカードは、二重引用符の外側でのみワイルドカードとして機能します。例えば、`@ci.pipeline.name:"*test*"` は名前が文字列 `*test*` を含むパイプラインに一致しますが、`@ci.pipeline.name:*test*` は名前が文字列 `test` を含むパイプラインに一致します。

ワイルドカード検索は、この構文を使用してタグおよび属性（ファセットの有無にかかわらず）内で機能します。

### 検索用ワイルドカード{#search-wildcard}

特殊文字を含む、またはエスケープや二重引用符が必要な属性値やタグ値を検索する場合は、`?` ワイルドカードを使用して単一の特殊文字またはスペースに一致させます。例えば、値 `hello world` を持つ属性 `my_attribute` を検索するには、`@my_attribute:hello?world` を使用します。

## 数値{#numerical-values}

数値属性で検索するには、まず[ファセットとして追加][1]します。その後、数値演算子（`<`、`>`、`<=`、または`>=`）を使用して、数値ファセットの検索を実行できます。

例えば、期間が1週間を超えるすべてのパイプライン実行を取得するには、`@duration:>=7days`を使用します。

## タグ{#tags}

パイプライン実行は、それらを生成する[ホスト][3]および[インテグレーション][4]からタグを継承します。これらは検索にもファセットとしても使用できます。

* `pipeline`は文字列「pipeline」を検索しています。
* `env:(prod OR pipeline)`タグ`env:prod`またはタグ`env:pipeline`を持つすべてのパイプライン実行に一致します。
* `(env:prod AND -version:beta)`タグ`env:prod`を含み、タグ`version:beta`を含まないすべてのパイプライン実行に一致します。

タグが[タグのベストプラクティス][5]に従っておらず、`key:value`構文を使用していない場合は、次の検索クエリを使用します: `tags:<MY_TAG>`。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/continuous_integration/explorer/facets
[2]: /ja/getting_started/tagging/using_tags
[3]: /ja/infrastructure
[4]: /ja/integrations
[5]: /ja/getting_started/tagging/#define-tags