---
aliases:
- /ja/developers/ide_integrations/idea/
- /ja/developers/ide_plugins/idea/
- /ja/developers/ide_plugins/idea/continuous_profiler/
- /ja/developers/ide_plugins/idea/logs/
- /ja/ide_plugins/idea/logs/
disable_toc: false
further_reading:
- link: /security/code_security/
  tag: ドキュメント
  text: Code Security の詳細
- link: /integrations/guide/source-code-integration/
  tag: ドキュメント
  text: Source Code Integration の詳細
is_beta: true
title: Datadog Plugin for JetBrains IDEs
---
## 概要 {#overview}

JetBrains IDE 用 Datadog プラグインは、リアルタイムのオブザーバビリティデータに基づくコードインサイトを IDE 内で提供し、ソフトウェアのパフォーマンス向上を支援します。このプラグインは、[Code Security][24] などの Datadog 製品を使用してサービスを監視する開発者向けです。IntelliJ IDEA、GoLand、PyCharm、RubyMine、WebStorm、PhpStorm で利用可能です。

{{< img src="/ide_plugins/idea/overview1.png" alt="IDEA で開いている [Datadog] ツールウィンドウ" style="width:100%;" >}}

## 要件 {#requirements}

- **Datadog アカウント**: プラグインには Datadog アカウントが必要です。Datadog を初めて利用する場合は、[Datadog のウェブサイト][3]にアクセスして、Datadog のオブザーバビリティツールについて確認します。そこで無料トライアルにサインアップできます。

## セットアップ {#setup}

### Datadog プラグインのインストール {#install-the-datadog-plugin}

1. IDE の [**Settings**](設定) で [**Plugins**](プラグイン) を選択し、[**Marketplace**](マーケットプレース) タブで `Datadog` を検索します。
1. [**Install**](インストール) をクリックして、プラグインをダウンロードし、IDE にインストールします。
1. [**Restart IDE**](IDE を再起動) をクリックします。

または、[JetBrains Marketplace][4] からプラグインをインストールすることもできます。

<span id="datadog_plugin_install_button"></span>

### Datadogにログイン {#log-in-to-datadog}

Datadog プラグインをインストールして IDE を再起動した後、Datadog にログインします: 
1. IDE でファイルまたはプロジェクトを開いた状態で、[**Datadog**] ツールウィンドウをクリックします。
1. [**Log in...**](ログイン) をクリックします。
1. 開いたブラウザウィンドウで、サイトと組織を選択し、プラットフォームへのアクセスを承認します。

**注**: ほとんどのユーザーは、1 回ログインすれば十分です。マルチ組織設定を使用している場合は、正しいアカウントがアクティブになっていることを確認してください。IDE がどのログインを使用しているかを確認するには、[**Settings**] -> [**Tools**](ツール) -> [**Datadog**] をクリックし、アクティブなアカウントを確認します。

### サービスのリンク {#link-a-service}

Datadogプラットフォームから関連データを提供するには、関連するサービスをプロジェクトに追加します。
1. IDE でプロジェクトを開いた状態で、[**Datadog**] ツールウィンドウを開き、[**Manage Linked Services...**](リンクされたサービスを管理) を[**Options**](オプション) メニューから選択します。
1. 設定ダイアログが開くので、プラスアイコン (**+**) をクリックします。
1. 現在のプロジェクトに追加するサービスを検索して選択します。

サービスを削除するには、[**Services**](サービス) テーブルでそのサービスを選択し、マイナスアイコン (**-**) をクリックします。

<div class="alert alert-info">リンクされたサービスの名前は、プロジェクトを閉じても保持されます。</div>

## コア機能{#core-features}

### Code Security {#code-security}
[**Code Security**][24]統合は、ライブラリの脆弱性やランタイムコードの脆弱性にフラグを立てることで、セキュリティを向上させます。ローカルコードアナライザーは、コミット前に品質やセキュリティの問題を検出するために、編集中のコード変更をチェックします。

{{< img src="/ide_plugins/idea/code_security/library-vulnerability.png" alt="ソースエディターで強調表示されたライブラリの脆弱性。" style="width:80%;" >}}

詳細は[Code Security][24]サブセクションをご確認ください。

### View in IDE {#view-in-ide}

