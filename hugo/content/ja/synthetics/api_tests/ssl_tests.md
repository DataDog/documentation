---
algolia:
  category: Documentation
  rank: 70
  subcategory: Synthetic API Tests
  tags:
  - ssl
  - ssl test
  - ssl tests
aliases:
- /ja/synthetics/ssl_test
- /ja/synthetics/ssl_check
description: 世界中のロケーションから SSL 証明書を監視
further_reading:
- link: https://www.datadoghq.com/blog/introducing-synthetic-monitoring/
  tag: ブログ
  text: Datadog Synthetic Monitoring の紹介
- link: /getting_started/synthetics/api_test
  tag: ドキュメント
  text: API テストの開始
- link: /synthetics/private_locations
  tag: ドキュメント
  text: 内部ホストでの SSL テストの実行
- link: /synthetics/guide/synthetic-test-monitors
  tag: ドキュメント
  text: Synthetic テストモニターの概要
title: SSL テスト
---
## 概要 {#overview}

SSL テストでは、SSL/TLS 証明書の有効性と有効期限をプロアクティブに監視し、主要なサービスとユーザー間の安全な接続を確保できます。証明書の有効期限が近づいている場合や侵害された場合、Datadog は障害の詳細を含むアラートを送信するため、問題の根本原因を特定して修正できます。

