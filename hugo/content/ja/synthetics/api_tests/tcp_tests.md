---
algolia:
  category: Documentation
  rank: 70
  subcategory: Synthetic API Tests
  tags:
  - tcp
  - tcp test
  - tcp tests
aliases:
- /ja/synthetics/tcp_test
- /ja/synthetics/tcp_check
description: ホスト上で TCP 接続をシミュレートする
further_reading:
- link: https://www.datadoghq.com/blog/introducing-synthetic-monitoring/
  tag: ブログ
  text: Datadog Synthetic Monitoring の紹介
- link: /getting_started/synthetics/api_test
  tag: ドキュメント
  text: API テストを開始する
- link: /synthetics/private_locations
  tag: ドキュメント
  text: 内部ホストで TCP テストを実行する
- link: /synthetics/guide/synthetic-test-monitors
  tag: ドキュメント
  text: Synthetic テストモニターについて学ぶ
title: TCP テスト
---
## 概要 {#overview}

TCP テストでは、特定のホストのポートで低レベルの TCP 接続を確立できるかどうかを監視し、`SSH` (22)、`SMTP` (25)、`DNS` (53)、`HTTPS` (443) 経由の VPN、および他のポートで稼働するカスタムサービスなど、主要なサービスの可用性を確認できます。組み込みの応答時間データを使用して、ネットワークアプリケーションのパフォーマンスを追跡し、予期しない遅延が発生した場合にはアラートを受け取ることができます。

