---
aliases:
- /ja/mobile_testing
- /ja/mobile_app_testing
- /ja/mobile_app_testing/mobile_app_tests/
cascade:
  algolia:
    tags:
    - mobile_testing
description: インテリジェントで自己メンテナンス可能なモバイルテストを作成し、モバイルアプリケーションの最も重要な機能が正常に動作していることを実機から確認します。
further_reading:
- link: /synthetics/mobile_app_testing/
  tag: ドキュメント
  text: Synthetic モバイルアプリテストの作成方法を学ぶ
- link: /synthetics/mobile_app_testing/settings
  tag: ドキュメント
  text: iOS または Android モバイルアプリケーションのアップロード方法を学ぶ
- link: /continuous_testing/
  tag: ドキュメント
  text: 継続的テストと CI/CD について学ぶ
- link: /synthetics/guide/version_history/
  tag: ガイド
  text: Synthetic Monitoring のバージョン履歴
- link: /synthetics/guide/mobile-test-auth-tokens/
  tag: ガイド
  text: モバイルアプリケーションテストでの認証トークンの挿入と自動更新
- link: https://www.datadoghq.com/blog/simplifying-troubleshooting-with-synthetic-monitoring
  tag: ブログ
  text: Datadog Synthetic Monitoring によるユーザージャーニー全体のトラブルシューティングの簡素化
- link: https://www.datadoghq.com/blog/test-creation-best-practices/
  tag: ブログ
  text: エンドツーエンドテスト作成のベストプラクティス
- link: https://www.datadoghq.com/blog/mobile-apps-synthetic-tests/
  tag: ブログ
  text: モバイルアプリ向けの信頼性が高く正確な Synthetic テストを構築する方法
- link: /api/latest/synthetics/#create-or-clone-a-test
  tag: API
  text: Synthetics API
title: モバイルアプリケーションのテストと監視
---
## 概要 {#overview}

実機を使用して Android および iOS アプリケーションの主要なビジネスフローをテストおよび監視できます。
Datadog はこれらのテストを実機で実行し、主要なアプリケーションワークフローを実際の動作に即してステップごとに示す情報、各ステップのスクリーンショット、詳細な合否結果を提供するため、チームは何が問題だったかを迅速に把握できます。
モバイルアプリテストは、スケジュール実行、オンデマンド実行、または [CI/CD パイプライン][1]内で直接実行できます。

テスト対象のアプリケーション内で [RUM SDK][15] が使用されている場合は、オプションで Synthetic モバイルテストデータを RUM モバイルデータとリンクさせることができます。

Datadog でモバイルアプリのテストを作成するには、[{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}New Test{{< /ui >}}][12] に移動して {{< ui >}}Mobile Application Test{{< /ui >}} を選択します。

## 構成 {#configuration}

以下のいずれかのオプションを使用してテストを作成できます。

### テンプレートからのテスト作成 {#create-a-test-from-a-template}

  1. あらかじめ用意されたテンプレートのいずれかにカーソルを合わせ、{{< ui >}}View Template{{< /ui >}} をクリックします。これによりサイドパネルが開き、テストの詳細、リクエストの詳細、アラート条件、ステップなどの事前入力された構成情報が表示されます。
  2. {{< ui >}}\+ Create Test{{< /ui >}} をクリックして構成ページを開き、事前入力された構成オプションを確認および編集します。表示されるフィールドは、ゼロからテストを作成する場合に使用できるものと同じです。
  3. 右上隅の {{< ui >}}Save & Quit{{< /ui >}} をクリックして、モバイルアプリケーションテストを送信します。<br /><br>
       {{< img src="/mobile_app_testing/templates_mobile_app.mp4" alt="テンプレートを使用したモバイルアプリテストのランディングページの動画" video="true" >}}

