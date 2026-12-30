---
description: すべてのデプロイ実行を検索してください。
further_reading:
- link: /getting_started/search/
  tag: ドキュメント
  text: Datadog での検索の開始
- link: /continuous_delivery/explorer/facets
  tag: ドキュメント
  text: ファセットについて
title: CD Visibility エクスプローラーの検索構文
---
{{< callout btn_hidden="true" header="false" >}}
CD Visibility はプレビュー版です。アクセスは、すでに登録されている組織に限定されています。
{{< /callout >}}

## 概要 {#overview}

クエリフィルターは条件と演算子で構成されます。

用語には 2 種類あります。

* **単一用語**は、`test` や `hello` のような単語です。

* **シーケンス**は、二重引用符で囲まれた単語のグループです。たとえば、`"hello dolly"` のようなものです。

複合クエリで複数の条件を組み合わせるには、以下の大文字と小文字を区別するブール演算子を使用します。

| **演算子** | **説明**                                                                                        | **例**                  |
|--------------|--------------------------------------------------------------------------------------------------------|------------------------------|
| `AND`        | **積**: 両方の条件を含むイベントが選択されます (何も追加しなければ、AND がデフォルト) | 認証 AND 失敗|
| `OR`         | **OR 条件**:  いずれかの用語が選択されたイベントに含まれます | 認証 OR パスワード|
| `-`          | **除外**：次の用語はイベントに含まれません（個々の生テキスト検索に適用されます）       | authentication AND -password |

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}