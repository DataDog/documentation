---
algolia:
  category: Documentation
  rank: 70
  subcategory: Synthetic API Tests
  tags:
  - icmp
  - icmp test
  - icmp tests
aliases:
- /ja/synthetics/icmp_test
- /ja/synthetics/icmp_check
description: ホストの可用性を監視し、ネットワークの問題を診断します。
further_reading:
- link: https://www.datadoghq.com/blog/introducing-synthetic-monitoring/
  tag: ブログ
  text: Datadog Synthetic Monitoring の紹介
- link: /getting_started/synthetics/api_test
  tag: ドキュメント
  text: API テストを開始する
- link: /synthetics/private_locations
  tag: ドキュメント
  text: 内部エンドポイントで ICMP ping を実行する
- link: /synthetics/guide/synthetic-test-monitors
  tag: ドキュメント
  text: Synthetic テストモニターについて学ぶ
title: ICMP テスト
---
## 概要 {#overview}

ICMP テストでは、ホストの可用性を監視し、ネットワーク通信の問題を診断できます。エンドポイントへの 1 回以上の ICMP ping から受信した値に対してアサーションを行うことで、Datadog は接続の問題、往復時間が設定した上限を超える遅延、セキュリティファイアウォール設定の予期しない変更の検出を支援します。このテストでは、ホストへの接続に必要なネットワークホップ数 (TTL) を追跡し、traceroute の結果を表示して、経路上の各ネットワークホップの詳細を確認することもできます。

