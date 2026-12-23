---
description: Datadog Data Security を使用して、Snowflake、PostgreSQL、Amazon S3 の保存データ内にある
  PII (個人識別情報)、財務データ、シークレットなどの機密データを検出します。
disable_toc: false
further_reading:
- link: /security/data_security/setup/
  tag: ドキュメント
  text: Data Security のセットアップ
- link: /security/data_security/findings/
  tag: ドキュメント
  text: Data Security の検出結果を調査する
- link: /security/sensitive_data_scanner/scanning_rules/library_rules/
  tag: ドキュメント
  text: Sensitive Data Scanner ライブラリルール
title: Data Security
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="プレビューへの参加">}}
Data Security はプレビュー版です。アクセスをリクエストするには、フォームにご記入ください。
{{< /callout >}}

## 概要 {#overview}

Data Security は、Datadog のデータセキュリティポスチャ管理 (DSPM) 製品です。保存されているデータストアをスキャンして、個人を特定できる情報 (PII)、財務データ、シークレットなどの機密データを検出し、どのデータベース、テーブル、カラム、バケットにそれらが含まれているかを表示します。これを使用して、GDPR (一般データ保護規則) や CCPA (カリフォルニア州消費者プライバシー法) などの規制の対象となる個人データを含め、データストア間でコピーされる機密データを追跡します。

Data Security は、既にご利用中の Datadog サービスを基盤としています。Snowflake で Data Observability を、PostgreSQL で Database Monitoring を、または AWS で Agentless Scanning を使用している場合、Data Security に必要な統合は既に設定されています。

## サポートされているデータストア {#supported-data-stores}

| | Snowflake | PostgreSQL | Amazon S3 |
|---|---|---|---|
| **必要な Datadog サービス** | Snowflake 統合を使用した [Data Observability][1] | PostgreSQL での [Database Monitoring][2] | AWS での [Agentless Scanning][3] |
| **スキャンの実行場所** | Datadog ホスト型スキャナー | お客様の環境内の Datadog Agent | お客様の AWS アカウント内のエージェントレススキャナー |
| **スキャン単位** | テーブル | テーブル | ファイル |
| **Setup guide** | [Snowflake][4] | [PostgreSQL][5] | [Amazon S3][6] |

## 仕組み {#how-it-works}

Data Security は、[Sensitive Data Scanner ライブラリルール][7] を使用して各リソースのサンプルをスキャンします。ライブラリルールは、PII、財務データ、ネットワーク情報、シークレットなどのカテゴリをカバーしています。

ルールが一致すると、Data Security は検出結果を作成します。検出結果は、ルールとリソース (Snowflake と PostgreSQL の場合はテーブル、Amazon S3 の場合はファイル) を関連付けます。各検出結果には、一致した場所 (列など)、一致数、スキャンされた行数が記録されます。Data Security は、一致した値を保存しません。

### データ処理 {#data-handling}

次の図は、各スキャンがどこで実行され、Datadog が何を受け取るかを示しています。

{{< img src="security/data_security/how_data_security_scans.png" alt="3 つのスキャン経路の図。Datadog ホスト型スキャナーがサンプリングされた Snowflake の行を読み取り、メモリ内でスキャンします。Datadog Agent が PostgreSQL の行をスキャンし、エージェントレススキャナーがお客様の環境内の Amazon S3 ファイルをスキャンします。Data Security には検出結果のみが送信されます。" style="width:100%;" >}}

| | Snowflake | PostgreSQL | Amazon S3 |
|---|---|---|---|
| **スキャンされたデータがお客様の環境外に出る** | はい。Datadog ホスト型スキャナーは、サンプリングされた行を読み取り、スキャン中のみメモリ内に保持します。Datadog は一致に関するメタデータのみを保存します。| いいえ。Agent がお客様の環境内でデータをスキャンし、一致に関するメタデータのみを Datadog に送信します。| いいえ。スキャナーがお客様の AWS アカウント内のファイルを読み取り、一致に関するメタデータのみを Datadog に送信します。|
| **サンプルサイズ** | テーブルごとの行のサンプル | テーブルごとの行のサンプル | バケットあたり最大 1,000 ファイル |
| **スキャン頻度** | すべてのテーブルを少なくとも 7 日に 1 回 | 継続的に、一度に数テーブルずつ | 各バケットを 7 日に最大 1 回 |

Data Security はサンプルをスキャンするため、検出結果がないリソースに機密データが含まれていないとは限りません。

## プレビューの制限事項{#preview-limitations}

プレビュー期間中、Data Security には以下の制限事項があります。

- スキャンには Sensitive Data Scanner ライブラリルールが使用されます。カスタムルールはサポートされておらず、スキャングループとルールは読み取り専用です。
- Data Security は機密データを検出しますが、修復は行いません。アクセス権限の変更、データのマスキング、値の秘匿化は行われません。
- Data Security はスキャン履歴を保持しません。後のスキャンでリソース内に機密データが見つからなくなった場合、その検出結果は消えます。
- Snowflake のスキャンはベーステーブルのみを対象とします。ビュー、外部テーブル、イベントテーブル、マテリアライズドビューはスキャンされません。
- Amazon S3 のスキャンは、CSV、JSON、Parquet、プレーンテキスト、Microsoft Office (DOCX、XLSX、PPTX など)、OpenDocument (ODT など)、ZIP ファイルをサポートしています。画像、バイナリファイル、その他の形式はスキップされます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/data_observability/
[2]: /ja/database_monitoring/setup_postgres/
[3]: /ja/security/cloud_security_management/setup/agentless_scanning/enable/
[4]: /ja/security/data_security/setup/snowflake/
[5]: /ja/security/data_security/setup/postgres/
[6]: /ja/security/data_security/setup/amazon_s3/
[7]: /ja/security/sensitive_data_scanner/scanning_rules/library_rules/