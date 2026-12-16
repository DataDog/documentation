---
aliases:
- /ja/synthetics/settings
further_reading:
- link: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_global_variable
  tag: 外部サイト
  text: Terraform を使用して Synthetic グローバル変数を作成および管理する
- link: /synthetics/api_tests/
  tag: ドキュメント
  text: API テストを構成する
- link: /synthetics/multistep/
  tag: ドキュメント
  text: マルチステップ API テストを構成する
- link: /synthetics/browser_tests/
  tag: ドキュメント
  text: ブラウザテストを構成する
- link: /mobile_app_testing/
  tag: ドキュメント
  text: モバイルテストを構成する
- link: /synthetics/private_locations/
  tag: ドキュメント
  text: プライベートロケーションを作成する
- link: /synthetics/platform/rum/
  tag: ドキュメント
  text: RUM を Synthetic Monitoring に接続する
title: Synthetic テストとモニタリングの設定
---
## 概要 {#overview}

[Synthetic Monitoring & Continuous Testing Settings ページ][1]では、以下のトピックにアクセスして管理できます。

* [デフォルト設定](#default-settings)
* [ダウンタイム][25]
* [プライベートロケーション](#private-locations)
* [グローバル変数](#global-variables)
* [統合設定](#integration-settings)
* [継続的テスト設定][2]
* [モバイルアプリケーション設定][18]

## デフォルト設定 {#default-settings}

### 強制タグ設定 {#enforced-tags-settings}

#### すべてのテストで **使用量の帰属**に使用するタグを必須にする {#enforce-tags-for-usage-attribution-on-all-tests}

[Usage Attribution](使用量の帰属) ページでは、コストと使用量の属性を分類するためのタグを最大 3 つまで設定できます。{{< ui >}}Enforce tags for usage attribution on all tests{{< /ui >}} を選択すると、Synthetic テストの作成または編集時に、設定されたすべての Usage Attribution タグの入力をユーザーに義務付けることができます。この設定を有効にすると、ユーザーは必要なすべてのタグを入力しない限り、テストを保存できません。

#### すべてのテストで必須の **モニタータグポリシー**を適用する {#enforce-required-monitor-tag-policies-on-all-tests}

[Synthetic Monitoring and Testing 設定][20]ページで {{< ui >}}Enforce required monitor tag policies on all tests{{< /ui >}} を選択すると、ユーザー定義のモニタータグポリシーを Synthetic テストに強制適用できます。この設定を有効にすると、ユーザーは必要なすべてのタグを入力しない限り、テストを保存できません。

  <br>

  1. [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Policies{{< /ui >}} ページ][21]でモニタータグを設定します: 

  <br>

   {{< img src="synthetics/settings/monitor_tag_policy.png" alt="構成されたモニターポリシータグを表示するモニター設定ページ" style="width:80%;">}}

  2. Synthetic ブラウザテストを作成し、必要なポリシータグを追加します: 

  <br>

  {{< img src="synthetics/settings/monitor_tags.png" alt="ポリシータグ機能を強調表示した新しい Synthetics テストページ" style="width:80%;">}}

### デフォルトのロケーション {#default-locations}

[APIテスト][4]、[マルチステップAPIテスト][5]、または[ブラウザテスト][6]の詳細に使用するデフォルトのロケーションを選択します。

オプションには、Datadog が提供するすべてのマネージドロケーションと、アカウント用に設定したプライベートロケーションが含まれます。

ロケーションの選択が完了したら、{{< ui >}}Save Default Locations{{< /ui >}} をクリックします。

### デフォルトのブラウザとデバイス {#default-browsers-and-devices}

[ブラウザテスト][6]の詳細に使用するデフォルトのブラウザとデバイスタイプを選択します。

ブラウザのオプションには、Google Chrome、Mozilla Firefox、Microsoft Edgeが含まれます。デバイスのオプションには、大型ノートパソコン、タブレット、小型モバイルデバイスが含まれます。

ブラウザとデバイスの選択が完了したら、{{< ui >}}Save Default Browsers & Devices{{< /ui >}} をクリックします。

### デフォルトタグ {#default-tags}

[APIテスト][4]、[マルチステップAPIテスト][5]、または[ブラウザテスト][6]の詳細について、デフォルトタグを選択または追加します。

関連するタグの選択が完了したら、{{< ui >}}Save Default Tags{{< /ui >}} をクリックします。

### デフォルトのタイムアウト {#default-timeout}

[APIテスト][4]の詳細にデフォルトのタイムアウトを追加します。

新しいタイムアウトを入力し終えたら、{{< ui >}}Save Default Timeouts{{< /ui >}} をクリックします。

### デフォルトの頻度 {#default-frequency}

[APIテスト][4]、[ブラウザテスト][6]、または[モバイルテスト][17]の詳細について、デフォルトの頻度を選択または追加します。

関連するタグの選択が完了したら、{{< ui >}}Save Default Frequencies{{< /ui >}} をクリックします。

### デフォルトの再試行回数 {#default-retries}

[APIテスト][4]、[ブラウザテスト][6]、または[モバイルテスト][17]の詳細について、テスト失敗時に再試行するデフォルトの回数を選択または追加します。

デフォルトの再試行値を入力し終えたら、{{< ui >}}Save Default Retries{{< /ui >}} をクリックします。

### デフォルトのモバイルデバイス {#default-mobile-devices}

[モバイルテスト][17]の詳細で使用するデフォルトのモバイルデバイスを選択または追加します。

デフォルトのモバイルデバイスを入力し終えたら、{{< ui >}}Save Default Devices{{< /ui >}} をクリックします。

### 権限 {#permissions}

デフォルトでは、[Datadog Admin ロールおよび Datadog Standard ロール][11]を持つユーザーのみが、Synthetic Monitoring の {{< ui >}}Default Settings{{< /ui >}} ページにアクセスできます。{{< ui >}}Default Settings{{< /ui >}} ページへのアクセス権を取得するには、ユーザーをこれら 2 つの[デフォルトロール][11]のいずれかにアップグレードします。

[カスタムロール機能][12]を使用している場合は、`synthetics_default_settings_read` および `synthetics_default_settings_write` 権限を含むカスタムロールにユーザーを追加します。

## ダウンタイム {#downtimes}

詳細については、[Scheduled Downtime][25]を参照してください。

## プライベートロケーション {#private-locations}

詳細については、[Run Synthetic Tests from Private Locations][3]を参照してください。

## グローバル変数 {#global-variables}

グローバル変数は、すべての Synthetic テストからアクセス可能な変数です。これらは、テストスイート内のすべての[シングル API テスト][4]、[マルチステップ API テスト][5]、[ブラウザテスト][6]、および[モバイルアプリテスト][17]で使用できます。

グローバル変数を作成するには、[{{< ui >}}Synthetic Monitoring & Continuous Testing{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} ページ][7]の {{< ui >}}Global Variables{{< /ui >}} タブに移動し、{{< ui >}}\+ New Global Variable{{< /ui >}} をクリックします。

作成する変数の種類を選択します。

{{< tabs >}}
{{% tab "値の指定" %}}

1. {{< ui >}}Variable Name{{< /ui >}} を入力します。変数名には、大文字、数字、アンダースコアのみを使用できます。この名前は、グローバル変数全体で一意である必要があります。
2. 必要に応じて、{{< ui >}}Description{{< /ui >}} を入力し、変数に関連付ける {{< ui >}}Tags{{< /ui >}} を選択します。
3. 変数に割り当てる {{< ui >}}Value{{< /ui >}} を入力します。
4. 必要に応じて、組み込み関数を使用して変数に値を割り当てます。たとえば、`{{ alphabetic(n) }}` 組み込み関数をクリックすると、{{< ui >}}Value{{< /ui >}} フィールドに英字の値の例が入力されます。
5. 必要に応じて、変数の難読化を有効にして、テスト結果でその値を非表示にします。

{{< img src="synthetics/settings/variable_value_3.png" alt="グローバル変数 値の指定" style="width:100%;">}}

以下の組み込み関数が利用可能です: 

&#x7b;&#x7b; numeric(n) &#x7d;&#x7d;
: `n` 桁の数値文字列を生成します。

&#x7b;&#x7b; alphabetic(n) &#x7d;&#x7d;
: `n` 文字のアルファベット文字列を生成します。

&#x7b;&#x7b; alphanumeric(n) &#x7d;&#x7d;
: `n` 文字の英数字文字列を生成します。

&#x7b;&#x7b; date(n unit, format) &#x7d;&#x7d;
: テスト開始時の UTC 日付を基準に `n` 単位を加算または減算した日付を、Datadog で使用できる形式のいずれかで生成します。

&#x7b;&#x7b; timestamp(n, unit) &#x7d;&#x7d;
: テスト開始時の UTC タイムスタンプに対応する値に `n` 単位を加算または減算し、Datadog で使用可能な単位のタイムスタンプを生成します。

&#x7b;&#x7b; uuid &#x7d;&#x7d;
: バージョン 4 の汎用一意識別子 (UUID) を生成します。

&#x7b;&#x7b; public-id &#x7d;&#x7d;
: テストのパブリック ID を挿入します。

&#x7b;&#x7b; result-id &#x7d;&#x7d;
: テスト実行の結果 ID を挿入します。

{{% /tab %}}

{{% tab "テストから作成" %}}

既存の [HTTP テスト][1] に関連付けられたレスポンスヘッダーとレスポンスボディを解析するか、既存の [マルチステップ API テスト][2] で抽出された変数を使用して、変数を作成できます。

{{< img src="synthetics/settings/global_variable.png" alt="マルチステップ API テストから抽出可能な変数" style="width:100%;" >}}

1. {{< ui >}}Variable Name{{< /ui >}}を入力します。変数名には、英大文字、数字、アンダースコアのみを使用できます。
2. 必要に応じて、{{< ui >}}Description{{< /ui >}}を入力し、変数に関連付ける{{< ui >}}Tags{{< /ui >}}を選択します。
3. 変数の難読化を有効にして、テスト結果でその値を非表示にします (オプション)。
4. 変数を抽出する **テスト**を選択します。
5. マルチステップ API テストを使用している場合は、そのテストからローカル変数を抽出します。HTTP テストを使用している場合は、レスポンスヘッダーまたはレスポンスボディから変数を抽出することを選択します。

    * {{< ui >}}Response Header{{< /ui >}}から値を抽出: レスポンスヘッダー全体を変数の値として使用するか、[`regex`][3] で解析します。
    * {{< ui >}}Response Body{{< /ui >}}から値を抽出: リクエストのレスポンスボディを [`regex`][3]、[`jsonpath`][4]、[`xpath`][5] で解析するか、レスポンスボディ全体を使用します。
    * {{< ui >}}Response Status Code{{< /ui >}}から値を抽出します。

正規表現を使用して値を抽出することに加え、[regex][3] を使用して以下を解析することもできます。

  - 指定したパターンの最初の出現箇所だけでなく、すべての出現箇所に一致させる
  - 一致するパターンの大文字と小文字を区別しない
  - 複数行にわたる文字列を一致させる
  - 渡された正規表現パターンを Unicode として扱う
  - ピリオド記号が改行文字にも一致するようにする
  - 正規表現パターン内の指定されたインデックスから一致させる
  - 一致したパターンを指定された値に置換する

{{< img src="synthetics/settings/parsing_regex_field.png" alt="HTTP テストのレスポンスボディを正規表現で解析する" style="width:80%;">}}

変数の値は、その変数が抽出されたテストが実行されるたびに更新されます。

[1]: /ja/synthetics/api_tests/http_tests/
[2]: /ja/synthetics/multistep/
[3]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_Expressions
[4]: https://restfulapi.net/json-jsonpath/
[5]: https://www.w3schools.com/xml/xpath_syntax.asp
{{% /tab %}}

{{% tab "MFA (多要素認証) トークン" %}}

テストで TOTP を生成して使用するには、グローバル変数を作成し、そこにシークレットキーを入力するか、認証プロバイダーから QR コードをアップロードします。**注:** 現在、TOTP でサポートされているハッシュアルゴリズムは SHA1 のみです。

1. {{< ui >}}Choose variable type{{< /ui >}}で、{{< ui >}}MFA Token{{< /ui >}}を選択します。
2. {{< ui >}}Define Variable{{< /ui >}}に、{{< ui >}}Variable Name{{< /ui >}}を入力します。変数名には、英大文字、数字、アンダースコアのみを使用できます。
3. 必要に応じて、{{< ui >}}Description{{< /ui >}}を入力し、変数に関連付ける{{< ui >}}Tags{{< /ui >}}を選択します。
4. 変数に {{< ui >}}Secret Key{{< /ui >}}を入力するか、QR コード画像をアップロードします。
5. OTP を作成するには、{{< ui >}}\+ Generate{{< /ui >}}をクリックします。生成された OTP は、{{< ui >}}Copy{{< /ui >}}アイコンでコピーできます。

{{< img src="synthetics/guide/browser-tests-totp/new-variable-totp.png" alt="MFA トークンの作成" style="width:100%;" >}}

**注**: TOTP トークンが Google Authenticator で機能する場合、Datadog と互換性がある可能性が高いです。
一部の QR コードは特定の認証方法に限定されており、プラットフォーム間で機能しない場合があります。互換性を確保するために、標準の TOTP プロトコルに従う QR コードまたはシークレットを使用してください。

ブラウザテストでの TOTP ベースの MFA の詳細については、[TOTPs For Multi-Factor Authentication (MFA) In Browser Tests][1] を参照してください。

[1]: /ja/synthetics/guide/browser-tests-totp
{{% /tab %}}
{{% tab "仮想オーセンティケーター" %}}

Synthetics テストでパスキーを使用したユーザーの一連の操作を完了するには、仮想オーセンティケーターのグローバル変数を作成します。このグローバル変数は、すべての Synthetics ブラウザテストのパスキーを生成および保存するために使用されます。詳細については、[Using passkeys In Browser Tests][1] を参照してください。

1. [{{< ui >}}Synthetic Monitoring & Continuous Testing{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][1]の{{< ui >}}Global Variables{{< /ui >}}タブに移動し、{{< ui >}}\+ New Global Variable{{< /ui >}}をクリックします。

1. {{< ui >}}Choose variable type{{< /ui >}}セクションで、{{< ui >}}Virtual Authenticator{{< /ui >}}を選択します。
2. {{< ui >}}Specify variable details{{< /ui >}}セクションに、{{< ui >}}Variable Name{{< /ui >}}を入力します。変数名には、英大文字、数字、アンダースコアのみを使用できます。
3. 必要に応じて、{{< ui >}}Description{{< /ui >}}を入力し、変数に関連付ける{{< ui >}}Tags{{< /ui >}}を選択します。Datadog は、パスキーの生成と保存に使用する仮想オーセンティケーターを作成します。
4. {{< ui >}}Permissions settings{{< /ui >}}セクションで、組織内のロールに基づいて変数へのアクセスを制限します。ロールの詳細については、[RBAC ドキュメント][2] を参照してください。

{{< img src="synthetics/guide/browser-tests-passkeys/new-variable-virtual-authenticator.png" alt="仮想オーセンティケーターの作成" style="width:80%;" >}}

[1]: /ja/synthetics/guide/browser-tests-passkeys
[2]: /ja/account_management/rbac/?tab=datadogapplication#custom-roles
{{% /tab %}}
{{< /tabs >}}

作成すると、グローバル変数をすべての Synthetic テストで使用できるようになります。グローバル変数をテストにインポートするには、{{< ui >}}\+ Variables{{< /ui >}}をクリックして、`{{`を変数を追加するフィールドに入力し、グローバル変数を選択します。


変数の詳細については、[HTTP テスト][8]、[マルチステップ API テスト][9]、[ブラウザテスト][10]、[モバイルアプリテスト][19]、および [ブラウザテストステップのドキュメント][16] を参照してください。

### 権限{#permissions-1}

デフォルトでは、[Datadog Admin および Datadog Standard ロール][11] を持つユーザーのみが Synthetic Monitoring {{< ui >}}Global Variables{{< /ui >}}ページにアクセスできます。ユーザーをこれら 2 つの [デフォルトロール][11] のいずれかにアップグレードすることで、{{< ui >}}Global Variables{{< /ui >}}ページへのアクセス権を取得できます。

[カスタムロール機能][12] を使用している場合は、`synthetics_default_settings_read`および `synthetics_default_settings_write`権限を含むカスタムロールにユーザーを追加します。

### アクセスの制限{#restrict-access}

[詳細なアクセス制御][22] を使用して、ロール、チーム、または個々のユーザーに基づいて、テストにアクセスできるユーザーを制限します:

1. フォームの権限セクションを開きます。
2. {{< ui >}}Edit Access{{< /ui >}}をクリックします。
  {{< img src="synthetics/settings/grace_2.png" alt="Private Locations 設定フォームからのテスト権限の設定" style="width:100%;" >}}
3. {{< ui >}}Restrict Access{{< /ui >}}をクリックします。
4. チーム、ロール、またはユーザーを選択します。
5. {{< ui >}}Add{{< /ui >}}をクリックします。
6. それぞれに関連付けるアクセスレベルを選択します。
7. {{< ui >}}Done{{< /ui >}}をクリックします。

<div class="alert alert-info">プライベートロケーションへの閲覧権限がない場合でも、そのプライベートロケーションからの結果を表示できます。</div>

| アクセスレベル | GV値の表示 | GVメタデータの表示 | テストでのGVの使用 | GV値/メタデータの編集  |
| ------------ | --------------| ---------------- | -------------- | ----------------------- |
| アクセスなし    |               |                  |                |                         |
| 閲覧者       | {{< X >}}     | {{< X >}}        | {{< X >}}      |                         |
| Editor       | {{< X >}}     | {{< X >}}        | {{< X >}}      | {{< X >}}               |

**注**: 変数へのアクセスを制限すると、他のユーザーはその変数をテストに追加して使用できなくなりますが、既存のテストですでに使用されている場合は変数名が非表示になるわけではありません。

## 統合設定 {#integration-settings}

{{< img src="synthetics/settings/integration_settings.png" alt="統合設定ページ" style="width:100%;">}}

### ブラウザテスト用のAPM統合 {#apm-integration-for-browser-tests}

指定した URL への APM 統合ヘッダーの追加を許可します。Datadog の APM 統合ヘッダーにより、Datadog はブラウザテストと APM をリンクできます。

{{< ui >}}Value{{< /ui >}} フィールドに URL を入力して、APM (アプリケーションパフォーマンスモニタリング) ヘッダーの送信先となるエンドポイントを定義します。エンドポイントがトレースされており、許可されている場合、ブラウザテストの結果は対応するトレースに自動的に関連付けられます。

より広いドメイン名を許可するには、`*` を使用します。例えば、`https://*.datadoghq.com/*` を追加すると、`https://datadoghq.com/` 上のすべてが許可されます。URL の追加が完了したら、{{< ui >}}Save APM Integration Settings{{< /ui >}} をクリックします。

詳細については、[Synthetics と APM トレースの接続][15]を参照してください。

### Synthetic ブラウザテストデータ収集および RUM (リアルユーザーモニタリング) アプリケーション{#synthetic-browser-test-data-collection-and-rum-applications}

Datadog がブラウザテストの実行から RUM データを収集できるようにするには、{{< ui >}}Enable Synthetic RUM data collection{{< /ui >}} をクリックします。無効にすると、ブラウザテストレコーダーで RUM 設定を編集できなくなります。データ収集の有効化が完了したら、{{< ui >}}Save RUM Data Collection{{< /ui >}} をクリックします。

ブラウザテストデータを収集する RUM アプリケーションを、{{< ui >}}Default Application{{< /ui >}} ドロップダウンメニューから選択します。デフォルトアプリケーションの指定が完了したら、{{< ui >}}Save RUM Data Applications{{< /ui >}} をクリックします。

詳細については、[RUM と Synthetic Monitoring の接続][14]を参照してください。

### Synthetic モバイルアプリケーションテストデータの収集{#synthetic-mobile-application-test-data-collection}

Datadog がモバイルアプリケーションのテスト実行から RUM データを収集できるようにするには、RUM [iOS SDK][23] または [Android SDK][24] を設定し、`.ipa` または `.apk` ファイルとともにパッケージ化します。これにより RUM データが自動的にリンクされ、テスト実行のエンドツーエンドの可観測性が得られます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/synthetics/settings
[2]: /ja/continuous_testing/settings/
[3]: /ja/synthetics/private_locations/
[4]: /ja/synthetics/api_tests/
[5]: /ja/synthetics/multistep/
[6]: /ja/synthetics/browser_tests/
[7]: https://app.datadoghq.com/synthetics/settings/variables
[8]: /ja/synthetics/api_tests/http_tests?tab=requestoptions#use-variables
[9]: /ja/synthetics/multistep?tab=requestoptions#use-variables
[10]: /ja/synthetics/browser_tests/?tab=requestoptions#use-global-variables
[11]: /ja/account_management/rbac/?tab=datadogapplication#datadog-default-roles
[12]: /ja/account_management/rbac/?tab=datadogapplication#custom-roles
[13]: /ja/account_management/billing/usage_attribution
[14]: /ja/synthetics/platform/rum/
[15]: /ja/synthetics/apm/#prerequisites
[16]: /ja/synthetics/browser_tests/test_steps/#use-variables
[17]: /ja/synthetics/mobile_app_testing/
[18]: /ja/synthetics/mobile_app_testing/settings/
[19]: /ja/synthetics/mobile_app_testing/#use-global-variables
[20]: https://app.datadoghq.com/synthetics/settings/default
[21]: https://app.datadoghq.com/monitors/settings/policies
[22]: /ja/account_management/rbac/granular_access
[23]: https://docs.datadoghq.com/ja/real_user_monitoring/setup/install/?platform=ios
[24]: https://docs.datadoghq.com/ja/real_user_monitoring/setup/install/?platform=android
[25]: /ja/synthetics/platform/downtime/