ICMP テストは、ネットワークの外部からエンドポイントに ICMP ping を送信するか、内部から送信するかに応じて、[マネージド](#select-locations)ロケーションと[プライベートロケーション][1]の両方から実行できます。ICMP テストは、指定したスケジュール、オンデマンド、または[CI/CD パイプライン][2]内から実行できます。

## 設定 {#configuration}

以下のいずれかのオプションを使用してテストを作成できます。

   - **テンプレートからテストを作成する**: 

       1. 事前入力されたテンプレートのいずれかにカーソルを合わせ、{{< ui >}}View Template{{< /ui >}}をクリックします。これによりサイドパネルが開き、{{< ui >}}Test Details{{< /ui >}}、{{< ui >}}Request Details{{< /ui >}}、{{< ui >}}Assertions{{< /ui >}}、{{< ui >}}Alert Conditions{{< /ui >}}、{{< ui >}}Monitor Settings{{< /ui >}}を含む、事前入力された設定情報が表示されます。
       2. {{< ui >}}\+ Create Test{{< /ui >}}をクリックして{{< ui >}}Define Request{{< /ui >}}ページを開くと、事前入力された設定オプションを確認および編集できます。表示されるフィールドは、テストをゼロから作成する場合に使用できるものと同一です。
       3. {{< ui >}}Save Details{{< /ui >}}をクリックして、API テストを送信します。<br /><br>
          {{< img src="getting_started/synthetics/synthetics_templates_api_video.mp4" alt="テンプレートを使用した Synthetics API テストランディングページの動画" video="true" >}}

   - **テストをゼロから作成**: 

      1. テストをゼロから作成するには、{{< ui >}}\+ Start from scratch{{< /ui >}}テンプレートをクリックし、`ICMP`リクエストタイプを選択します。
      1. テストを実行する{{< ui >}}Domain Name{{< /ui >}}または{{< ui >}}IP address{{< /ui >}}を指定します。
      1. {{< ui >}}Track number of network hops (TTL){{< /ui >}}を選択または選択解除します。このオプションを選択すると、「traceroute」プローブが有効になり、宛先ホストまでの経路にあるすべてのゲートウェイが検出されます。
      1. テストセッションごとにトリガーする {{< ui >}}Number of Pings{{< /ui >}} を選択します。デフォルトでは、ping の回数は 4 回に設定されています。この回数を減らすことも、最大 10 回まで増やすこともできます。
      1. {{< ui >}}Name{{< /ui >}} ICMPテスト。
      1. 環境{{< ui >}}Tags{{< /ui >}}やその他のタグを ICMP テストに追加します。これらのタグを使用して、[Synthetic Monitoring & Continuous Testing ページ][3]で Synthetic テストをフィルタリングできます。
      1. {{< ui >}}Test Host{{< /ui >}}をクリックして、リクエスト構成を試します。画面の右側にレスポンスのプレビューが表示されます。<br /><br>

        {{< img src="synthetics/api_tests/icmp_test_config_2.png" alt="ICMP リクエストの定義" style="width:90%;" >}}
      8. Click {{< ui >}}Save Test{{< /ui >}} to submit your API test.


      

### スニペット {#snippets}

{{% synthetics-api-tests-snippets %}}

### アサーションの定義 {#define-assertions}

アサーションは、期待されるテスト結果を定義します。{{< ui >}}Test URL{{< /ui >}}をクリックすると、`latency`、`packet loss`、および`packet received`に関する基本的なアサーションが追加されます。テストを監視するには、少なくとも 1 つのアサーションを定義する必要があります。

| タイプ          | 集計    |演算子                                                                               | 値のタイプ       |
|-----------------|----------------|------------------------------------------------------------------------|------------------|
| レイテンシー         | `avg`、`max`、`min`、または `stddev` (別名 `jitter`) |`is less than`、`is less than or equal`、<br> `is`、`is more than`、`is more than or equal` | _整数 (ms)_    |
| パケットロス     | - |`is less than`、`is less than or equal`、`is`、`is more than`、`is more than or equal` | _パーセンテージ (%)_ |
| パケット受信 | - |`is less than`、`is less than or equal`、`is`、`is more than`、`is more than or equal` | _整数_        |
| ネットワークホップ    | - |`is less than`、`is less than or equal`、`is`、`is more than`、`is more than or equal` | _整数_        |

{{< ui >}}New Assertion{{< /ui >}}を選択するか、レスポンスプレビューを直接選択することで、API テストごとに最大 20 個のアサーションを作成できます: 

{{< img src="synthetics/api_tests/icmp_assertion.png" alt="ICMP テストの成功または失敗を判定するアサーションの定義" style="width:90%;" >}}

テストにレスポンスボディに対するアサーションが含まれていない場合、ボディのペイロードは破棄され、Synthetics Worker が設定したタイムアウト時間内に、リクエストに対するレスポンス時間が返されます。

テストにレスポンスボディのアサーションが含まれており、タイムアウト制限に達した場合、`Assertions on the body/response cannot be run beyond this limit` エラーが表示されます。

### ロケーションを選択{#select-locations}

ICMP テストの実行元となる {{< ui >}}Locations{{< /ui >}} を選択します。ICMP テストは、ネットワークの外部または内部のどちらから ICMP ping を送信するかに応じて、マネージドロケーションまたは[プライベートロケーション][1]から実行できます。

{{% managed-locations %}}

### テスト頻度を指定{#specify-test-frequency}

ICMP テストは以下のように実行できます。

* **スケジュールに基づいて**実行し、最も重要なサービスをユーザーが常に利用できるようにします。Datadog で ICMP テストを実行する頻度を選択します。
* [**CI/CD パイプライン内**][2]。
* **オンデマンド**で、チームにとって最も適切なタイミングでテストを実行します。

{{% synthetics-alerting-monitoring %}}

{{% synthetics-downtimes %}}

{{% synthetics-variables %}}

### 変数を使用する{#use-variables}

[{{< ui >}}Settings{{< /ui >}}ページで定義されたグローバル変数][8]は、ICMP テストの URL やアサーションで使用できます。

変数の一覧を表示するには、`{{` を目的のフィールドに入力します。

## テストの失敗{#test-failure}

1 つ以上のアサーションが満たされない場合、またはリクエストが途中で失敗した場合、テストは `FAILED` とみなされます。場合によっては、エンドポイントに対してアサーションをテストすることなく、テストが失敗することがあります。

エラーコードの完全なリストについては、[API テストエラー][11]を参照してください。

## 権限{#permissions}

デフォルトでは、[Datadog Admin および Datadog Standard ロール][9]を持つユーザーのみが、Synthetic ICMP テストを作成、編集、削除できます。Synthetic ICMP テストの作成、編集、削除の権限を取得するには、ユーザーをこれら 2 つの[デフォルトロール][9]のいずれかにアップグレードします。

[カスタムロール機能][10]を使用している場合は、`synthetics_read` および `synthetics_write` 権限を含むカスタムロールにユーザーを追加します。

### アクセスを制限する{#restrict-access}

{{% synthetics_grace_permissions %}}

## 参考資料{#further-reading}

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
[11]: /ja/synthetics/api_tests/errors/#icmp-errors