SSL テストは、ネットワークの外側と内側のどちらからテストを実行するかに応じて、[管理対象](#select-locations)ロケーションと [プライベートロケーション][1] のどちらからでも実行できます。SSL テストは、スケジュール実行、オンデマンド実行、または [CI/CD パイプライン][2] 内での直接実行が可能です。

## 構成 {#configuration}

以下のいずれかのオプションを使用してテストを作成できます。

- **テンプレートからテストを作成**:
   
     1. 事前入力されたテンプレートのいずれかにカーソルを合わせ、{{< ui >}}View Template{{< /ui >}}をクリックします。これによりサイドパネルが開き、テストの詳細、リクエストの詳細、アサーション、アラート条件、モニター設定など、事前入力された構成情報が表示されます。
     2. {{< ui >}}\+ Create Test{{< /ui >}}をクリックして{{< ui >}}Define Request{{< /ui >}}ページを開くと、事前入力された構成オプションを確認および編集できます。表示されるフィールドは、ゼロからテストを作成する場合に使用できるものと同じです。
     3. {{< ui >}}Save Details{{< /ui >}}をクリックして、API テストを送信します。<br /><br>
        {{< img src="getting_started/synthetics/synthetics_templates_api_video.mp4" alt="テンプレート付き Synthetics API テストランディングページの動画" video="true" >}}

- **テストをゼロから作成する**:

   1. テストをゼロから作成するには、{{< ui >}}\+ Start from scratch{{< /ui >}}テンプレートをクリックし、SSL リクエストタイプを選択します。
   1. テストを実行する{{< ui >}}Host{{< /ui >}}と{{< ui >}}Port{{< /ui >}}を指定します。デフォルトの SSL ポートは `443` です。
   1. テストに {{< ui >}}Advanced Options{{< /ui >}} (オプション) を追加します:
      * {{< ui >}}Accept self-signed certificates{{< /ui >}}: 自己署名証明書に関連するサーバーエラーをバイパスします。
      * {{< ui >}}Fail on revoked certificate in stapled OCSP{{< /ui >}}: OCSP ステープリングによって証明書が失効済みと判定された場合、テストを失敗とします。
      * {{< ui >}}Fail on incomplete certificate chain{{< /ui >}}: AIA フェッチを無効にするため、サーバーの証明書チェーンに中間証明書が不足している場合はテストが失敗します。
      * {{< ui >}}Timeout{{< /ui >}}: テストがタイムアウトするまでの時間を秒単位で指定します。
      * {{< ui >}}Server Name{{< /ui >}}: TLS ハンドシェイクを開始するサーバーを指定し、同じ IP アドレスと TCP ポート番号でサーバーが複数の証明書のいずれかを提示できるようにします。デフォルトでは、このパラメータには {{< ui >}}Host{{< /ui >}} の値が入力されます。
      * {{< ui >}}Client certificate{{< /ui >}}: クライアント証明書 (`.crt`) と関連する秘密鍵 (`.key`) を `PEM` 形式でアップロードし、mTLS で認証します。
   
      `openssl` ライブラリを使用して、証明書を変換できます。たとえば、`PKCS12` 証明書を `PEM` 形式の秘密鍵と証明書に変換します。

      ```
      openssl pkcs12 -in <CERT>.p12 -out <CERT_KEY>.key -nodes -nocerts
      openssl pkcs12 -in <CERT>.p12 -out <CERT>.cert -nokeys
      ```

   1. {{< ui >}}Name{{< /ui >}} SSL テスト。

   1. 環境{{< ui >}}Tags{{< /ui >}}タグやその他のタグを SSL テストに追加します。これらのタグを使用して、[Synthetic Monitoring & Continuous Testing ページ][3] で Synthetic テストをフィルタリングできます。
   1. {{< ui >}}Test Certificate{{< /ui >}}をクリックして、リクエスト設定を試します。画面の右側にレスポンスのプレビューが表示されます。<br /><br>

      {{< img src="synthetics/api_tests/synthetics_ssl_test_cert.png" alt="SSL リクエストの定義" style="width:90%;" >}}

   1. {{< ui >}}Save Test{{< /ui >}}をクリックして、API テストを送信します。

   

### スニペット {#snippets}

{{% synthetics-api-tests-snippets %}}

### アサーションを定義する {#define-assertions}

アサーションは、期待されるテスト結果を定義するものです。{{< ui >}}Test URL{{< /ui >}}をクリックすると、取得されたレスポンスに基づいて、証明書の有効性、有効期限、TLS バージョン、および `response time` に関する基本的なアサーションが追加されます。テストを監視するには、少なくとも 1 つのアサーションを定義する必要があります。

| タイプ                  | 演算子                                                                               | 値のタイプ                 |
|-----------------------|----------------------------------------------------------------------------------------|----------------------------|
| 証明書           | `expires in more than`、`expires in less than`                                         | _整数 (日数)_ |
| プロパティ              | `contains`、`does not contain`、`is`、`is not`、<br> `matches`、`does not match`       | _文字列_ <br> _[正規表現][4]_ |
| 応答時間| `is less than`                                                                         | _整数 (ms)_             |
| 最大 TLS バージョン| `is less than`、`is less than or equal`、`is`、`is more than`、`is more than or equal` | _10 進数_                  |
| 最小 TLS バージョン| `is more than`、`is more than or equal`                                                | _10 進数_                  |

SSL テストは TLS 1.2 または TLS 1.3 で接続するため、サーバーはこれらのバージョンの少なくとも 1 つをサポートしている必要があります。`minimum TLS version` アサーションは、サーバーが受け入れるこれら 2 つのバージョンのうち、低い方をチェックします。SSL テストでは、TLS 1.0 または TLS 1.1 はテストされません。

{{< ui >}}New Assertion{{< /ui >}} をクリックするか、レスポンスのプレビューを直接クリックすることで、API テストごとに最大 20 個のアサーションを作成できます:

{{< img src="synthetics/api_tests/assertions_ssl.png" alt="SSL テストの成功または失敗を判定するためのアサーションの定義" style="width:90%;" >}}

アサーションで `OR` ロジックを実行するには、`matches regex` または `does not match regex` 比較演算子を使用して、`(0|100)` のように同じアサーションタイプに対して複数の期待値を持つ正規表現を定義します。プロパティアサーションの値が 0 または 100 の場合、テスト結果は成功となります。

テストにレスポンスボディに対するアサーションが含まれていない場合、ボディペイロードは破棄され、Synthetics Worker によって設定されたタイムアウト制限内でリクエストに関連付けられた応答時間が返されます。

テストにレスポンスボディに対するアサーションが含まれており、タイムアウト制限に達した場合、`Assertions on the body/response cannot be run beyond this limit` エラーが表示されます。

### ロケーションを選択 {#select-locations}

SSL テストを実行する {{< ui >}}Locations{{< /ui >}} を選択します。SSL テストは、ネットワークの外部と内部のどちらから証明書を監視するかに応じて、管理対象ロケーションと [プライベートロケーション][1] のどちらからでも実行できます。

{{% managed-locations %}}

### テスト頻度を指定 {#specify-test-frequency}

SSL テストは以下の方法で実行できます:

* **スケジュールに従って**実行し、SSL/TLS 証明書が常に有効で、主要サービスのユーザーに安全な接続が確保されていることを確認します。Datadog で SSL テストを実行する頻度を選択します。
* [**CI/CD パイプライン内**][2]。
* **オンデマンド**：チームにとって最も適切なタイミングでテストを実行します。

{{% synthetics-alerting-monitoring %}}

{{% synthetics-downtimes %}}

{{% synthetics-variables %}}

### 変数を使用する {#use-variables}

SSL テストの URL、詳細オプション、およびアサーションでは、[{{< ui >}}Settings{{< /ui >}}ページで定義されたグローバル変数][9] を使用できます。

変数の一覧を表示するには、目的のフィールドに `{{` と入力します。

## テストの失敗 {#test-failure}

1 つ以上のアサーションが満たされない場合、またはリクエストが途中で失敗した場合、テストは `FAILED` とみなされます。場合によっては、エンドポイントに対してアサーションをテストすることなくテストが失敗することがあります。

SSL (セキュアソケットレイヤー) エラーコードの完全なリストについては、[API (アプリケーションプログラミングインターフェース) テストエラー][10]を参照します。

## 権限 {#permissions}

デフォルトでは、[Datadog Admin と Datadog Standard のロール][11]を持つユーザーのみが、Synthetic SSL テストを作成、編集、削除できます。Synthetic SSL テストの作成、編集、削除の権限を得るには、ユーザーをこれら 2 つの[デフォルトロール][11]のいずれかにアップグレードします。

[カスタムロール機能][12]を使用している場合は、`synthetics_read` と `synthetics_write` の権限を含むいずれかのカスタムロールにユーザーを追加します。

### アクセス制限 {#restrict-access}

{{% synthetics_grace_permissions %}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/synthetics/private_locations
[2]: /ja/synthetics/cicd_integrations
[3]: /ja/synthetics/search/#search
[4]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions
[5]: /ja/monitors/notify/#configure-notifications-and-automations
[6]: https://www.markdownguide.org/basic-syntax/
[7]: /ja/monitors/notify/?tab=is_recoveryis_alert_recovery#conditional-variables
[8]: /ja/synthetics/guide/synthetic-test-monitors
[9]: /ja/synthetics/settings/#global-variables
[10]: /ja/synthetics/api_tests/errors/
[11]: /ja/account_management/rbac/
[12]: /ja/account_management/rbac#custom-roles