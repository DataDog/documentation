---
algolia:
  category: Documentation
  rank: 70
  subcategory: Synthetic API Tests
  tags:
  - udp
  - udp test
  - udp tests
description: ホスト上で UDP 接続をシミュレートする
further_reading:
- link: https://www.datadoghq.com/blog/introducing-synthetic-monitoring/
  tag: ブログ
  text: Datadog Synthetic Monitoring の紹介
- link: https://www.datadoghq.com/blog/udp-websocket-api-tests/
  tag: ブログ
  text: UDP および WebSocket テストを実行して、レイテンシが重要なアプリケーションを監視する
- link: /getting_started/synthetics/api_test/
  tag: ドキュメント
  text: API テストを開始する
- link: /synthetics/guide/synthetic-test-monitors
  tag: ドキュメント
  text: Synthetic テストモニターについて学ぶ
title: UDP テスト
---
## 概要 {#overview}

UDP テストでは、特定のホストのポートで低レベルの UDP 接続を確立できるかどうかを監視し、UDP ポートで稼働するサービスの可用性を確保できます。組み込みの応答時間データを使用して、ネットワークアプリケーションのパフォーマンスを追跡し、予期しない遅延が発生した場合にはアラートを受け取ることができます。

UDP トラフィックでは通常、確認応答を求めずに送信元から送信先へ情報を送信します。UDP サービスを監視するために、Datadog では受信側ホストの UDP ポートで待ち受けて応答を返すプロセスを実行することを推奨します。このプロセスを設定した後、UDP テストを作成し、期待する応答に対するアサーションを設定できます。

