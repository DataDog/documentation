---
description: Snowflake、PostgreSQL、および Amazon S3 データストアで Data Security スキャンを有効にします。
disable_toc: false
further_reading:
- link: /security/data_security/
  tag: ドキュメント
  text: Data Security の概要
- link: /security/data_security/findings/
  tag: ドキュメント
  text: Data Security の検出結果を調査する
title: Data Security をセットアップする
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="プレビューに参加">}}
Data Security はプレビュー版です。アクセスをリクエストするには、フォームに記入します。
{{< /callout >}}

## 概要 {#overview}

Data Security は、別の Datadog サービスがすでに監視しているデータストアをスキャンします。データストアでスキャンを有効にする前に、そのデータストアが依存するサービスをセットアップします。

| データストア | 必要な Datadog サービス | セットアップガイド |
|---|---|---|
| Snowflake | Snowflake インテグレーションを使用した Data Observability | [Snowflake の Data Security をセットアップする][1] |
| PostgreSQL | Datadog Agent 7.86.0 以降を使用した Database Monitoring | [PostgreSQL の Data Security をセットアップする][2] |
| Amazon S3 | AWS アカウント内のスキャナーを使用する AWS 上の Agentless Scanning | [Amazon S3 の Data Security をセットアップする][3] |

## 前提条件 {#prerequisites}

- Datadog ロールに必要な[権限][6]があること: 

| アクション | 権限 |
|---|---|
| 検出結果と設定ページを表示する | Data Scanner Read |
| Snowflake アカウントまたは PostgreSQL ホストのスキャンをオンまたはオフにする | Integrations Manage |
| AWS アカウントの追加または編集 | Data Scanner Write |

## 設定ページ {#configuration-page}

[Data Security 設定ページ][5]でスキャンを管理します。このページには、データストアごとに 1 つのタブがあります: {{< ui >}}Snowflake{{< /ui >}}、{{< ui >}}Postgres{{< /ui >}}、および {{< ui >}}AWS{{< /ui >}}。

{{< ui >}}Snowflake{{< /ui >}} タブと {{< ui >}}Postgres{{< /ui >}} タブでは、各行が Snowflake アカウントまたは PostgreSQL ホストに対応し、以下の列があります: 

- {{< ui >}}Findings{{< /ui >}}: アカウントまたはホスト内の検出結果の数。
- {{< ui >}}Issues{{< /ui >}}: 権限の欠如など、完全なスキャンを妨げるセットアップの問題の数。
- {{< ui >}}Last scanned{{< /ui >}}: Data Security が最後にアカウントまたはホストをスキャンした日時。
- {{< ui >}}Scanning{{< /ui >}}: アカウントまたはホストのスキャンを有効または無効にするトグル。

行をクリックすると、サイドパネルが開きます。サイドパネルには、各データベースの検出結果と修正が必要なセットアップの問題が一覧表示されます。

### スキャングループ {#scanning-groups}

[Data Security 設定ページ][5]では、{{< ui >}}Scanning Groups{{< /ui >}} セクションは読み取り専用です。Data Security は、各スキャングループ内のすべての[ライブラリルール][7]を適用します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/data_security/setup/snowflake/
[2]: /ja/security/data_security/setup/postgres/
[3]: /ja/security/data_security/setup/amazon_s3/
[4]: https://www.datadoghq.com/product-preview/dspm/
[5]: https://app.datadoghq.com/sensitive-data-scanner/configuration/data-security
[6]: /ja/account_management/rbac/permissions/
[7]: /ja/security/sensitive_data_scanner/scanning_rules/library_rules/