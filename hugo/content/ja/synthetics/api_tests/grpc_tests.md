---
algolia:
  category: Documentation
  rank: 70
  subcategory: Synthetic API Tests
  tags:
  - grpc
  - grpc test
  - grpc tests
description: gRPC リクエストをシミュレートして、パブリックおよび内部の API エンドポイントを監視します。
further_reading:
- link: https://www.datadoghq.com/blog/introducing-synthetic-monitoring/
  tag: ブログ
  text: Datadog Synthetic Monitoring の紹介
- link: https://www.datadoghq.com/blog/grpc-health-check-datadog-synthetic-monitoring/
  tag: ブログ
  text: Datadog で gRPC API を監視する
- link: https://learn.datadoghq.com/courses/intro-to-synthetic-tests
  tag: ラーニングセンター
  text: Synthetic テストの概要
- link: /synthetics/multistep
  tag: ドキュメント
  text: マルチステップ API テストで gRPC リクエストを連結する
- link: /synthetics/private_locations
  tag: ドキュメント
  text: 内部エンドポイントで gRPC テストを実行する
- link: /synthetics/guide/synthetic-test-monitors
  tag: ドキュメント
  text: Synthetic テストモニターについて学習する
title: gRPC テスト
---
## 概要 {#overview}

gRPC テストを使用すると、gRPC サービスとサーバーをプロアクティブに監視できます。2 つのタイプから選択できます。

動作チェック
: アプリケーションの API エンドポイントに gRPC リクエストを送信し、レスポンスと、全体的な応答時間、ヘッダー、本文の内容などの定義済みの条件を検証します。

ヘルスチェック
: gRPC ヘルスチェックは、gRPC サービスの健全性を報告するための標準です。gRPC サーバーとサービスが応答可能で、稼働中であり、リモートプロシージャコール (RPC) を処理できるかどうかを確認します。<br><br>gRPC ヘルスチェックを実装すると、`.proto` ファイルを Datadog に提供せずに gRPC ヘルスチェックテストを実行できます。詳細については、gRPC コミュニティが共有している[ヘルスチェックのサンプル `.proto` ファイル][1]を参照してください。