UDP テストは、ネットワークの外部と内部のどちらから実行するかに応じて、[マネージド](#select-locations) ロケーションと[プライベートロケーション][1]の両方から実行できます。UDP テストは、スケジュールに従って、オンデマンドで、または[CI/CD パイプライン][2]内で直接実行できます。

## 構成 {#configuration}

以下のいずれかのオプションを使用してテストを作成できます。

   - **テンプレートからテストを作成**:

     1. 事前入力されたテンプレートのいずれかにカーソルを合わせ、{{< ui >}}View Template{{< /ui >}}をクリックします。これにより、{{< ui >}}Test Details{{< /ui >}}、{{< ui >}}Request Details{{< /ui >}}、{{< ui >}}Assertions{{< /ui >}}、{{< ui >}}Alert Conditions{{< /ui >}}、{{< ui >}}Monitor Settings{{< /ui >}}を含む事前入力済みの構成情報がサイドパネルに表示されます。
     2. {{< ui >}}\+ Create Test{{< /ui >}} をクリックして {{< ui >}}Define Request{{< /ui >}} ページを開くと、事前入力された構成オプションを確認および編集できます。表示されるフィールドは、テストをゼロから作成する場合に使用できるものと同じです。
     3. {{< ui >}}Save Details{{< /ui >}} をクリックして、API テストを送信します。<br /><br>
        {{< img src="getting_started/synthetics/synthetics_templates_api_video.mp4" alt="テンプレートを使用した Synthetics API テストのランディングページの動画" video="true" >}}

  - **テストをゼロから構築**:

    1. テストをゼロから構築するには、{{< ui >}}\+ Start from scratch{{< /ui >}} テンプレートをクリックし、`UDP` リクエストタイプを選択します。
    1. テストを実行する {{< ui >}}Host{{< /ui >}} と {{< ui >}}Port{{< /ui >}} を指定します。
    1. テストで送信する文字列を入力します。
    1. テストがタイムアウトするまでの時間を秒単位で指定します (任意)。
    1. {{< ui >}}Name{{< /ui >}} UDP テストに名前を付けます。
    1. UDP テストに環境 {{< ui >}}Tags{{< /ui >}} とその他のタグを追加します。これらのタグを使用して、[{{< ui >}}Synthetic Monitoring & Continuous Testing{{< /ui >}} ページ][3]で Synthetic テストをフィルタリングできます。
    1. {{< ui >}}Test Host{{< /ui >}} をクリックして、リクエスト構成を試します。画面の右側にレスポンスのプレビューが表示されます。<br /><br>

       {{< img src="synthetics/api_tests/udp_test_config_2.png" alt="UDP リクエストの定義" style="width:90%;" >}}

    8. Click {{< ui >}}Save Test{{< /ui >}} to submit your API test.

### スニペット {#snippets}

{{% synthetics-api-tests-snippets %}}

### アサーションの定義 {#define-assertions}

アサーションは、期待されるテスト結果を定義します。{{< ui >}}Test URL{{< /ui >}} をクリックすると、`response time` に関する基本的なアサーションが追加されます。テストを監視するには、少なくとも 1 つのアサーションを定義する必要があります。

| タイプ            | 演算子                                                                        | 値のタイプ                        |
|-----------------|---------------------------------------------------------------------------------|-----------------------------------|
| 応答時間   | `is less than`                                                                  | *整数 (ms)*                    |
| 文字列レスポンス | `contains`, `does not contain`, `is`, `is not`, <br> `matches`, `does not match`| *文字列* <br> *[正規表現][4]*        |

レスポンスプレビューを直接選択するか、{{< ui >}}New Assertion{{< /ui >}} をクリックしてアサーションを作成します。UDP テストごとに最大 20 個のアサーションを作成できます。

{{< img src="synthetics/api_tests/udp_assertions.png" alt="UDP テストの成功または失敗を判断するためのアサーションを定義" style="width:90%;" >}}

アサーションで `OR` ロジックを実行するには、`matches regex` または `does not match regex` 比較演算子を使用して、`(0|100)` のように同じアサーションタイプに対して複数の期待値を持つ正規表現を定義します。文字列レスポンスのアサーションの値が 0 または 100 の場合、テストは成功します。

テストにレスポンスボディに対するアサーションが含まれていない場合、ボディのペイロードは破棄され、Synthetics Worker が設定したタイムアウト時間内にリクエストに対応するレスポンス時間が返されます。

テストにレスポンスボディに対するアサーションが含まれており、タイムアウト時間に達した場合、`Assertions on the body/response cannot be run beyond this limit` エラーが表示されます。

### ロケーションを選択 {#select-locations}

UDP テストを実行する {{< ui >}}Locations{{< /ui >}} を選択します。UDP テストは、ネットワークの外部と内部のどちらから実行するかに応じて、マネージドロケーションと[プライベートロケーション][1]の両方から実行できます。

{{% managed-locations %}}

### テスト頻度を指定 {#specify-test-frequency}

UDP テストは以下のように実行できます。

- {{< ui >}}On a schedule{{< /ui >}} 最も重要なサービスにユーザーが常にアクセスできるようにします。Datadog が UDP テストを実行する頻度を選択します。
- [**CI/CD パイプライン内**][2]。
- **オンデマンド**で、チームにとって最も適切なタイミングでテストを実行します。

{{% synthetics-alerting-monitoring %}}

{{% synthetics-downtimes %}}

{{% synthetics-variables %}}

### 変数を使用する {#use-variables}

UDP テストの URL とアサーションでは、[{{< ui >}}Settings{{< /ui >}} ページで定義されたグローバル変数][7]を使用できます。

変数の一覧を表示するには、目的のフィールドに`{{`と入力します。

## テストの失敗 {#test-failure}

テストは、1 つ以上のアサーションを満たさない場合、またはリクエストが途中で失敗した場合に `FAILED` とみなされます。場合によっては、エンドポイントに対してアサーションをテストすることなく、テストが失敗することがあります。

エラーコードの全一覧については、[API テストエラー][11]を参照してください。

## 権限 {#permissions}

デフォルトでは、Datadog Admin ロールまたは Datadog Standard ロールを持つユーザーのみが、Synthetic UDP テストを作成、編集、削除できます。Synthetic UDP テストの作成、編集、削除の権限を得るには、ユーザーをこれら 2 つの[デフォルトロール][9]のいずれかにアップグレードします。

[カスタムロール機能][10]を使用している場合は、`synthetics_read` と `synthetics_write` の権限を含むカスタムロールにユーザーを追加します。

### アクセスを制限する {#restrict-access}

{{% synthetics_grace_permissions %}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/synthetics/private_locations/
[2]: /ja/synthetics/cicd_integrations
[3]: /ja/synthetics/search/#search
[4]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions
[5]: /ja/monitors/notify/#configure-notifications-and-automations
[6]: https://www.markdownguide.org/basic-syntax/
[7]: /ja/synthetics/settings/#global-variables
[8]: /ja/synthetics/guide/synthetic-test-monitors
[9]: /ja/account_management/rbac/
[10]: /ja/account_management/rbac#custom-roles
[11]: /ja/synthetics/api_tests/errors/#udp-errors