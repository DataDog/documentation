---
description: 主要サービスにおける複雑なトランザクションを監視するために、リクエストをチェーンします。
further_reading:
- link: https://www.datadoghq.com/blog/monitor-apis-with-datadog/
  tag: ブログ
  text: Datadog マルチステップ API テストでワークフローを監視する
- link: /synthetics/guide/version_history/
  tag: ガイド
  text: Synthetic Monitoring のバージョン履歴
- link: /synthetics/private_locations
  tag: ドキュメント
  text: 内部エンドポイントでマルチステップ API テストを実行する
- link: /synthetics/guide/synthetic-test-monitors
  tag: ドキュメント
  text: Synthetic テストモニターについて学ぶ
- link: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_test
  tag: 外部サイト
  text: Terraform を使用して Synthetic マルチステップ API テストを作成および管理する
- link: /synthetics/guide/export-tests-to-terraform
  tag: ガイド
  text: Synthetic API テストを Terraform にエクスポートする
- link: https://learn.datadoghq.com/courses/getting-started-with-synthetic-browser-testing
  tag: ラーニングセンター
  text: Synthetic Monitoring およびブラウザテストの開始方法
title: マルチステップ API テスト
---
## 概要 {#overview}

マルチステップ API テストでは、複数の [API テスト][1] を一度に連結することで、主要サービスにおける複雑な一連の操作をいつでもどこからでも実行できる状態にあるか、事前に監視して確認できます。サービスに対して単一のリクエストを実行する場合は、[API テスト][1] を使用します。

以下のことが可能です。

* 認証が必要な API エンドポイント(トークン経由など)に対して HTTP リクエストを実行する
* API レベルで主要なビジネストランザクションを監視する
* モバイルアプリケーションのエンドツーエンドのジャーニーをシミュレートする

{{< img src="synthetics/multistep_tests/multistep_test_steps.png" alt="マルチステップ API テストにおける複数のテストステップ" style="width:90%;" >}}

いずれかのサービスの応答が遅くなったり、予期しない応答(レスポンスボディやステータスコードなど)を返したりした場合、テストで [**チームにアラートを送信**][2] したり、[**CI パイプラインをブロック**][3] したり、さらには [**不具合のあるデプロイをロールバック**][3] したりできます。

