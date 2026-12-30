---
description: どのデータベース、テーブル、カラム、バケットに機密データが含まれているかを確認し、一致したルールをレビューします。
disable_toc: false
further_reading:
- link: /security/data_security/
  tag: ドキュメント
  text: Data Security の概要
- link: /security/sensitive_data_scanner/scanning_rules/library_rules/
  tag: ドキュメント
  text: Sensitive Data Scanner ライブラリのルール
title: Data Security の検出結果を調査する
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="プレビューへの参加">}}
Data Security はプレビュー版です。アクセスをリクエストするには、フォームに記入します。
{{< /callout >}}

## 概要 {#overview}

[Data Security explorer][1] を使用して、Snowflake、PostgreSQL、Amazon S3 のデータストア全体で機密データがどこにあるかを確認します。アカウントレベルから開始し、データベース、スキーマ、テーブル、カラム (またはバケットとファイル) に移動して、どのルールが一致したかを確認します。

## 機密データを含むアカウントを検索する {#find-accounts-with-sensitive-data}

デフォルトでは、エクスプローラーは最終スキャン日に基づいてアカウントを並べ替え、Data Security が機密データを見つけたアカウントのみを表示します。{{< ui >}}Sensitive Data Only{{< /ui >}} トグルをオフにして、機密データがないアカウントを含む、スキャン済みのすべてのアカウントを表示します。

### 検出結果をフィルタリングする {#filter-findings}

検索バーまたはファセットを使用して、検出結果をフィルタリングします。検索バーは、ファセット名と値を自動補完します。利用可能なファセットは次のとおりです。

- 機密データのカテゴリと一致したルール
- リソースタイプ: Snowflake、PostgreSQL、または Amazon S3
- アカウント名

リストから直接フィルタリングするには、行のタグまたはカテゴリをクリックし、その値を含めるか除外するかを選択します。

## アカウントを探索する {#explore-an-account}

アカウントをクリックして、そのリソースを調査します。左側のツリーには、アカウントのデータベース、スキーマ、テーブル (またはバケットとフォルダ) が表示され、機密データを含むリソースが強調表示されます。フォルダをクリックしてリストをフィルタリングするか、テーブルまたはファイルをクリックしてサイドパネルを開きます。

## リソースを確認する {#review-a-resource}

テーブルまたはファイルのサイドパネルには、以下が表示されます。

- 一致したルールとその説明
- 影響を受けるカラム (テーブルの場合)
- 一致したルールに基づく重大度
- 影響を受けるコンプライアンスフレームワーク
- 一致数
- 総行数に対するスキャン済みの行数 (例: {{< ui >}}Scanned rows: 100 out of 50,000{{< /ui >}})
- 検出結果の初回検出日時

検出結果をカラムまたはルールでグループ化し、{{< ui >}}All scanned columns{{< /ui >}} をオンにして、一致したルールがないカラムも含めます。Snowflake のテーブルの場合は、{{< ui >}}View in Data Observability{{< /ui >}} をクリックして Data Observability カタログでテーブルを開きます。

<div class="alert alert-info">Data Security は一致が発生した場所を記録し、一致した値は記録しません。</div>

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/sensitive-data-scanner/data-security