**View in IDE**機能は、DatadogプラットフォームからIDE内のソースファイルへの直接リンクを提供します。プラットフォームに表示されるスタックトレースのフレームの横にあるボタンを探します (例: [Error Tracking][6]): 

{{< img src="/ide_plugins/idea/view-in-idea.png" alt="[View in IntelliJ](IntelliJ で表示) ボタンが表示されている Datadog プラットフォーム上のスタックトレース。" style="width:100%;" >}}

<div class="alert alert-info">この機能を最大限に活用するには、サービスの Source Code Integration を構成します。</div>

## その他の機能{#other-features}

### スパンのコードの起点{#code-origin-for-spans}

<div class="alert alert-info">この機能は限定的なサポートとなっています。</div>

[**Code Origin for Spans**][22] インテグレーションでは、ソースコード内の対応する場所にあるエントリースパンのメトリクスを確認できます。

{{< img src="/ide_plugins/idea/apm-span.png" alt="ソースエディター内の APM(アプリケーションパフォーマンスモニタリング) スパン" style="width:80%;" >}}

インレイをクリックして Datadog ツールウィンドウを開き、スパンの詳細を確認します。

### 不安定なテスト {#flaky-tests}

<div class="alert alert-info">この機能は限定的なサポートとなっています。</div>

[**Flaky Tests**][7] インテグレーションでは、[Test Optimization][2] によって検出された不安定なテストを確認できます。

{{< img src="/ide_plugins/idea/flaky-test-in-editor.png" alt="ソースエディター内の APM スパン" style="width:80%;" >}}

インレイをクリックして Datadog ツールウィンドウを開き、テストの詳細を確認します。

### CI(継続的インテグレーション) テスト実行 {#ci-test-runs}

<div class="alert alert-info">この機能は限定的なサポートとなっています。</div>

ソースファイルから直接移動して、[CI Visibility Explorer][12] で最近のテスト実行を表示できます。ソースコード内のテストメソッド宣言の上にある [**CI Test Run**](CI テスト実行) インレイを探します: 

{{< img src="/ide_plugins/idea/ci-test-in-editor.png" alt="[CI Test Run] インレイが表示されているソースファイル。" style="width:80%;" >}}

リンクをクリックすると [**Test Runs**](テスト実行) タブが開き、1 つのテストケースの最近の履歴が表示されます。

## データとテレメトリ {#data-and-telemetry}
Datadog は、お客様による本 IDE の使用状況に関する情報を収集します。これには、お客様がどのように IDE を操作したか、エラーが発生したかどうか、およびそれらのエラーの原因が含まれます。収集は、[Datadog プライバシーポリシー][16]および[Datadog の EULA][17]に従って行われます。

このデータを Datadog に送信したくない場合は、設定で収集をオフにします。`Settings > Tools > Datadog > Data Sharing` に移動し、`Send usage statistics` を無効にします。

## フィードバック {#feedback}

[ディスカッションフォーラム][1]でフィードバックを提供するか、[team-ide-integration@datadoghq.com][11]までメールをお送りください。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

<script src="https://plugins.jetbrains.com/assets/scripts/mp-widget.js"></script>
<script>
  // Please, replace #yourelement with a real element id on your webpage
  MarketplaceWidget.setupMarketplaceWidget('install', 19495, "#datadog_plugin_install_button");
</script>

[1]: https://github.com/DataDog/datadog-for-intellij/discussions
[2]: /ja/tests/
[3]: https://www.datadoghq.com/
[4]: https://plugins.jetbrains.com/plugin/19495-datadog
[6]: /ja/tracing/error_tracking/
[7]: /ja/tests/flaky_tests
[8]: /ja/security/code_security/software_composition_analysis/
[9]: /ja/continuous_integration/explorer/
[11]: mailto:team-ide-integration@datadoghq.com
[12]: /ja/continuous_integration/explorer/?tab=testruns
[13]: /ja/static_analysis/?tab=githubactions
[14]: /ja/static_analysis/rules/#python-rules
[16]: https://www.datadoghq.com/legal/privacy/
[17]: https://www.datadoghq.com/legal/eula/
[18]: /ja/tests/
[19]: /ja/continuous_integration/
[22]: /ja/tracing/code_origin?tab=java
[24]: /ja/ide_plugins/idea/code_security/