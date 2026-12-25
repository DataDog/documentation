---
description: ClickHouse Cloud を Datadog Data Observability に接続して、テーブルをカタログ化し、行数と鮮度を追跡し、データ品質モニターを実行します。
further_reading:
- link: /data_observability/
  tag: ドキュメント
  text: Data Observability の概要
- link: /monitors/types/data_observability/
  tag: ドキュメント
  text: Data Observability モニター
title: ClickHouse Cloud
---
{{< callout url="#" btn_hidden="true" header="プレビュー" >}}
ClickHouse Cloud 向けの Data Observability はプレビュー版です。組織で有効にするには、Datadog 担当者にお問い合わせください。
{{< /callout >}}

## 概要 {#overview}

Data Observability 向けの ClickHouse Cloud インテグレーションは、[ClickHouse Cloud][1] サービスを Datadog Data Observability に接続します。サービスエンドポイントと、読み取り専用ユーザーの認証情報を提供します。Datadog は、お使いのサービスのシステムテーブルからメタデータを読み取ります。このメタデータを使用して、データベース、テーブル、カラムのカタログを構築し、各テーブルの行数、サイズ、鮮度を追跡します。その後、ClickHouse テーブルでデータ品質モニターを作成できます。

このページは ClickHouse Cloud サービスのみを対象としています。

**注**: このインテグレーションは、ClickHouse が構築した、ClickHouse Cloud サービスのメトリクスを Datadog に送信する [ClickHouse Cloud][2] インテグレーションとは異なります。Data Observability 向けの ClickHouse Cloud インテグレーションは、カタログ、データ品質メトリクス、データ品質モニターを対象としています。両方のインテグレーションを同時に使用できます。

## 前提条件 {#prerequisites}

開始する前に、以下が準備されていることを確認してください。

- HTTPS エンドポイントを備えた ClickHouse Cloud サービス。例: `https://<service>.<region>.<cloud_provider>.clickhouse.cloud:8443`
- ロールとユーザーを作成するための、ClickHouse Cloud サービスへの管理者アクセス権。
- Datadog 担当者によって組織で有効化されたプレビューアクセス。

## Datadog の IP アドレスの許可 {#allow-datadog-ip-addresses}

ClickHouse Cloud のサービスの [IP Access List](IP アクセスリスト) に Datadog の IP アドレスを追加します。[IP Ranges][3] ページの `webhooks` セクションにあるアドレスを使用します。これらのアドレスがないと、Datadog はサービスに接続できません。

<div class="alert alert-warning">IP 範囲は Datadog のサイトごとに異なります。その {{< region-param key="ip_ranges_url" link="true" text="IP Ranges" >}} ページで、右上のサイトセレクターを使用し、正しいサイト固有のエンドポイント URL から IP アドレスを取得していることを確認します。</div>

## ClickHouse Cloud での Datadog ユーザーの作成 {#create-a-datadog-user-in-clickhouse-cloud}

管理者として、次の SQL を実行します。これにより、スキーマと鮮度メタデータを保持するシステムテーブルへの読み取りアクセス権を持つロールが作成され、監視対象のデータへのアクセス権がそのロールに付与され、そのロールを持つユーザーが作成されます。

```sql
CREATE ROLE OR REPLACE DD_MONITOR;

GRANT SELECT ON system.databases TO DD_MONITOR;
GRANT SELECT ON system.tables TO DD_MONITOR;
GRANT SELECT ON system.columns TO DD_MONITOR;
GRANT SELECT ON system.parts TO DD_MONITOR;
GRANT SELECT ON information_schema.key_column_usage TO DD_MONITOR;


-- Option A: grant access to every table in a database
GRANT SELECT ON <database_name>.* TO DD_MONITOR;

-- Option B: limit access to a single table
GRANT SELECT ON <database_name>.<table_name> TO DD_MONITOR;

CREATE USER OR REPLACE datadog
IDENTIFIED BY '<password>';

GRANT DD_MONITOR TO datadog;

SET DEFAULT ROLE DD_MONITOR TO datadog;
```

監視するデータに合わせて権限付与を選択します。

- `GRANT SELECT ON <database_name>.*` は、データベース内のすべてのテーブルへのアクセスを許可します。
- `GRANT SELECT ON <database_name>.<table_name>`は、アクセス対象を単一のテーブルに限定します。

`<database_name>`、`<table_name>`、および `<password>` を独自の値に置き換えます。強力なパスワードを選択し、安全に保管してください。次のステップで Datadog に入力します。

Datadog は、ClickHouse のシステムテーブルからメタデータのみを読み取ります。Datadog は、お客様が作成したデータ品質モニターを実行する場合にのみ、テーブル内のデータをクエリします。

## サービスの Datadog への接続 {#connect-your-service-to-datadog}

1. Datadog で、[ClickHouse Cloud for Data Observability integration tile][4] を開きます。
2. 以下を入力します。

    | パラメータ | 説明 |
    |---|---|
    | [Account name](アカウント名) | 後でこの ClickHouse Cloud サービスを識別しやすくするための名前です。|
    | [ClickHouse Cloud HTTPS URL](ClickHouse Cloud の HTTPS URL) | ClickHouse Cloud サービスの HTTPS URL です(例: `https://<service>.<region>.<cloud_provider>.clickhouse.cloud:8443`)。|
    | [Username](ユーザー名) | Datadog が認証に使用する ClickHouse ユーザーです(例: `datadog`)。|
    | [Password](パスワード) | その ClickHouse ユーザーのパスワードです。|
    | [Tags](タグ) | (オプション) カスタムタグをこのサービスから収集したデータセットに適用します。|

