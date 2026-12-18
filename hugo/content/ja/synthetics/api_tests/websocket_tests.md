---
algolia:
  category: Documentation
  rank: 70
  subcategory: Synthetic API Tests
  tags:
  - websocket
  - websocket test
  - websocket tests
aliases: null
description: WebSocket リクエストをシミュレートしてパブリック API エンドポイントと内部 API エンドポイントを監視
further_reading:
- link: https://www.datadoghq.com/blog/introducing-synthetic-monitoring/
  tag: ブログ
  text: Datadog Synthetic Monitoring の紹介
- link: https://www.datadoghq.com/blog/udp-websocket-api-tests/
  tag: ブログ
  text: UDP テストと WebSocket テストを実行して、レイテンシーが重要なアプリケーションを監視
- link: https://learn.datadoghq.com/courses/intro-to-synthetic-tests
  tag: ラーニングセンター
  text: Synthetic テストの概要
- link: /synthetics/guide/synthetic-test-monitors
  tag: ドキュメント
  text: Synthetic テストモニターについて
title: WebSocket テスト
---
## 概要 {#overview}

WebSocket テストでは、エンドポイントへの WebSocket 接続を事前に開き、応答や、全体の応答時間や想定されるヘッダーなどの定義済み条件を検証できます。

WebSocket テストは、ネットワークの外部と内部のどちらからテストを実行するかに応じて、[マネージド](#select-locations)ロケーションと[プライベートロケーション][1]の両方から実行できます。WebSocket テストは、スケジュールに従って、オンデマンドで、または [CI/CD パイプライン][2]内から直接実行できます。

## 設定 {#configuration}

以下のいずれかのオプションを使用してテストを作成できます。

- **テンプレートからテストを作成**: 
   
     1. 事前入力されたテンプレートのいずれかにカーソルを合わせ、{{< ui >}}View Template{{< /ui >}}をクリックします。これによりサイドパネルが開き、[Test Details](テストの詳細)、[Request Details](リクエストの詳細)、[Assertions](アサーション)、[Alert Conditions](アラート条件)、[Monitor Settings](モニター設定)など、事前入力された設定情報が表示されます。
     2. {{< ui >}}\+ Create Test{{< /ui >}}をクリックして{{< ui >}}Define Request{{< /ui >}}ページを開くと、事前入力された設定オプションを確認および編集できます。表示されるフィールドは、ゼロからテストを作成する場合に使用できるものと同じです。
     3. {{< ui >}}Save Details{{< /ui >}}をクリックして、API テストを送信します。<br /><br>
        {{< img src="getting_started/synthetics/synthetics_templates_api_video.mp4" alt="テンプレートを含む Synthetics API テストのランディングページの動画" video="true" >}}

- **テストをゼロから作成**: 

    1. テストをゼロから構築するには、{{< ui >}}\+ Start from scratch{{< /ui >}}テンプレートをクリックし、`WebSocket`リクエストタイプを選択します。
    1. テストを実行する{{< ui >}}URL{{< /ui >}}を指定します。
    1. テストで送信する文字列を入力します。
    1. テストに {{< ui >}}Advanced Options{{< /ui >}} (任意)を追加します: <br /><br>

   {{< tabs >}}

   {{% tab "リクエストオプション" %}}
   * {{< ui >}}Timeout{{< /ui >}}: テストがタイムアウトするまでの時間を秒単位で指定します。
   * {{< ui >}}Request headers{{< /ui >}}: WebSocket 接続を開始する HTTP リクエストに追加するヘッダーを定義します。デフォルトのヘッダー(例: `user-agent` ヘッダー)を上書きすることもできます。
   * {{< ui >}}Cookies{{< /ui >}}: WebSocket 接続を開始する HTTP リクエストに追加する Cookie を定義します。`<COOKIE_NAME1>=<COOKIE_VALUE1>; <COOKIE_NAME2>=<COOKIE_VALUE2>` の形式を使用して、複数の Cookie を設定します。

   {{% /tab %}}

   {{% tab "認証" %}}

   * {{< ui >}}HTTP Basic Auth{{< /ui >}}: HTTPベーシック認証の認証情報を追加します。

   {{% /tab %}}

   {{< /tabs >}}

</br>

  5. {{< ui >}}Name{{< /ui >}}WebSocket テストにタグを付けます。
  6. WebSocket テストに Environment {{< ui >}}Tags{{< /ui >}} とその他のタグを追加します。これらのタグを使用して、[Synthetic Monitoring & Continuous Testing ページ][3]で Synthetic テストをフィルタリングできます。
  7. {{< ui >}}Send{{< /ui >}}をクリックして、リクエスト構成を試します。画面の右側にレスポンスのプレビューが表示されます。

     {{< img src="synthetics/api_tests/websocket_test_config_2.png" alt="WebSocketリクエストを定義" style="width:90%;" >}}

  8. {{< ui >}}Save Test{{< /ui >}}をクリックして、APIテストを送信します。

### スニペット{#snippets}

{{% synthetics-api-tests-snippets %}}

### アサーションを定義{#define-assertions}

アサーションは、期待されるテスト結果を定義するものです。{{< ui >}}Test URL{{< /ui >}}をクリックすると、`response time`に関する基本的なアサーションが追加されます。テストを監視するには、少なくとも1つのアサーションを定義する必要があります。

| タイプ            | 演算子                                                                         | 値のタイプ                        |
|-----------------|----------------------------------------------------------------------------------|-----------------------------------|
| 応答時間   | `is less than`                                                                   | _整数 (ms)_                    |
| レスポンスの文字列 | `contains`、`does not contain`、`is`、`is not`、<br> `matches`、`does not match` | _文字列_ <br> _[正規表現][4]_        |
| header          | `contains`, `does not contain`, `is`, `is not`, <br> `matches`, `does not match` | _String_ <br> _[Regex][4]_        |

レスポンスプレビューを直接選択するか、{{< ui >}}New Assertion{{< /ui >}}をクリックしてアサーションを作成します。WebSocket テストごとに最大 20 個のアサーションを作成できます。

{{< img src="synthetics/api_tests/websocket_assertions.png" alt="WebSocketテストの成功・失敗の判定基準となるアサーションを定義" style="width:90%;" >}}

アサーションで `OR` ロジックを実行するには、`matches regex` または `does not match regex` 比較演算子を使用し、`(0|100)` のように、同じアサーションタイプに対する複数の期待値を含む正規表現を定義します。文字列レスポンスまたはヘッダーのアサーションの値が 0 または 100 の場合、テストは成功します。

テストにレスポンスボディのアサーションが含まれていない場合、ボディのペイロードは破棄され、Synthetics Worker が設定したタイムアウト制限内に、そのリクエストに対応するレスポンス時間が返されます。

テストにレスポンスボディのアサーションが含まれ、タイムアウト制限に達した場合は、`Assertions on the body/response cannot be run beyond this limit` エラーが表示されます。

### 場所を選択 {#select-locations}

WebSocketテストを実行する{{< ui >}}Locations{{< /ui >}}を選択します。WebSocket テストは、ネットワークの外部と内部のどちらからテストを実行するかに応じて、マネージドロケーションと[プライベートロケーション][1]の両方から実行できます。

{{% managed-locations %}}

### テスト頻度の指定{#specify-test-frequency}

WebSocket テストは以下の方法で実行できます。

* **スケジュールに基づいて**、最も重要なエンドポイントが常にユーザーからアクセス可能であることを確認します。Datadog で WebSocket テストを実行する頻度を選択します。
* [**CI/CD パイプライン内**][2]で実行し、不具合のあるコードが顧客体験に影響することを心配せずにリリースできます。
* **オンデマンド**で、チームにとって最も理にかなったタイミングでテストを実行します。

{{% synthetics-alerting-monitoring %}}

{{% synthetics-downtimes %}}

{{% synthetics-variables %}}

### 変数の使用{#use-variables}

[{{< ui >}}Settings{{< /ui >}} ページで定義したグローバル変数][4]は、WebSocket テストの URL、詳細オプション、アサーションで使用できます。

変数の一覧を表示するには、目的のフィールドに`{{`と入力します。

## テストの失敗{#test-failure}

テストは、1 つ以上のアサーションを満たさない場合や、リクエストが途中で失敗した場合に `FAILED` と見なされます。場合によっては、エンドポイントに対してアサーションをテストすることなく、テストが失敗することがあります。

WebSocket エラーコードの一覧については、[API テストエラー][9]を参照してください。

## 権限{#permissions}

デフォルトでは、[Datadog Admin および Datadog Standard ロール][10]を持つユーザーのみが Synthetic WebSocket テストを作成、編集、削除できます。Synthetic WebSocket テストの作成、編集、削除の権限を得るには、ユーザーをこれら 2 つの[デフォルトロール][10]のいずれかにアップグレードします。

[カスタムロール機能][11]を使用している場合は、`synthetics_read` と `synthetics_write` の権限を含むカスタムロールにユーザーを追加します。

### アクセスを制限する{#restrict-access}

{{% synthetics_grace_permissions %}}

## 関連資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/synthetics/private_locations
[2]: /ja/synthetics/cicd_integrations
[3]: /ja/synthetics/search/#search
[4]: /ja/synthetics/settings/#global-variables
[5]: /ja/monitors/notify/#configure-notifications-and-automations
[6]: https://www.markdownguide.org/basic-syntax/
[7]: /ja/monitors/notify/?tab=is_recoveryis_alert_recovery#conditional-variables
[8]: /ja/synthetics/guide/synthetic-test-monitors
[9]: /ja/synthetics/api_tests/errors/#websocket-errors
[10]: /ja/account_management/rbac/
[11]: /ja/account_management/rbac#custom-roles