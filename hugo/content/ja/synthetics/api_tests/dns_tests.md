---
algolia:
  category: Documentation
  rank: 70
  subcategory: Synthetic API Tests
  tags:
  - dns
  - dns test
  - dns tests
aliases:
- /ja/synthetics/dns_test
- /ja/synthetics/dns_check
description: DNS レコードの解決可能性とルックアップ時間を監視
further_reading:
- link: https://www.datadoghq.com/blog/introducing-synthetic-monitoring/
  tag: ブログ
  text: Datadog Synthetic Monitoring の紹介
- link: https://www.datadoghq.com/blog/monitor-dns-with-datadog/
  tag: ブログ
  text: Datadog による DNS 監視
- link: /getting_started/synthetics/api_test
  tag: ドキュメント
  text: API テストを開始する
- link: /synthetics/private_locations
  tag: ドキュメント
  text: 内部エンドポイントの DNS 解決をテストする
- link: /synthetics/guide/synthetic-test-monitors
  tag: ドキュメント
  text: Synthetic テストモニターについて学ぶ
title: DNS テスト
---
## 概要 {#overview}

DNS テストを使用すると、任意のネームサーバーを使用して、DNS レコードの解決可能性とルックアップ時間をプロアクティブに監視できます。解決が予期せず遅い場合や、DNS サーバーが予期しない A、AAAA、CNAME、TXT、または MX エントリで応答した場合、Datadog は障害の詳細を含むアラートを送信するため、問題の根本原因を迅速に特定して修正できます。