gRPC テストは、ネットワークの外部と内部のどちらから実行するかに応じて、[マネージド](#select-locations)ロケーションと[プライベートロケーション][2]の両方から実行できます。gRPC テストは、スケジュールに従って、オンデマンドで、または[CI/CD パイプライン][3]内で直接実行できます。

## 設定 {#configuration}

以下のいずれかのオプションを使用してテストを作成できます。

   - **テンプレートからテストを作成します**:

       1. 事前入力されたテンプレートのいずれかにカーソルを合わせ、{{< ui >}}View Template{{< /ui >}} をクリックします。これにより、[Test Details](テストの詳細)、[Request Details](リクエストの詳細)、[Assertions](アサーション)、[Alert Conditions](アラート条件)、[Monitor Settings](モニター設定)などの事前入力された設定情報を表示するサイドパネルが開きます。
       2. {{< ui >}}\+ Create Test{{< /ui >}} をクリックして {{< ui >}}Define Request{{< /ui >}} ページを開き、事前入力された設定オプションを確認、編集します。表示されるフィールドは、最初からテストを作成する場合に使用できるものと同じです。
       3. {{< ui >}}Save Details{{< /ui >}} をクリックして API テストを送信します。<br /><br>
          {{< img src="getting_started/synthetics/synthetics_templates_api_video.mp4" alt="テンプレートを使用した Synthetics API テストランディングページの動画" video="true" >}}

   - **テストを最初から作成します**:

       1. テストを最初から作成するには、{{< ui >}}\+ Start from scratch{{< /ui >}} テンプレートをクリックし、`gRPC` リクエストタイプを選択します。
       2. テストを実行する {{< ui >}}Host{{< /ui >}} と {{< ui >}}Port{{< /ui >}} を指定します。デフォルトの gRPC ポートは `50051` です。
       3. 単項呼び出しを実行するには {{< ui >}}Behavior Check{{< /ui >}} を、ヘルスチェックを実行するには {{< ui >}}Health Check{{< /ui >}} を選択します。<br /><br>

      {{< tabs >}}
      {{% tab "動作チェック" %}}

動作チェックを行うには、{{< ui >}}Server Reflection{{< /ui >}} を指定するか、gRPC サーバーを定義する[{{< ui >}}Proto File{{< /ui >}} をアップロード][101]します。メソッドを選択し、リクエストメッセージを含めます。Datadog はストリーミングメソッドをサポートしていません。<br /><br>

{{< img src="synthetics/api_tests/grpc_behavior_check_test_2.png" alt="gRPC リクエストの定義" style="width:90%;" >}}

[101]: https://grpc.io/docs/what-is-grpc/introduction/#working-with-protocol-buffers

      {{% /tab %}}
      {{% tab "ヘルスチェック" %}}

ヘルスチェックを行うには、サービス名を入力します。gRPC サーバー自体に対してヘルスチェックを行う場合は、このフィールドを空白のままにします。<br /><br>

{{< img src="synthetics/api_tests/grpc_health_check_test_2.png" alt="gRPC リクエストの定義" style="width:90%;" >}}

      {{% /tab %}}
      {{< /tabs >}}

   4. テストに {{< ui >}}Advanced Options{{< /ui >}} (任意) を追加します: 

      {{< tabs >}}
      {{% tab "リクエストオプション" %}}

- {{< ui >}}Time out{{< /ui >}}: テストがタイムアウトするまでの時間を秒単位で指定します。
- {{< ui >}}Ignore server certificate error{{< /ui >}}: SSL 証明書の検証時にエラーが発生しても、gRPC テストで接続を継続する場合は選択します。
- {{< ui >}}gRPC metadata{{< /ui >}}: サービス間でメタデータを渡すため、gRPC リクエストにメタデータを追加して定義します。

      {{% /tab %}}
      {{% tab "認証" %}}

- {{< ui >}}Client certificate{{< /ui >}}: クライアント証明書 (`.crt`) と関連する秘密鍵 (`.key`) を `PEM` 形式でアップロードし、mTLS (相互 TLS) で認証します。

<br/>

`openssl` ライブラリを使用して証明書を変換できます。例えば、`PKCS12` 証明書を `PEM` 形式の秘密鍵と証明書に変換します。

```bash
   openssl pkcs12 -in <CERT>.p12 -out <CERT_KEY>.key -nodes -nocerts
   openssl pkcs12 -in <CERT>.p12 -out <CERT>.cert -nokeys
```

      {{% /tab %}}
      {{< /tabs >}}

   5. gRPC テストを {{< ui >}}Name{{< /ui >}}。

   6. 環境 {{< ui >}}Tags{{< /ui >}} とその他のタグを gRPC テストに追加します。これらのタグを使用して、[Synthetic Monitoring & Continuous Testing][4] ページで Synthetic テストをフィルタリングできます。

   7. {{< ui >}}Invoke{{< /ui >}} をクリックして、リクエスト設定を試します。画面の右側にレスポンスのプレビューが表示されます。

   8. {{< ui >}}Save Test{{< /ui >}} をクリックして API テストを送信します。

### スニペット{#snippets}

{{% synthetics-api-tests-snippets %}}

### アサーションの定義 {#define-assertions}

アサーションは、期待されるテスト結果を定義します。{{< ui >}}Send{{< /ui >}} をクリックすると、取得したレスポンスに基づいて `response time` にアサーションが追加されます。テストを監視するには、少なくとも 1 つのアサーションを定義する必要があります。

{{< tabs >}}
{{% tab "動作チェック" %}}

| タイプ | 演算子 | 値のタイプ |
|---|---|---|
| 応答時間 | `is less than` | _整数 (ms)_ |
| gRPC レスポンス | `contains`, `does not contain`, `is`, `is not`, <br> `matches`, `does not match`, <br> [`jsonpath`][1], [`xpath`][2] | _文字列_ <br> _[正規表現][3]_ |
| gRPC メタデータ | `is`, `is not`, `contains`, `does not contain`, `matches regex`, `does not match regex`, `does not exist` | _整数 (ms)_ <br> _[正規表現][3]_ |

{{< ui >}}New Assertion{{< /ui >}} をクリックするか、レスポンスプレビューを直接クリックすると、API テストごとに最大 20 個のアサーションを作成できます: 

{{< img src="synthetics/api_tests/assertions_grpc_behavior_check_blur.png" alt="gRPC テストの成功または失敗を判定するアサーションの定義" style="width:90%;" >}}

[1]: https://restfulapi.net/json-jsonpath/
[2]: https://www.w3schools.com/xml/xpath_syntax.asp
[3]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions

{{% /tab %}}
{{% tab "ヘルスチェック" %}}

| タイプ | 演算子 | 値のタイプ |
|---|---|---|
| 応答時間 | `is less than` | _整数 (ms)_ |
| ヘルスチェックステータス | `is`, `is not` | _整数 (ms)_ |
| gRPC メタデータ | `is`, `is not`, `contains`, `does not contain`, `matches regex`, `does not match regex`, `does not exist` | _整数 (ms)_ |

{{< ui >}}New Assertion{{< /ui >}} をクリックするか、レスポンスプレビューを直接クリックすると、API テストごとに最大 20 個のアサーションを作成できます: 

{{< img src="synthetics/api_tests/assertions_grpc_health_check.png" alt="gRPC テストの成功または失敗を判定するアサーションの定義" style="width:90%;" >}}

{{% /tab %}}
{{< /tabs >}}

テストにレスポンスボディに対するアサーションが含まれていない場合、ボディのペイロードは破棄され、Synthetics Worker が設定したタイムアウト内に、リクエストに対応する応答時間が返されます。

テストにレスポンスボディに対するアサーションが含まれており、タイムアウト制限に達した場合、`Assertions on the body/response cannot be run beyond this limit` エラーが表示されます。

### ロケーションの選択 {#select-locations}

gRPC テストを実行する {{< ui >}}Locations{{< /ui >}} を選択します。gRPC テストは、ネットワークの外部と内部のどちらから実行するかに応じて、マネージドロケーションまたは[プライベートロケーション][2]から実行できます。

{{% managed-locations %}}

### テスト頻度の指定 {#specify-test-frequency}

gRPC テストは以下のように実行できます。

* **スケジュールに従って**実行し、重要なサービスをユーザーがいつでも利用できることを確認します。Datadog が gRPC テストを実行する頻度を選択します。
* [**CI/CD パイプライン内**][3]で実行し、欠陥のあるコードが顧客の体験に影響することを心配せずにリリースできるようにします。
* **オンデマンド**で、チームにとって最適なタイミングでテストを実行します。

{{% synthetics-alerting-monitoring %}}

{{% synthetics-downtimes %}}

{{% synthetics-variables %}}

### 変数の使用 {#use-variables}

gRPC テストの URL、詳細オプション、アサーションで、[{{< ui >}}Settings{{< /ui >}} ページで定義されたグローバル変数][9]を使用できます。

変数の一覧を表示するには、`{{` を目的のフィールドに入力します。

## テストの失敗 {#test-failure}

テストは、1 つ以上のアサーションを満たさない場合、またはリクエストが途中で失敗した場合に `FAILED` とみなされます。場合によっては、エンドポイントに対してアサーションをテストすることなく、テストが失敗することがあります。

gRPC エラーコードの完全なリストについては、[API Testing Errors][10]を参照してください。

## 権限 {#permissions}

デフォルトでは、[Datadog Admin および Datadog Standard ロール][11]を持つユーザーのみが、Synthetic gRPC テストを作成、編集、削除できます。Synthetic gRPC テストの作成、編集、削除のアクセス権を取得するには、ユーザーをこれら 2 つの[デフォルトロール][11]のいずれかにアップグレードします。

[カスタムロール機能][12]を使用している場合は、`synthetics_read` および `synthetics_write` 権限を含むカスタムロールにユーザーを追加します。

### アクセス制限 {#restrict-access}

{{% synthetics_grace_permissions %}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://github.com/grpc/grpc/blob/master/doc/health-checking.md
[2]: /ja/synthetics/private_locations
[3]: /ja/synthetics/cicd_testing
[4]: /ja/synthetics/search/#search
[5]: /ja/monitors/notify/#configure-notifications-and-automations
[6]: https://www.markdownguide.org/basic-syntax/
[7]: /ja/monitors/notify/?tab=is_recoveryis_alert_recovery#conditional-variables
[8]: /ja/synthetics/guide/synthetic-test-monitors
[9]: /ja/synthetics/settings/#global-variables
[10]: /ja/synthetics/api_tests/errors/#grpc-errors
[11]: /ja/account_management/rbac/
[12]: /ja/account_management/rbac#custom-roles