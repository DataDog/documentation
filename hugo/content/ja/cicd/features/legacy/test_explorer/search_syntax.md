---
aliases:
- /ja/tests/explorer/search_syntax/
description: Test Optimization Explorer で、すべてのテスト実行を検索する方法を学びます。
further_reading:
- link: /getting_started/search/
  tag: ドキュメント
  text: Datadogで検索を始める
- link: /tests/explorer/facets
  tag: ドキュメント
  text: ファセットについて学ぶ
title: Test Optimization Explorer の検索構文
---
## 概要 {#overview}

クエリフィルタは、用語と演算子で構成されます。

用語には 2 つのタイプがあります。

* **単一用語**とは、`test`や`hello`のような単一の単語です。

* **シーケンス**とは、`"hello dolly"`のように二重引用符で囲まれた単語のグループです。

複数の用語を組み合わせて複雑なクエリを作成するには、次の大文字と小文字を区別するブール演算子のいずれかを使用できます。

| **演算子** | **説明**                                                                                        | **例**                  |
|--------------|--------------------------------------------------------------------------------------------------------|------------------------------|
| `AND`        | **積集合**: 両方の用語が選択したイベントに含まれます (何も追加されない場合、デフォルトで AND が使用されます) | authentication AND failure   |
| `OR`         | **和集合**: いずれかの用語が選択したイベントに含まれます                                             | authentication OR password   |
| `-`          | **除外**: 次の用語がイベントに含まれません（個々の生のテキスト検索に適用されます）                                                  | authentication AND -password |

## 属性とタグによる検索 {#search-on-attributes-and-tags}

属性やタグで検索するために、ファセットを定義する必要はありません。特定の属性を検索するには、`@`を追加して、属性を検索していることを指定します。属性検索では、大文字と小文字が区別されます。大文字と小文字を区別しない結果を得るには、フリーテキスト検索を使用します。

例えば、`git.repository.name`属性に関心があり、値`Datadog/documentation`でフィルタリングしたい場合は、`@git.repository.id:"github.com/Datadog/documentation"`を使用します。

特殊文字を含む属性値を検索するには、エスケープまたは二重引用符が必要です。例えば、値`hello:world`を持つ属性`my_attribute`の場合、`@my_attribute:hello\:world`または`@my_attribute:"hello:world"`を使用して検索します。

単一の特殊文字またはスペースに一致させるには、`?`ワイルドカードを使用します。例えば、値`hello world`を持つ属性`my_attribute`の場合、`@my_attribute:hello?world`を使用して検索します。

タグの詳細については、[タグの使用][2]を参照してください。

## ワイルドカード{#wildcards}

### 複数文字ワイルドカード{#multi-character-wildcard}

複数文字のワイルドカード検索を実行するには、次のように`*`記号を使用します。

* `service:web*`は、`web`で始まるサービスを持つすべてのログメッセージに一致します。
* `web*``web`で始まるすべてのログメッセージに一致します。
* `*web``web`で終わるすべてのログメッセージに一致します。

この構文では、ファセットとして設定されているかどうかにかかわらず、タグと属性に対してワイルドカード検索を使用できます。このクエリは、文字列`mongo`で終わるすべてのサービスを返します。
<p> </p>
<p></p>

```
test.service:*mongo
```

### 検索ワイルドカード{#search-wildcard}

特殊文字を含む、またはエスケープや二重引用符が必要な属性値やタグ値を検索する場合は、`?`ワイルドカードを使用して、単一の特殊文字またはスペースに一致させます。例えば、値`hello world`を持つ属性`my_attribute`を検索するには、`@my_attribute:hello?world`を使用します。
<p> </p>

## 数値{#numerical-values}

数値属性を検索するには、まず[ファセットとして追加][1]します。その後、数値演算子 (`<`、`>`、`<=`、または `>=`) を使用して、数値ファセットの検索を実行できます。

例えば、期間が 1 週間を超えるすべてのテスト実行を取得するには、`@duration:>=7days`を使用します。

## タグ{#tags}

テスト実行は、それらを生成する[ホスト][3]および[インテグレーション][4]からタグを継承します。これらは検索にもファセットとしても使用できます。

* `test`は文字列「test」を検索しています。
* `env:(prod OR test)`タグ`env:prod`またはタグ`env:test`を持つすべてのテスト実行に一致します。
* `(env:prod AND -version:beta)`タグ`env:prod`を含み、タグ`version:beta`を含まないすべてのテスト実行に一致します。

タグが[タグのベストプラクティス][5]に従っておらず、`key:value`構文を使用していない場合は、次の検索クエリを使用します: `tags:<MY_TAG>`。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tests/explorer/facets
[2]: /ja/getting_started/tagging/using_tags
[3]: /ja/infrastructure
[4]: /ja/integrations
[5]: /ja/getting_started/tagging/#define-tags