3. [{{< ui >}}Save{{< /ui >}}] をクリックします。
4. [{{< ui >}}Test connection{{< /ui >}}] をクリックします。テストが失敗した場合は、[トラブルシューティング](#troubleshooting)セクションを参照します。
5. タイル上でアカウントが接続済みとして表示されていることを確認します。

## Datadog が収集するもの {#what-datadog-collects}

### カタログ {#catalog}

Datadog は、カラムの型を含め、データベース、テーブル、カラムをカタログ化します。ClickHouse にはスキーマレベルがないため、テーブルはデータベースの直下に表示されます。

### テーブルメトリクス {#table-metrics}

Datadog は、ClickHouse のシステムテーブルから各テーブルの以下のメトリクスを 1 時間ごとに読み取ります。

- **行数**: テーブル内の行数です。
- **サイズ**: バイト単位のテーブルサイズです。
- **鮮度**: テーブルのデータパーツが最後に変更された時刻です。バックグラウンドのマージやミューテーションもこの値を更新するため、新しい行が挿入されていない場合でも値が変化することがあります。

一部のテーブルでは、報告されるメトリクスが少なくなります。

- **ビュー**は、鮮度を取得できる場合、鮮度のみを報告します。
- **行数が保存されないエンジン**(`Distributed`、`Log` エンジンファミリー、`TO` で定義されたマテリアライズドビューなど)では、メタデータから行数を取得できません。これらのテーブルの行数を追跡するには、クエリで行数をカウントするモニターを作成します。
- **外部エンジンおよびストリーミングエンジン**(`Kafka`、`S3Queue`、`S3`、`URL`、`MySQL`、`PostgreSQL`、`Remote` など)はカタログに表示されますが、これらに対して実行できるのはカスタム SQL モニターのみです。

サービスがアイドル状態の場合、メタデータの読み取りによってサービスが起動し、少し時間がかかることがあるほか、ClickHouse Cloud サービスのコンピューティングリソースが消費されます。

## データ品質モニターの作成 {#create-data-quality-monitors}

ClickHouse テーブルは、カスタム SQL モニターを含む [Data Observability monitors][5] をサポートしています。

- **カスタム SQL**: ClickHouse SQL ダイアレクトでクエリを記述します。クエリは、その数値結果に `dd_value` というエイリアスを付ける必要があります。クエリが返すその他の列はグループになります。
- **スケジュール**: モニターは 1 時間ごとに実行されます。
- **コスト**: モニタークエリは ClickHouse Cloud サービス上で実行され、そのコンピューティングリソースを使用します。アイドル状態のサービスに対するクエリは、そのサービスを起動させます。
- **コスト管理**: どのモニターを作成するかを選択することで、コストを管理できます。モニターを削除すると、そのクエリは停止します。

## トラブルシューティング{#troubleshooting}

[{{< ui >}}Test connection{{< /ui >}}] が失敗した場合は、エラーを基に修正方法を確認します。

| エラー| 原因と修正方法|
|---|---|
| 無効なホスト | URL がサービスの HTTPS エンドポイントではありません。`https://<service>.<region>.<cloud_provider>.clickhouse.cloud:8443` を使用します。|
| 無効な認証情報| ユーザー名またはパスワードが間違っています。認証情報を確認して、もう一度試します。|
| 無効な権限または不十分な特権 | ユーザーには `DD_MONITOR` の権限がありません。[ClickHouse Cloud での Datadog ユーザーの作成](#create-a-datadog-user-in-clickhouse-cloud)に記載された SQL を再度実行します。|
| 空の結果 | ユーザーに表示されるテーブルはありません。監視するデータベースまたはテーブルに `SELECT` を付与します。|
| 接続失敗 | Datadog がサービスに接続できません。[Datadog の IP アドレスを許可する](#allow-datadog-ip-addresses)で説明されているように、`webhooks` の IP 範囲をサービスの IP アクセスリストに追加し、URL を確認します。|
| 接続タイムアウト | サービスはアイドル状態から復帰中です。1 分後に再試行します。|
| サーバーエラー | ClickHouse がエラーを返しました。再試行し、問題が解決しない場合は [Datadog サポート][6] にお問い合わせください。|

接続が成功すると、初回の毎時メタデータ読み取り後に、ClickHouse のテーブルが [Data Observability Catalog][7] に表示されます。

組織でインテグレーションタイルが利用できない場合は、Datadog の担当者が組織の Preview アクセスを有効にしていることを確認します。

## 関連情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://clickhouse.com/cloud
[2]: /ja/integrations/clickhouse-cloud/
[3]: /ja/api/latest/ip-ranges/
[4]: https://app.datadoghq.com/integrations/clickhouse-cloud-data-observability
[5]: /ja/monitors/types/data_observability/
[6]: /ja/help/
[7]: https://app.datadoghq.com/data-obs/catalog?platform=clickhouse