### ゼロからのテスト作成 {#build-a-test-from-scratch}

  1. {{< ui >}}\+{{< /ui >}} テンプレートをクリックし、ドロップダウンメニューからモバイルアプリケーションを選択します。まだ作成していない場合は、[{{< ui >}}Synthetic Monitoring & Continuous Testing Settings{{< /ui >}} ページ][3]の [{{< ui >}}Applications List{{< /ui >}} セクション][2]でモバイルアプリケーションを作成します。
  1. {{< ui >}}version{{< /ui >}} を選択するか、{{< ui >}}Always run the latest version{{< /ui >}} をクリックして、テストの実行時に常にモバイルアプリケーションの最新バージョンを使用するようにします。
  1. テストの {{< ui >}}name{{< /ui >}} を追加します。
  1. テストに関連する {{< ui >}}environment and additional tags{{< /ui >}} を選択します。`<KEY>:<VALUE>` 形式を使用して、特定の `<KEY>` の `<VALUE>` でフィルタリングします。
  1. テストを実行する [{{< ui >}}devices{{< /ui >}}](#locations-and-devices) を選択します。
  1. テストの [再試行条件](#test-retries) を設定します。
  1. 基本的な時間間隔をクリックするか、テストの頻度と {{< ui >}}alert conditions{{< /ui >}} をカスタマイズして、テストモニターの [{{< ui >}}test frequency{{< /ui >}}](#scheduling-and-alerts) を設定します。
  1. テストモニターの名前を入力し、通知するサービスまたはチームメンバーを選択して、メッセージ通知を追加します。
  1. {{< ui >}}Save & Edit Recording{{< /ui >}} をクリックして、モバイルアプリケーションテストを送信します。

### スニペット {#snippets}

新しいモバイルアプリケーションテストを構成する際、スニペットを使用すると、OS バージョン、デバイスサイズ、メーカー、稼働時間を手動で選択する代わりに、自動的に入力できます。以下のスニペットが利用可能です: 

* {{< ui >}}Device Size{{< /ui >}}: 複数のデバイスで、特定のサイズの画面を使ってモバイルアプリケーションテストを自動的に実行します: 

  - {{< ui >}}Multi-screen size{{< /ui >}}
  - {{< ui >}}Tablet{{< /ui >}}
  - {{< ui >}}Large Screen (iOS only){{< /ui >}}
  - {{< ui >}}Standard Screen (iOS only){{< /ui >}}
  - {{< ui >}}Small Screen (iOS only){{< /ui >}}

* {{< ui >}}OS Version{{< /ui >}}: iOS または Android アプリを複数のバージョンで自動的にテストします。この選択は、モバイルアプリケーションの選択に応じて iOS または Android に切り替わります。

* {{< ui >}}Device Manufacturer (Android only){{< /ui >}}: 複数のメーカーのデバイスで Android アプリを自動的にテストします。

* {{< ui >}}Uptime{{< /ui >}}: 最短の頻度 (5 分ごと) でテストを自動的に構成します。

<br/>
  {{< img src="mobile_app_testing/mobile_app_snippets_2.png" alt="スニペットの例を示す、モバイルアプリテスト作成画面の左側のスクリーンショット" width="70%" >}}

### 詳細オプション {#advanced-options}

モバイルテストの作成時に詳細オプションを構成することで、コードを変更せずにアプリの動作を動的に調整できます。例えば、アラートの自動承認、アプリケーションのクラッシュの許可、ネットワークリソースのキャプチャなどが可能です。これらの構成には、モバイルテストの {{< ui >}}Advanced Options{{< /ui >}} セクションからアクセスできます。

#### テスト動作オプション: {#test-behavior-options}

{{< ui >}}Auto-accept alerts{{< /ui >}}
: 有効にすると、iOS ではテスト実行中にすべての OS システムアラートが自動的に承認されます。Android では、このオプションによりアプリが要求する権限が付与されるため、権限のプロンプトは表示されません。その他の Android システムダイアログは閉じられません。

{{< ui >}}Allow application crash{{< /ui >}}
: 有効にすると、アプリケーションのクラッシュが検出されてもテストが失敗するのを防ぎます。テストを続行するには、予期されたクラッシュの後にアプリケーションを再起動するステップを含める必要があります。

{{< ui >}}Capture network resources{{< /ui >}}
: 有効にすると、各テストステップのネットワークリクエストとレスポンスを収集し、結果に表示します。</br>
**注**: この設定はアプリケーションのパフォーマンスに影響を与える可能性があり、アプリが起動しなくなる恐れがあります。

#### アプリケーション引数: {#application-arguments}

テスト開始時に `key:value` ペアをアプリケーションに渡すことで、アプリの動作をプログラムで変更できます。

アプリケーションコードで、これらのキーと値のペアを読み取って処理する必要があります。

- **Android**: Datadog は、起動インテントのエクストラとしてペアを渡します。起動アクティビティで `getIntent().getExtras()` を使用して読み取ります。
- **iOS**: Datadog は、起動引数ではなく環境変数としてペアを渡します。`ProcessInfo.processInfo.environment` から読み取ります。

例えば、[自動更新される認証トークンを挿入][17] して、アプリのログインフローをスキップします。

**例:**

{{< tabs >}}
{{% tab "Android (初期インテントエクストラ)" %}}

Android テストの場合は、テストの [Advanced Options](詳細オプション) セクションに適切な `key:value` ペアを追加します。

```json
{
  "username": "example_user",
  "password": "{{ EXAMPLE_VARIABLE }}"
}
```

{{< img src="mobile_app_testing/advanced/mobile_app_advanced_android.png" alt="Android デバイスの詳細オプションの例を示す、モバイルアプリテスト作成ページ。" style="width:100%;" >}}
{{% /tab %}}

{{% tab "iOS (プロセス引数)" %}}

iOS テストの場合は、[Advanced Options] セクションの {{< ui >}}Process Arguments{{< /ui >}} フィールドに `key:value` ペアを追加します。アプリはそれらを環境変数として受け取ります: 

```json
{
  "username": "example_user",
  "password": "{{ EXAMPLE_VARIABLE }}",
  "enable_feature_x": "true"
}
```

{{< img src="mobile_app_testing/advanced/mobile_app_advanced_iOS.png" alt="iOS デバイスの詳細オプションの例を示す、モバイルアプリテスト作成ページ。" style="width:100%;" >}}
    
{{% /tab %}}
{{< /tabs >}}

## 場所とデバイス {#locations-and-devices}

テストの実行元となる場所と、テストを実行するデバイスを選択します: 

1. モバイルテストを作成するか、既存のテストの編集ページを開きます。
2. {{< ui >}}Locations and Devices{{< /ui >}} セクションを展開し、{{< ui >}}Locations{{< /ui >}} ドロップダウンから 1 つ以上の場所を選択します: 
   - **物理的な**場所、{{< ui >}}Europe (Frankfurt){{< /ui >}} および {{< ui >}}United States{{< /ui >}}: テストは、その地域でホストされているデバイス上で実行されます。
   - **ルーティングされた場所**、地域別にグループ化: 選択した国または都市を経由してネットワークトラフィックが送信されるホスト型デバイスでテストが実行されます。[ルーティングされた場所](#routed-locations)を参照します。
3. {{< ui >}}Select Device(s){{< /ui >}}ドロップダウンを使用して、テスト対象のデバイスを選択します。

   {{< img src="mobile_app_testing/locations_and_devices_mat.png" alt="[Locations and Devices](場所とデバイス) セクションの [Locations](場所) ドロップダウンには、[Physical](物理的な場所) の下に [Europe (Frankfurt)](ヨーロッパ (フランクフルト)) と [United States](米国) が、[Routed](ルーティングされた場所) の下に [Argentina](アルゼンチン)、[Bolivia (La Paz)](ボリビア (ラパス))、[Brazil](ブラジル)、[Canada](カナダ) などの国が地域別にグループ化されて表示されます。" style="width:100%;" >}}

4. {{< ui >}}Save & Edit Recording{{< /ui >}}をクリックして、テスト構成を保存します。

すべてのデバイスがすべての場所で利用できるわけではありません。詳細については、[サポートされているデバイス][16]のリストを参照してください。

### ルーティングされた場所 {#routed-locations}

ルーティングされた場所を使用すると、デバイスが別の国にあるかのようにモバイルアプリをテストできます。これは、モバイルアプリが特定の国でしか動作しない場合や、他の地域のユーザーに対してどのように動作するかを確認する場合に便利です。

ルーティングされた場所を使用しても、デバイス自体は移動しません。ネットワークトラフィックは、選択した国の IP(インターネットプロトコル) アドレスを経由して送信されます。モバイルアプリは、デバイスがその国にあるものとして認識します。

ルーティングされた場所は、ジオフェンシングチェックやコンテンツ配信ネットワーク (CDN) の選択など、デバイスの IP アドレスに依存するあらゆるものに影響を与えます。デバイスの GPS(全地球測位システム) 位置情報、タイムゾーン、言語は変更されません。

ルーティングされた場所を使用するテストは、物理的な場所でのテストと同じように機能します:

- **場所を組み合わせる**: ルーティングされた場所を単独で、または物理的な場所と組み合わせて選択します。
- **記録**: レコーダーには、テストで選択した場所が選択肢として表示されます。ステップを保存する前に、モバイルアプリがルーティングされた場所でどのように動作するかを確認してください。
- **実行**: スケジュールに従って、{{< ui >}}Run Test Now{{< /ui >}}を使用して、またはCI/CDパイプラインからテストを実行します。
- **結果の確認**: テスト結果、テスト詳細ページ、およびSynthetic Monitoring & Testing Results Explorerには、テスト場所としてルーティングされた国または都市が表示されます。たとえば、ブラジルから実行されるテストでは、デバイスが別の場所でホストされていても、テスト場所として**ブラジル**が表示されます。
- **アラート**: 各ルーティングされた場所には、テスト詳細ページに独自のタイムラインがあり、テストのモニターをトリガーできます。アラートには、ルーティングされた場所の名前が記載されます。

すべてのデバイスがルーティングされた場所をサポートしているわけではありません。詳細については、[サポートされているデバイス][16]のリストを参照してください。

### モバイルデバイスファミリー {#mobile-device-families}

モバイルデバイスファミリーは、モデルのシリーズやOSのバージョンなど、共通の特性を持つデバイスのグループを表します。単一の特定のデバイスを選択する代わりに、ファミリーを選択できます。テストが実行されると、Datadogはその時点でファミリー内で利用可能なデバイスのいずれかでテストを実行します。ファミリーを選択すると、単一の特定のデバイスに依存するのではなく、ファミリー内の利用可能な任意のデバイスでテストを実行できるため、テスト結果の可用性が向上します。

Datadog は、個々のデバイスと並んで [**Select Device(s)**](デバイスの選択) ドロップダウンに表示される組み込みファミリーを提供します。例:

[- **Latest iPhone family on latest iOS version**](最新の iOS バージョンの最新 iPhone ファミリー) (iOS)
[- **Any iPhone Pro**](任意の iPhone Pro) (iOS)
[- **Latest Pixel family on latest Android version**](最新の Android バージョンの最新 Pixel ファミリー) (Android)
[- **Any Samsung device**](任意の Samsung デバイス) (Android)

個別のデバイスを選択するのと同じ方法でファミリーを選択します。1回のテストで、個別のデバイス、ファミリー、またはその両方をターゲットにできます。

## テストの再試行 {#test-retries}

テストが失敗したと判断して通知アラートをトリガーするまでに必要な時間を指定できます。

失敗した場合`Y`、`X`ミリ秒後に* 回再試行します。

{{< img src="mobile_app_testing/retry_condition.png" alt="再試行条件ステップ。失敗した場合に300ミリ秒後にテストを0回再試行する様子を示しています。" width="90%" >}}

## スケジュール設定とアラート {#scheduling-and-alerts}

デフォルトでは、モバイルアプリテストはオンデマンドテスト用に設定されているため、[CI パイプラインで直接](#run-tests-in-ci)実行できます。

{{< img src="mobile_app_testing/alerting_rules.png" alt="モバイルテストのスケジュール設定およびアラート条件" style="width:90%" >}}

アラート条件をカスタマイズして、アラートを送信する頻度や、テストで通知アラートを送信する状況を定義できます。

* いずれかのアサーションが`X`分間失敗した場合にアラートがトリガーされます。

<div class="alert alert-info">
Synthetic Monitoring の通知がテスト結果を評価し、アラートをトリガーする方法について詳しくは、<a href="/synthetics/guide/how-synthetics-monitors-trigger-alerts/">Synthetic Monitor のアラートの仕組み</a>を参照します。
</div>

{{% synthetics-downtimes %}}

### テストモニターの設定 {#configure-the-test-monitor}

設定されたアラート条件に従って通知が送信されます。このセクションを使用して、チームへのメッセージの内容と方法を定義します。

1. {{< ui >}}message{{< /ui >}}を入力するか、モバイルアプリテスト用の事前入力済みモニターメッセージを使用します。このフィールドでは、標準の[Markdown形式][5]が使用でき、以下の[条件変数][6]がサポートされています。

    | 条件変数       | 説明                                                         |
    |----------------------------|---------------------------------------------------------------------|
    | `{{#is_alert}}`            | Show when the monitor alerts.                                       |
    | `{{^is_alert}}`            | Show unless the monitor alerts.                                     |
    | `{{#is_recovery}}`         | Show when the monitor recovers from `alert`.                          |
    | `{{^is_recovery}}`         | Show unless the monitor recovers from `alert`.                        |
    | `{{#is_renotify}}`         | Show when the monitor renotifies.                                   |
    | `{{^is_renotify}}`         | Show unless the monitor renotifies.                                 |
    | `{{#is_priority}}`         | Show when the monitor matches priority (P1 to P5).                  |
    | `{{^is_priority}}`         | モニターが優先度（P1～P5）に一致しない場合に表示します。               |

    Notification messages include the {{< ui >}}message{{< /ui >}} defined in this section and information about the failing locations. For a [routed location](#routed-locations), the notification names the routed country or city, such as Brazil. Each routed location can trigger the monitor on its own. Pre-filled monitor messages are included in the message body section:

    {{< img src="/mobile_app_testing/mobile_app_synthetic_monitor.png" alt="モバイルアプリテストのモニターセクション。事前入力されたモニターメッセージを強調表示します。" style="width:100%;" >}}

    For example, to create a monitor that iterates over steps extracting variables for mobile tests, add the following to the monitor message:

      ```text
      {{!成功したすべてのステップで抽出された変数を一覧表示 }}
      # 抽出済み変数
      {{#each synthetics.attributes.result.steps}}
      {{#if extractedValue}}
      * **名前**: `{{extractedValue.name}}`
      **値:** {{#if extractedValue.secure}}*難読化済み（値は非表示）*{{else}}`{{{extractedValue.value}}}`{{/if}}
      {{/if}}
      {{/each}}
      ```

2. 通知するチームメンバーとサービスを選択します。
3. 再通知の頻度を指定します。テスト失敗時の再通知を防ぐには、オプション {{< ui >}}Stop re-notifying on X occurrences{{< /ui >}} にチェックを入れます。
4. {{< ui >}}Save & Edit Recording{{< /ui >}}をクリックしてテスト設定を保存し、モバイルアプリのテスト手順を記録します。

詳細については、[Synthetic Monitoring の通知][7]を参照してください。

## 不安定性 {#flakiness}

不安定性は、エンドツーエンドテストにおける悩みの種です。テストの失敗は、実際のアプリケーションの問題ではなく、識別子に影響を与えるフロントエンドコードの正当な変更によって発生することがあります。

不安定なテストを防ぐため、Datadog は一連のロケーターを活用してモバイルアプリテスト内の要素をターゲットにするアルゴリズムを使用します。UI(ユーザーインターフェース) の小さな変更によって、要素が変更される場合があります (たとえば、別の場所に移動する場合)。モバイルアプリテストは、変更の影響を受けない参照ポイントに基づいて、要素を自動的に再特定します。

テストが正常に実行されると、モバイルアプリテストは、機能しなくなったロケーターを更新された値で再計算（または「自己修復」）します。これにより、単純なUIの更新によってテストが失敗することがなくなり、テストがモバイルアプリケーションのUIに自動的に適応するようになります。

## CI でのテスト実行 {#run-tests-in-ci}

必要に応じて、[テスト`synthetics.json`ファイル][13]および[グローバル設定`synthetics-ci.config`ファイル][14]で`mobileApplicationVersionFilePath`オプションを定義することにより、CIパイプラインでモバイルアプリテストを実行できます。グローバル設定ファイルのオプションは、テスト設定ファイルのオプションよりも優先されます。

この例では、テスト `aaa-aaa-aaa` は `application/path` で上書き指定されたアプリケーションのバージョンを使用して実行されます。

```json
// myTest.synthetics.json
{
  "tests": [
    {
      "id": "aaa-aaa-aaa",
      "testOverrides": {
        "mobileApplicationVersionFilePath": "application/path"
      }
    }
  ]
}
```

次に、`$ datadog-ci synthetics run-tests --config synthetics-ci.config` を実行します。

詳細については、[継続的テストと CI/CD(継続的インテグレーション/継続的デリバリー)][1] を参照してください。

## 権限{#permissions}

デフォルトでは、Datadog Admin ロールおよび Datadog Standard ロールを持つユーザーのみが、Synthetic モバイルアプリテストを作成、編集、削除できます。Synthetic モバイルアプリテストの作成、編集、削除のアクセス権を取得するには、ユーザーをこれら 2 つの [デフォルトロール][8] のいずれかにアップグレードします。

[カスタムロール機能][9] を使用している場合は、`synthetics_read` および `synthetics_write` の権限を含むカスタムロールにユーザーを追加します。

### アクセス制限{#restrict-access}

{{% synthetics_grace_permissions %}}

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/continuous_testing/cicd_integrations/
[2]: https://app.datadoghq.com/synthetics/settings/mobile-applications
[3]: /ja/mobile_app_testing/settings/
[4]: /ja/synthetics/settings/?tab=specifyvalue#global-variables
[5]: https://daringfireball.net/projects/markdown/syntax
[6]: /ja/monitors/notify/variables/?tab=is_alert#conditional-variables
[7]: /ja/synthetics/notifications/
[8]: /ja/account_management/rbac/?tab=datadogapplication#datadog-default-roles
[9]: /ja/account_management/rbac/?tab=datadogapplication#custom-roles
[11]: /ja/mobile_app_testing/mobile_app_tests/steps/
[12]: https://app.datadoghq.com/synthetics/mobile/create
[13]: /ja/continuous_testing/cicd_integrations/configuration?tab=npm#test-files
[14]: /ja/continuous_testing/cicd_integrations/configuration/?tab=npm#global-configuration-file-options
[15]: /ja/real_user_monitoring/application_monitoring/
[16]: /ja/synthetics/mobile_app_testing/devices
[17]: /ja/synthetics/guide/mobile-test-auth-tokens/