DNS テストは、ネットワークの外部または内部のどちらからテストを実行するかに応じて、[管理対象](#select-locations)ロケーションと[プライベートロケーション][1]の両方から実行できます。DNS テストは、スケジュール実行、オンデマンド実行、または [CI/CD パイプライン][2]内で直接実行できます。

## 構成 {#configuration}

以下のいずれかのオプションを使用してテストを作成できます。

- **テンプレートからテストを作成**: 
   
     1. 事前入力されたテンプレートのいずれかにカーソルを合わせ、{{< ui >}}View Template{{< /ui >}}をクリックします。これによりサイドパネルが開き、{{< ui >}}Test Details{{< /ui >}}、{{< ui >}}Request Details{{< /ui >}}、{{< ui >}}Assertions{{< /ui >}}、{{< ui >}}Alert Conditions{{< /ui >}}、{{< ui >}}Monitor Settings{{< /ui >}}を含む、事前入力された構成情報が表示されます。
     2. {{< ui >}}\+ Create Test{{< /ui >}}をクリックして{{< ui >}}Define Request{{< /ui >}}ページを開くと、事前入力された構成オプションを確認および編集できます。表示されているフィールドは、テストをゼロから作成する場合に使用できるものと同一です。
     3. {{< ui >}}Save Details{{< /ui >}}をクリックして、API テストを送信します。<br /><br>

        {{< img src="getting_started/synthetics/synthetics_templates_api_video.mp4" alt="テンプレートを使用した Synthetics API テストランディングページの動画" video="true" >}}

- **テストをゼロから構築する**: 

   1. テストをゼロから構築するには、{{< ui >}}\+ Start from scratch{{< /ui >}}テンプレートをクリックし、DNS リクエストタイプを選択します。
   1. テストでクエリを実行する{{< ui >}}Domain{{< /ui >}}を指定します。例: `www.example.com`。
   1. 使用する{{< ui >}}DNS Server{{< /ui >}}を指定します (オプション)。ドメイン名または IP アドレスを指定できます。指定しない場合、DNS テストは `8.8.8.8` を使用して名前解決を行い、`1.1.1.1` と内部 AWS DNS サーバーにフォールバックします。
   1. DNS サーバーの{{< ui >}}Port{{< /ui >}}を指定します (オプション)。指定しない場合、DNS サーバーのポート番号はデフォルトで 53 になります。
   1. テストがタイムアウトするまでの時間を秒単位で指定します (オプション)。
   1. {{< ui >}}Name{{< /ui >}}DNS テストを設定します。
   1. 環境{{< ui >}}Tags{{< /ui >}}とその他のタグを DNS テストに追加します。これらのタグを使用して、[Synthetic Monitoring & Continuous Testing ページ][3]で Synthetic テストをフィルタリングできます。
   1. {{< ui >}}Test Domain{{< /ui >}}をクリックして、リクエスト設定を試します。画面の右側にレスポンスのプレビューが表示されます。<br /><br>

   {{< img src="synthetics/api_tests/synthetics_dns_test_domain.png" alt="DNS クエリの定義" style="width:90%;" >}}
   
   1. {{< ui >}}Save Test{{< /ui >}}をクリックして、API テストを送信します。

### スニペット{#snippets}

{{% synthetics-api-tests-snippets %}}

### アサーションの定義{#define-assertions}

アサーションは、期待されるテスト結果を定義するものです。{{< ui >}}Test URL{{< /ui >}}をクリックすると、`response time`および利用可能なレコードに対する基本的なアサーションが追加されます。監視用のテストには、少なくとも1つのアサーションを定義する必要があります。

| タイプ                | レコードタイプ                                                     | 演算子                                           | 値のタイプ                 |
|---------------------|-----------------------------------------------------------------|----------------------------------------------------|----------------------------|
| レスポンス時間       |                                                                 | `is less than`                                     | _整数 (ms)_             |
| 利用可能なすべてのレコード        | タイプ A、タイプ AAAA、タイプ CNAME、タイプ MX、タイプ NS、タイプ TXT | `is`、`contains`、<br> `matches`、`does not match` | _文字列_ <br> _[正規表現][4]_ |
| 少なくとも 1 つのレコード | タイプ A、タイプ AAAA、タイプ CNAME、タイプ MX、タイプ NS、タイプ TXT | `is`、`contains`、<br> `matches`、`does not match` | _文字列_ <br> _[正規表現][4]_ |

**注**: SOA レコードは Synthetic テストではテストできません。

{{< ui >}}New Assertion{{< /ui >}}をクリックするか、レスポンスプレビューを直接クリックすると、API テスト 1 件につき最大 20 個のアサーションを作成できます:

{{< img src="synthetics/api_tests/assertions_dns.png" alt="DNS テストの成功または失敗を判定するアサーションの定義" style="width:90%;" >}}

アサーションで`OR`ロジックを実行するには、`matches regex`比較演算子を使用して、`(0|100)`のように同じアサーションタイプに対して複数の期待値を持つ正規表現を定義します。「利用可能なすべてのレコード」または「少なくとも 1 つのレコード」のアサーション値が 0 または 100 の場合、テスト結果は成功となります。

テストにレスポンスボディに関するアサーションが含まれていない場合、ボディのペイロードは破棄され、Synthetics Workerによって設定されたタイムアウト制限内でリクエストの関連するレスポンス時間が返されます。

テストにレスポンスボディに関するアサーションが含まれており、タイムアウト制限に達した場合、`Assertions on the body/response cannot be run beyond this limit`エラーが表示されます。

### ロケーションの選択{#select-locations}

DNS テストを実行する{{< ui >}}Locations{{< /ui >}}を選択します。DNS テストは、パブリックドメインとプライベートドメインのどちらを監視するかに応じて、管理対象ロケーションと[プライベートロケーション][1]の両方から実行できます。

{{% managed-locations %}}

### テスト頻度の指定{#specify-test-frequency}

DNS テストは次の方法で実行できます: 

* **スケジュールに基づいて**、最も重要なサービスをユーザーが常に利用できるようにします。Datadog で DNS テストを実行する頻度を選択します。
* [**CI/CD パイプライン内**][2]。
* **オンデマンド**で、チームにとって最も適切なタイミングでテストを実行します。

{{% synthetics-alerting-monitoring %}}

{{% synthetics-downtimes %}}

{{% synthetics-variables %}}

### 変数の使用{#use-variables}

[{{< ui >}}Settings{{< /ui >}}ページで定義されたグローバル変数][9]は、DNS テストの URL、詳細オプション、およびアサーションで使用できます。

変数の一覧を表示するには、目的のフィールドに `{{` と入力します。

## テストの失敗{#test-failure}

テストは、1 つ以上のアサーションを満たさない場合、またはリクエストが途中で失敗した場合に`FAILED`と見なされます。場合によっては、エンドポイントに対してアサーションをテストすることなくテストが失敗することがあります。

DNS エラーコードの完全なリストについては、[API テストのエラー][12]を参照します。

## 権限{#permissions}

デフォルトでは、[Datadog Admin および Datadog Standard ロール][10]を持つユーザーのみが、Synthetic DNS テストの作成、編集、削除を行えます。Synthetic DNS テストを作成、編集、削除する権限を取得するには、ユーザーをこれら 2 つの[デフォルトロール][10]のいずれかにアップグレードします。

[カスタムロール機能][11]を使用している場合は、`synthetics_read`と`synthetics_write`の権限を含むカスタムロールにユーザーを追加します。

### アクセス制限{#restrict-access}

{{% synthetics_grace_permissions %}}

## 参考資料{#further-reading}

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
[10]: /ja/account_management/rbac/
[11]: /ja/account_management/rbac#custom-roles
[12]: /ja/synthetics/api_tests/errors/