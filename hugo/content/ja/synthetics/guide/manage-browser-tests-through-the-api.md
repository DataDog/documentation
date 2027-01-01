---
further_reading:
- link: /api/latest/synthetics
  tag: API
  text: Synthetics API
- link: https://www.datadoghq.com/blog/private-synthetic-monitoring/
  tag: ブログ
  text: Datadog Synthetic プライベートロケーションを使用したオンプレミスアプリケーションのテスト
- link: /synthetics/browser_tests
  tag: ドキュメント
  text: ブラウザテストについて学ぶ
title: ブラウザテストをプログラムで管理する
---
## 概要 {#overview}

{{< partial name="synthetics/access-token-enforcement.html" >}}

アプリケーションをエンドツーエンドで監視することは、ユーザーの体験を理解するために不可欠です。[Datadog テストレコーダー][1] を使用すると、これらの複雑なテストワークフローの設定を簡素化できます。ただし、Synthetics リソースをプログラムで管理し、API または [Terraform][14] を使用してブラウザテストを定義したい場合もあります。

## API を使用したブラウザテストの管理 {#manage-your-browser-tests-with-the-api}

Datadog では、まず Datadog UI でブラウザテストを作成し、API を使用してテスト設定を取得することを推奨しています。

1. [ブラウザテストを作成][2]し、[レコーディングを保存][3]します。
2. [すべてのテストのリストを取得するエンドポイント][4] を使用して、すべての Synthetic Monitoring テストのリストを取得します。
3.  `type: browser` でフィルタリングし、API で管理するブラウザテストの `public_ids` を取得します。
4. [ブラウザテストを取得するエンドポイント][5]を使用して、各ブラウザテストの設定ファイルを取得します。

ブラウザテストの設定ファイルを保存して後で使用したり、それらを使用してブラウザテストをプログラムで複製、更新、削除したりできます。

## Terraform を使用したブラウザテストの管理 {#manage-your-browser-tests-with-terraform}

[Datadog Terraform プロバイダー][6] を使用すると、Terraform 設定を通じて、ブラウザテストおよび関連する Synthetics リソースをプログラムで作成および管理できます。既存のリソースを Terraform 設定に [インポート][7] したり、既存のリソースを外部の [データソース][9] として参照したりすることもできます。

### ブラウザテスト {#browser-tests}

`type` を `browser` に設定した [synthetic テストリソース][8] を使用して、Terraform 経由でブラウザテストを作成および管理できます。

### プライベートロケーション {#private-locations}

カスタムロケーションやセキュリティで保護されたロケーションから Synthetic テストを実行する必要がある場合は、[プライベートロケーションリソース][10] を使用してプライベートロケーションを作成および管理し、そこからテストを実行できます。詳細については、[プライベートロケーション][11] のページを参照します。

### グローバル変数とローカル変数 {#global-and-local-variables}

[Synthetics グローバル変数リソース][12] を使用して、テスト間で安全に共有できる Synthetics グローバル変数を作成および管理します。また、Synthetic テストリソース内で `type = "text"` を使用して [config_variable][16] のネストされたスキーマを定義することで、テスト固有の [組み込み関数を使用したローカル変数][15] を作成することもできます。

### 同時実行上限 {#concurrency-cap}

[Synthetics 同時実行上限リソース][13] を使用すると、並行して実行される Synthetic テストの数を制限できます。

## 参考情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://chrome.google.com/webstore/detail/datadog-test-recorder/kkbncfpddhdmkfmalecgnphegacgejoa
[2]: /ja/getting_started/synthetics/browser_test#create-a-browser-test
[3]: /ja/getting_started/synthetics/browser_test#create-recording
[4]: /ja/api/latest/synthetics/#get-the-list-of-all-tests
[5]: /ja/api/latest/synthetics/#get-a-browser-test
[6]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs
[7]: https://developer.hashicorp.com/terraform/cli/import
[8]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_test
[9]: https://developer.hashicorp.com/terraform/language/data-sources
[10]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_private_location
[11]: /ja/synthetics/private_locations
[12]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_global_variable
[13]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_concurrency_cap
[14]: https://www.terraform.io/
[15]: https://docs.datadoghq.com/ja/synthetics/api_tests/http_tests/?tab=requestoptions#create-local-variables
[16]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_test#nested-schema-for-config_variable