マルチステップ API テストは、Datadog が [管理](#select-locations) するロケーションと [プライベートロケーション][4] から実行できるため、外部と内部の両方で **システム全体をカバー** できます。

## 構成 {#configuration}

### テストに名前とタグを付ける {#name-and-tag-your-test}

1. マルチステップ API テストに名前を付けます。
2. マルチステップ API テストに `env` やその他のタグを追加します。これらのタグを使用して、[Synthetic Monitoring & Continuous Testing page][5] で Synthetic テストをフィルタリングできます。

### ロケーションを選択 {#select-locations}

マルチステップ API テストの {{< ui >}}Locations{{< /ui >}} を選択します。マルチステップ API テストは、ネットワークの外部と内部のどちらからテストを実行するかに応じて、マネージドロケーションと [プライベートロケーション][4] のいずれからも実行できます。

{{% managed-locations %}} 

### ステップを定義 {#define-steps}

API リクエストステップを作成するには、{{< ui >}}Create Your First Step{{< /ui >}} をクリックします。

{{< img src="synthetics/api_tests/ms_create_request.png" alt="マルチステップ API テストのリクエストを作成" style="width:90%;" >}}

デフォルトでは、最大 10 個のテストステップを作成できます。この制限を増やすには、<a href="https://docs.datadoghq.com/help/">Datadog Support</a> にお問い合わせください。

#### リクエストを定義 {#define-the-request}

ステップに [1. **Name**] (名前)を付けます。
2. リクエストタイプを選択します: 
   
   {{< tabs >}}
   {{% tab "HTTP" %}}

   HTTP リクエストを作成し、動作チェックやヘルスチェックのアサーションを追加する方法については、[HTTP テストのドキュメント][101] を参照します。マルチステップ API テストでは、アサーションは任意です。

   [101]: /synthetics/api_tests/http_tests/

   {{% /tab %}}
   {{% tab "gRPC" %}}

   gRPC リクエストを作成し、動作チェックやヘルスチェックのアサーションを追加する方法については、[gRPC テストのドキュメント][102] を参照します。マルチステップ API テストでは、アサーションは任意です。

   [102]: /synthetics/api_tests/grpc_tests/

   {{% /tab %}}

   {{% tab "SSL" %}}

   SSL リクエストを作成し、動作チェックやヘルスチェックのアサーションを追加する方法については、[SSL テストのドキュメント][103] を参照します。マルチステップ API テストでは、アサーションは任意です。

   [103]: /synthetics/api_tests/ssl_tests/

   {{% /tab %}}

   {{% tab "DNS" %}}

   DNS リクエストを作成し、動作チェックやヘルスチェックのアサーションを追加する方法については、[DNS テストのドキュメント][104] を参照します。マルチステップ API テストでは、アサーションは任意です。

   [104]: /synthetics/api_tests/dns_tests/

   {{% /tab %}}

   {{% tab "WebSocket" %}}

   WebSocket リクエストを作成し、動作チェックやヘルスチェックのアサーションを追加する方法については、[WebSocket テストのドキュメント][105] を参照します。マルチステップ API テストでは、アサーションは任意です。

   [105]: /synthetics/api_tests/websocket_tests/

   {{% /tab %}}

   {{% tab "TCP" %}}

   TCP リクエストを作成し、動作チェックやヘルスチェックのアサーションを追加する方法については、[TCP テストのドキュメント][106] を参照します。マルチステップ API テストでは、アサーションは任意です。

   [106]: /synthetics/api_tests/tcp_tests/

   {{% /tab %}}

   {{% tab "UDP" %}}

   UDP リクエストを作成し、動作チェックやヘルスチェックのアサーションを追加する方法については、[UDP テストのドキュメント][107] を参照します。マルチステップ API テストでは、アサーションは任意です。

   [107]: /synthetics/api_tests/udp_tests/

   {{% /tab %}}

   {{% tab "ICMP" %}}

   ICMP リクエストを作成し、動作チェックやヘルスチェックのアサーションを追加する方法については、[ICMP テストのドキュメント][108] を参照します。マルチステップ API テストでは、アサーションは任意です。

   [108]: /synthetics/api_tests/icmp_tests/

   {{% /tab %}}

   {{< /tabs >}}

### 実行設定を追加 {#add-execution-settings}

{{< ui >}}Execution Settings{{< /ui >}}の下には、以下のオプションがあります。

#### ステップの成功: {#step-success}

[{{< ui >}}If step succeeds, continue to next step{{< /ui >}}] をクリックすると、ステップの成功後にテストが後続のステップに進みます。 

{{< img src="synthetics/multistep_tests/multistep_test_success.png" alt="ステップの成功時に次のステップへ進むオプションを示す実行設定のスクリーンショット" style="width:90%;" >}}

[{{< ui >}}If step succeeds, exit test and mark it as passed{{< /ui >}}] をクリックすると、ステップの正常終了後にテストが終了します。これにより、不要なステップの実行を防ぎ、テストが失敗としてマークされるのを回避します。

{{< img src="synthetics/multistep_tests/multistep_execution_settings.png" alt="ステップの成功時にテストを終了して合格とするオプションを示す実行設定のスクリーンショット" style="width:90%;" >}}

#### ステップの失敗 {#step-failure}

ステップの失敗後も後続のステップに進むには、[{{< ui >}}If step fails, continue to next step{{< /ui >}}] をクリックします。このオプションを選択すると、[{{< ui >}}and mark test as{{< /ui >}}] メニューが表示されます。このステップが失敗したときにテストを失敗させるには、[{{< ui >}}failed{{< /ui >}}] (デフォルトで選択)のままにします。このステップが失敗してもテストを失敗させないようにするには、[{{< ui >}}passed{{< /ui >}}] を選択します。

失敗したステップの後も継続することは、後続のステップを進めたい場合のクリーンアップタスクに役立ちます。例えば、テストでリソースを作成し、そのリソースに対していくつかの操作を実行してから削除します。

中間ステップのいずれかが失敗した場合に備えて、すべての中間ステップでこの設定を有効にしておくと、テストの最後にリソースが確実に削除され、誤検知が発生するのを防ぐことができます。

エンドポイントが期待どおりに応答しない場合、テストはアラートを生成します。テストが失敗した場合、Y ms 後に X 回リトライするように設定できます。アラートの感度に合わせてリトライ間隔をカスタマイズします。

{{< img src="synthetics/multistep_tests/step_failure.png" alt="ステップの失敗を示す実行設定のスクリーンショット" style="width:90%;" >}}

#### レスポンスから変数を抽出する {#extract-variables-from-the-response}

オプションとして、API リクエストのレスポンスヘッダーまたは本文を解析することで、レスポンスから変数を抽出できます。変数の値は、API リクエストステップが実行されるたびに更新されます。

変数の解析を開始するには、[{{< ui >}}Extract a variable from response content{{< /ui >}}] をクリックします: 

1. [{{< ui >}}Variable Name{{< /ui >}}] を入力します。変数名には、大文字、数字、アンダースコアのみを使用でき、3 文字以上である必要があります。
2. 変数をレスポンスヘッダーから抽出するか、レスポンス本文から抽出するかを決定します。

   * [{{< ui >}}response header{{< /ui >}}] から値を抽出します: API リクエストのレスポンスヘッダー全体を変数の値として使用するか、[`regex`][8] で解析します。
   * [{{< ui >}}response body{{< /ui >}}] から値を抽出します: API リクエストのレスポンス本文全体を変数の値として使用するか、[`regex`][8]、[`JSONPath`][6]、または [`XPath`][7] で解析します。

{{< img src="synthetics/api_tests/ms_extract_variable.png" alt="マルチステップ API テストで API リクエストから変数を抽出する" style="width:90%;" >}}

テストステップごとに最大 10 個の変数を抽出できます。作成された変数は、マルチステップ API(アプリケーションプログラミングインターフェース) テストの以降のステップで使用できます。詳細については、[変数の使用](#use-variables)を参照してください。

### テスト頻度の指定{#specify-test-frequency}

マルチステップAPIテストは以下のように実行できます。

* **スケジュールに基づいて**、最も重要なエンドポイントにユーザーが常にアクセスできるようにします。Datadog がマルチステップ API テストを実行する頻度を選択します。
* [**CI/CD パイプライン内で**][3] 実行することで、不具合のあるコードが顧客体験に影響を与える心配なくリリースできます。
* **オンデマンドで**、チームにとって最も適切なタイミングでテストを実行します。

{{% synthetics-alerting-monitoring %}}

{{% synthetics-downtimes %}}

{{% synthetics-variables %}}

### 変数の抽出{#extract-variables}

ローカル変数の作成に加え、マルチステップ API テストの [任意のステップから変数を抽出](#extract-variables-from-the-response)し、[その値を後続のステップに再投入](#use-variables)できます。

### 変数の使用{#use-variables}

[{{< ui >}}Settings{{< /ui >}}で定義されたグローバル変数][13]と [ローカルで定義された変数](#create-local-variables)は、API テストの URL、詳細オプション、アサーションで使用できます。

変数の一覧を表示するには、`{{` を目的のフィールドに入力します。

{{< img src="synthetics/api_tests/use_variable.mp4" alt="マルチステップ API テストでの変数の使用" video="true" width="90%" >}}

### サブテスト {#subtests}

マルチステップ API テストはサブテストをサポートしており、既存のマルチステップ API テストを再利用したり、ステップを再利用可能なコンポーネントとして抽出したりできます。サブテストは最大 2 レベルまでネストできます。

サブテストのステップには 60 秒の制限があります。待機ステップを含むサブテスト内の各ステップの実行時間の合計が 60 秒を超えると、サブテストステップはタイムアウトします。これは、サブテストが単独のテストとして成功する場合でも発生する可能性があります。

- **再試行**: サブテストのステップを再試行するたびに、新たに 60 秒が与えられます。
- **プライベートロケーション**: `apiRequestMaxTimeout` の設定で、この制限をミリ秒単位で制御します (デフォルト: `60000`)。プライベートロケーション設定ページの[高度な設定][20]セクションを参照してください。

60 秒を超えるフローを実行するには、フローを複数のサブテストステップに分割するか、そのステップを親テストに直接追加します。

既存のマルチステップ API テストをサブテストとして使用するには、[{{< ui >}}Subtest{{< /ui >}}] をクリックし、{{< ui >}}From Existing Test{{< /ui >}} タブに移動して、ドロップダウンメニューからマルチステップ API テストを選択します。

現在のマルチステップ API テストのステップをサブテストに変換するには、{{< ui >}}Extract From Steps{{< /ui >}} タブをクリックし、抽出する記録済みステップを選択して、[{{< ui >}}Convert to Subtest{{< /ui >}}] をクリックします。

{{< img src="synthetics/multistep_tests/subtest.png" alt="マルチステップ API テストにサブテストを追加するための UI" width="60%" >}}

マルチステップ API テストでサブテスト変数を上書きするには、親テストで同じ名前を使用して変数を定義します。変数は常に、最初に割り当てられた値を使用します。

サブテストを個別に実行する必要がない場合は、一時停止できます。その場合もマルチステップ API テストの一部として実行されますが、単独では実行されません。

**注:**サブテストとして追加できるのはマルチステップ API テストのみです。[API テスト][1]をサブテストとして使用することはサポートされていません。

## テストの失敗 {#test-failure}

ステップが1つまたは複数のアサーションを満たさない場合、あるいはステップのリクエストが完了前に失敗した場合、テストは`FAILED`とみなされます。ステップの{{< ui >}}and mark test as{{< /ui >}}オプションが{{< ui >}}passed{{< /ui >}}に設定されている場合、ステップが失敗してもテストは失敗しません。詳細については、[ステップの失敗](#step-failure)セクションを参照してください。場合によっては、エンドポイントに対してアサーションをチェックする前にテストが失敗することがあります。原因としては、以下が挙げられます。

`CONNREFUSED`
: 接続先のマシンが接続を拒否したため、接続を確立できませんでした。

`CONNRESET`
: リモートサーバーによって接続が突然切断されました。考えられる原因には、Web サーバーが応答中にエラーを起こしたりクラッシュしたりしたこと、あるいは Web サーバーとの接続が失われたことなどがあります。

`DNS`
: テスト URL の DNS エントリが見つかりませんでした。考えられる原因には、テスト URL の設定ミスや、DNS エントリの設定誤りなどがあります。

`INVALID_REQUEST`
: テストの設定が無効です (例: URL のタイプミス)。

`SSL`
: SSL 接続を確立できませんでした。[詳細については、専用のエラーページを参照してください][14]。

`TIMEOUT`
: リクエストを適切な時間内に完了できませんでした。`TIMEOUT`には次の2種類があります。
  - `TIMEOUT: The request couldn't be completed in a reasonable time.` は、リクエストの所要時間がテストで定義されたタイムアウト (デフォルトは 60 秒) に達したことを示します。
  各リクエストについて、ネットワークウォーターフォールには完了したステージのみが表示されます。例えば、`Total response time` のみが表示されている場合、DNS 解決中にタイムアウトが発生したことを意味します。
  - `TIMEOUT: Overall test execution couldn't be completed in a reasonable time.` は、リクエストとアサーションの所要時間が上限 (30 分) に達したことを示します。

その他の API テストエラーコードの完全なリストについては、[API テストエラー][19]を参照してください。

## 権限 {#permissions}

デフォルトでは、[Datadog Admin および Datadog Standard ロール][16]を持つユーザーのみが、Synthetic マルチステップ API テストの作成、編集、削除を行えます。Synthetic マルチステップ API テストの作成、編集、削除のアクセス権を取得するには、ユーザーをこれら 2 つの[デフォルトロール][16]のいずれかにアップグレードします。

[カスタムロール機能][17]を使用している場合は、Synthetic Monitoring の `synthetics_read` および `synthetics_write` 権限を含むカスタムロールにユーザーを追加します。

### アクセスの制限 {#restrict-access}

{{% synthetics_grace_permissions %}}

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/synthetics/api_tests/
[2]: /ja/synthetics/api_tests/http_tests?tab=requestoptions#configure-the-test-monitor
[3]: /ja/synthetics/cicd_integrations
[4]: /ja/synthetics/private_locations
[5]: /ja/synthetics/search/#search-for-tests
[6]: https://restfulapi.net/json-jsonpath/
[7]: https://www.w3schools.com/xml/xpath_syntax.asp
[8]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions
[9]: /ja/monitors/notify/?tab=is_alert#configure-notifications-and-automations
[10]: http://daringfireball.net/projects/markdown/syntax
[11]: /ja/monitors/notify/variables/?tab=is_alert#conditional-variables
[12]: /ja/monitors/types/synthetic_monitoring/
[13]: /ja/synthetics/settings/#global-variables
[14]: /ja/synthetics/api_tests/errors/#ssl-errors
[15]: /ja/synthetics/api_tests/grpc_tests?tab=unarycall#test-failure
[16]: /ja/account_management/rbac/
[17]: /ja/account_management/rbac#custom-roles
[19]: /ja/synthetics/api_tests/errors/
[20]: /ja/synthetics/platform/private_locations/configuration/#advanced-configuration