---
description: Data Observability Snowflake インテグレーションを使用して、Data Security で Snowflake
  テーブルの機密データをスキャンします。
disable_toc: false
further_reading:
- link: /data_observability/quality_monitoring/data_warehouses/snowflake/
  tag: ドキュメント
  text: Data Observability 用の Snowflake インテグレーションを設定する
- link: /security/data_security/findings/
  tag: ドキュメント
  text: Data Security の検出結果を調査する
title: Snowflake 向けの Data Security を設定する
---
{{< callout url="https://www.datadoghq.com/product-preview/dspm/" btn_hidden="false" header="プレビューへの参加">}}
Data Security はプレビュー版です。アクセスをリクエストするには、フォームに入力します。
{{< /callout >}}

## 概要 {#overview}

Data Security は、Data Observability 用に設定した Snowflake インテグレーションを通じて Snowflake テーブルをスキャンします。Datadog ホスト型スキャナーが、各テーブルから行のサンプルを読み取ります。行はスキャン中のみメモリ内に保持され、一致したデータのメタデータのみが保存されます。すべてのテーブルは、少なくとも 7 日に 1 回スキャンされます。

## 前提条件 {#prerequisites}

- [Data Observability 用 Snowflake インテグレーション][1]が Snowflake アカウントに対して設定されていること。
- Datadog ロールに、スキャンを有効にするための Integrations Manage 権限があること。
- Datadog 用に作成した Snowflake ロールに、スキャン対象のデータベースに対する読み取りアクセス権があること。アクセス権を付与するには、[Snowflake インテグレーションの設定手順][1]に記載された読み取り専用アクセスの手順に従い、指定した各データベースのテーブルに `SELECT` を付与します。

## コスト {#costs}

Data Security のスキャンは、テーブルに対して `SELECT` クエリとして実行され、通常のウェアハウス使用量として請求されます。これらは、Data Observability 用に設定したウェアハウス (デフォルトでは `DATADOG_WH`) で実行されます。

## スキャンを有効にする {#enable-scanning}

1. [Data Security 設定ページ][2]に移動し、{{< ui >}}Snowflake{{< /ui >}} タブをクリックします。リストには、Data Observability に接続されている Snowflake アカウントが表示されます。
1. スキャンするアカウントの行で、{{< ui >}}Scanning{{< /ui >}} トグルをオンにして確定します。

スキャンをオンにしてから数分以内に、[Data Security エクスプローラー][3]に検出結果が表示されます。

スキャンはアカウント全体に適用されます。追加のデータベースをスキャンするには、`DATADOG_ROLE` ロールにそのデータベースへの読み取りアクセス権を付与します。

## 設定を確認する {#verify-the-setup}

{{< ui >}}Snowflake{{< /ui >}} タブでアカウントをクリックしてサイドパネルを開き、設定上の問題を確認します。

| 設定の問題 | 原因 | 対処法 |
|---|---|---|
| テーブルが 0 個のデータベースが見つかりました | `DATADOG_ROLE` ロールは、これらのデータベース内のテーブルを一覧表示できません。| [Snowflake インテグレーションの設定][1]に記載された方法で、`DATADOG_ROLE` ロールにデータベースへの読み取りアクセス権を付与します。|
| Snowflake のベーステーブルが見つかりません | データベースにベーステーブルが含まれていないか、`DATADOG_ROLE` ロールがそれらを一覧表示できません。Data Security はベーステーブルのみをスキャンします。ビュー、外部テーブル、イベントテーブル、マテリアライズドビューはカタログには表示されますが、スキャンはされません。| データベースにベーステーブルが含まれている場合は、`DATADOG_ROLE` ロールの権限を確認します。|

## Data Observability で検出結果を表示 {#view-findings-in-data-observability}

Snowflake の検出結果は、Data Observability カタログにも表示されます。データベース、スキーマ、またはテーブルでは、{{< ui >}}Sensitive Data{{< /ui >}} 行に検出結果の数、{{< ui >}}No findings{{< /ui >}}、または {{< ui >}}Unscanned{{< /ui >}} が表示されます。{{< ui >}}View Explorer{{< /ui >}} をクリックして、Data Security で検出結果を開きます。列リストには、機密データを保持する列がマークされています。

## スキャンを無効にする {#disable-scanning}

1. [Data Security 設定ページ][2]に移動し、{{< ui >}}Snowflake{{< /ui >}} タブをクリックします。
1. アカウントの行で、{{< ui >}}Scanning{{< /ui >}} トグルをオフにして確定します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/data_observability/quality_monitoring/data_warehouses/snowflake/
[2]: https://app.datadoghq.com/sensitive-data-scanner/configuration/data-security/snowflake
[3]: https://app.datadoghq.com/sensitive-data-scanner/data-security