TCP テストは、ネットワークの外部と内部のどちらから実行するかに応じて、[マネージド](#select-locations)ロケーションと[プライベートロケーション][1]の両方から実行できます。TCP テストは、スケジュールに従って、オンデマンドで、または [CI/CD パイプライン][2]内で直接実行できます。

## 構成 {#configuration}

以下のいずれかのオプションを使用してテストを作成できます。

- **テンプレートからテストを作成する**: 
   
     1. 事前入力されたテンプレートのいずれかにカーソルを合わせ、{{< ui >}}View Template{{< /ui >}}をクリックします。これによりサイドパネルが開き、{{< ui >}}Test Details{{< /ui >}}、{{< ui >}}Request Details{{< /ui >}}、{{< ui >}}Assertions{{< /ui >}}、{{< ui >}}Alert Conditions{{< /ui >}}、{{< ui >}}Monitor Settings{{< /ui >}}などの事前入力された構成情報が表示されます。
     2. {{< ui >}}\+ Create Test{{< /ui >}}をクリックして{{< ui >}}Define Request{{< /ui >}}ページを開くと、事前入力された構成オプションを確認および編集できます。表示されるフィールドは、ゼロからテストを作成する場合に使用できるフィールドと同じです。
     3. {{< ui >}}Save Details{{< /ui >}}をクリックして、API テストを送信します。<br /><br>
        {{< img src="getting_started/synthetics/synthetics_templates_api_video.mp4" alt="テンプレートを備えた Synthetics API テストのランディングページの動画" video="true" >}}

- **テストをゼロから作成する**: 

    1. テストをゼロから作成するには、{{< ui >}}\+ Start from scratch{{< /ui >}}テンプレートをクリックし、`TCP`リクエストタイプを選択します。
    1. テストを実行する{{< ui >}}Host{{< /ui >}}と{{< ui >}}Port{{< /ui >}}を指定します。
    1. {{< ui >}}Track number of network hops (TTL){{< /ui >}}するかどうかを決定します。このオプションを使用すると、ネットワークホップ数に対するアサーションを設定し、テスト結果で TCP Traceroute を確認できます。
    1. テストがタイムアウトするまでの時間を秒単位で指定します (オプション)。
    1. {{< ui >}}Name{{< /ui >}} TCP テストを設定します。
    1. Environment {{< ui >}}Tags{{< /ui >}}とその他のタグを TCP テストに追加します。これらのタグを使用して、[{{< ui >}}Synthetic Monitoring & Continuous Testing{{< /ui >}}ページ][3]で Synthetic テストをフィルタリングできます。
    1. {{< ui >}}Test Host{{< /ui >}}をクリックして、リクエスト設定を試します。画面の右側にレスポンスのプレビューが表示されます。<br /><br>

       {{< img src="synthetics/api_tests/tcp_test_config_2.png" alt="TCP 接続を定義する" style="width:90%;" >}}

    8. Click {{< ui >}}Save Test{{< /ui >}} to submit your API test.


### スニペット{#snippets}

{{% synthetics-api-tests-snippets %}}

### アサーションを定義する{#define-assertions}

アサーションは、期待されるテスト結果を定義するものです。{{< ui >}}Test URL{{< /ui >}}をクリックすると、`response time`に関する基本的なアサーションが追加されます。テストを監視するには、少なくとも 1 つのアサーションを定義する必要があります。

| タイプ          | 演算子                                                                | 値のタイプ     |
|---------------|-------------------------------------------------------------------------|----------------|
| 応答時間 | `is less than`                                                          | _整数 (ms)_ |
| ネットワークホップ数    | `is less than`, `is less than or equal`, `is`, `is more than`, `is more than or equal` | _整数_        |
| 接続 | `is`                                                          | `established`, `refused`, `timeout` |

{{< ui >}}New Assertion{{< /ui >}}をクリックするか、レスポンスのプレビューを直接クリックすることで、API テストごとに最大 20 個のアサーションを作成できます。

{{< img src="synthetics/api_tests/assertions_tcp.png" alt="TCP テストの成功・失敗を判定するアサーションの定義" style="width:90%;" >}}

テストに応答本文のアサーションが含まれていない場合、本文のペイロードは破棄され、Synthetics Worker が設定したタイムアウト制限内でリクエストに対応する応答時間が返されます。

テストに応答本文のアサーションが含まれており、タイムアウト制限に達した場合、`Assertions on the body/response cannot be run beyond this limit`エラーが表示されます。

### ロケーションを選択 {#select-locations}

TCP テストを実行する{{< ui >}}Locations{{< /ui >}}を選択します。TCP テストは、ネットワークの外部と内部のどちらから接続を開始するかに応じて、マネージドロケーションと[プライベートロケーション][1]の両方から実行できます。

{{% managed-locations %}}

### テスト頻度の指定 {#specify-test-frequency}

TCP テストは、以下の方法で実行できます。

* **スケジュールに従って**実行し、ユーザーが最も重要なサービスにいつでもアクセスできるようにします。Datadog が TCP テストを実行する頻度を選択します。
* [**CI/CD パイプライン内**][2]。
* **オンデマンド**で、チームにとって最も適切なタイミングでテストを実行します。

{{% synthetics-alerting-monitoring %}}

{{% synthetics-downtimes %}}

{{% synthetics-variables %}}

### 変数の使用 {#use-variables}

[{{< ui >}}Settings{{< /ui >}}ページで定義されたグローバル変数][8]は、TCP テストの URL、詳細オプション、アサーションで使用できます。

変数の一覧を表示するには、`{{` を目的のフィールドに入力します。

## テストの失敗 {#test-failure}

テストは、1 つ以上のアサーションを満たさない場合、またはリクエストが途中で失敗した場合に `FAILED` とみなされます。場合によっては、エンドポイントに対してアサーションをテストすることなくテストが失敗することがあります。

エラーコードの完全なリストについては、[API Testing Errors][11]を参照してください。

## 権限 {#permissions}

デフォルトでは、[Datadog Admin および Datadog Standard ロール][9]を持つユーザーのみが、Synthetic TCP テストを作成、編集、削除できます。Synthetic TCP テストの作成、編集、削除のアクセス権を得るには、ユーザーをこれら 2 つの[デフォルトロール][9]のいずれかにアップグレードします。

[カスタムロール機能][10]を使用している場合は、`synthetics_read` と `synthetics_write` の権限を含むカスタムロールにユーザーを追加します。

### アクセス制限 {#restrict-access}

{{% synthetics_grace_permissions %}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/synthetics/private_locations
[2]: /ja/synthetics/cicd_integrations
[3]: /ja/synthetics/search/#search
[4]: /ja/monitors/notify/#configure-notifications-and-automations
[5]: https://www.markdownguide.org/basic-syntax/
[6]: /ja/monitors/notify/?tab=is_recoveryis_alert_recovery#conditional-variables
[7]: /ja/synthetics/guide/synthetic-test-monitors
[8]: /ja/synthetics/settings/#global-variables
[9]: /ja/account_management/rbac/
[10]: /ja/account_management/rbac#custom-roles
[11]: /ja/synthetics/api_tests/errors/#tcp-errors