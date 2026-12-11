---
description: Datadog にインジェストすることなく、Log Explorer から独自のデータプラットフォームに保存されているログを検索します。
further_reading:
- link: /logs/log_configuration/external_sources/
  tag: ドキュメント
  text: 外部ソースを接続する
- link: /logs/explorer/archive_search/
  tag: ドキュメント
  text: Archive Search を使用してアーカイブ内のログを検索する
title: Federated Logs
---
{{< callout url="https://www.datadoghq.com/product-preview/federated-search/" btn_hidden="false" header="プレビューに参加" >}}
Federated Logs はプレビュー版です。このフォームを使用して、今すぐリクエストを送信します。
{{< /callout >}}

## 概要 {#overview}

Federated Logs を使用すると、Databricks などの独自のデータプラットフォームに保存されているログを、Datadog にインジェストすることなく [Log Explorer][1] から検索できます。Datadog は、Log Explorer のクエリをソースのクエリ言語に変換し、テーブルに対して実行します。データはデータプラットフォーム内に保持されます。

Federated Logs を使用して、コンプライアンスや分析のために保持しているログなど、データプラットフォームに保存されているログを調査します。

外部ソースを使用すると、次のことが可能です。

- [Log Explorer の検索構文][2]を使用してログを検索およびフィルタリングします。
- リストビューおよびステータス別にグループ化されたタイムラインヒストグラムで結果を表示します。
- サイドパネルでログを開き、そのリンクを共有します。
- 列を追加または削除し、結果を CSV(カンマ区切り値) にエクスポートします。

## 前提条件 {#prerequisites}

- Federated Logs プレビューへのアクセス。アクセスをリクエストするには、[プレビューフォーム][3] に記入します。
- 少なくとも 1 つの外部ソース。[外部ソース][4] を参照します。
- Log Explorer で外部ソースを検索できる Logs Federated Query Read (`logs_federated_query_read`) 権限。詳細については、[ロールベースのアクセス制御][5] を参照します。

## Federated Logs の検索 {#search-federated-logs}

1. [Log Explorer][1] に移動します。
2. 検索バーの横にある、デフォルトで {{< ui >}}Indexes{{< /ui >}} に設定されているデータソースのドロップダウンをクリックします。
3. {{< ui >}}External Sources{{< /ui >}} でソースタイプを選択し、外部ソースを選択します。
4. 期間を選択し、`service:web status:error` などのクエリを入力します。

## 検索構文 {#search-syntax}

Federated Logs は [Log Explorer の検索構文][2] を使用します。クエリ内の各検索語は、テーブルの列を検索します。

`service:web`
: [スキーママッピング][6] で Datadog フィールドにマッピングされた列を検索します。`host`、`service`、`source`、`status`、`message`、および `_id` に適用されます。

`@http_status_code:500`
: その名前を持つトップレベルの列を検索します。列をマッピングする必要はありません。

`env:prod`
: スキーママッピングで [Tags](タグ) フィールドとして選択したタグ列内の `env:prod` の値を検索します。[Tags] フィールドをマッピングしなかった場合、Datadog は `tags` という名前の列を検索します。テーブルに `tags` 列がない場合、クエリはエラーを返します。

テーブルの列を検索するには、その名前の前に `@` を付けます。`@` を伴わない `key:value` 検索語は、タグ列を検索します。

## 制限事項 {#limitations}

- 全文検索、CIDR(クラスレスドメイン間ルーティング) クエリ、およびネストされた JSON(JavaScript Object Notation) または STRUCT フィールドに対するフィルタはサポートされていません。
- タグに対するワイルドカードおよび範囲指定はサポートされていません。
- Datadog フィールドにマッピングされていない列は、サイドパネルに属性として表示されません。
- グループ化や時系列などの分析ビューは利用できません。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/logs
[2]: /ja/logs/explorer/search_syntax/
[3]: https://www.datadoghq.com/product-preview/federated-search/
[4]: /ja/logs/log_configuration/external_sources/
[5]: /ja/account_management/rbac/
[6]: /ja/logs/log_configuration/external_sources/#schema-mapping