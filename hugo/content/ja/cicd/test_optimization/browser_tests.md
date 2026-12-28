---
aliases:
- /ja/continuous_integration/guides/rum_integration
- /ja/continuous_integration/integrate_tests/browser_tests
- /ja/continuous_integration/tests/browser_tests
- /ja/tests/browser_tests/
description: CI Visibility と RUM を使用して、テスト結果をブラウザセッションやセッションリプレイに関連付ける方法を学びます。
further_reading:
- link: /continuous_integration/tests
  tag: ドキュメント
  text: Test Optimization について学ぶ
- link: /real_user_monitoring/application_monitoring/browser
  tag: ドキュメント
  text: RUM Browser Monitoring について学ぶ
title: RUM を使用してブラウザテストをインスツルメントする
---
## 概要 {#overview}

Test Optimization は Datadog [Real User Monitoring][2] と統合されており、ブラウザテストを詳細に分析するためのツールを提供します。

### 互換性 {#compatibility}

RUM 統合を有効にするには、[Test Optimization][1] がテスト用に設定されていること、およびテスト対象のアプリケーションが [RUM][2] を使用してインスツルメントされていることを確認します。

RUM 統合は、Cypress、Playwright、WebdriverIO、および Selenium を使用したブラウザテストでサポートされています。

#### Cypress {#cypress}

* `cypress` >= 6.7.0
* `dd-trace-js` >= 1.7.0
* `browser-sdk` >= 3.11.0

#### Selenium {#selenium}

* `selenium-js` >= 4.11.0, `dd-trace-js` >= 5.11.0 / >= 4.35.0
* `selenium-java` >= 3.141.59, `dd-trace-java` >= 1.34.0
* `selenium-dotnet` >= 3.0.0, `dd-trace-dotnet` >= 2.51.0
* `selenium-ruby` >= 4.0.0, `datadog-ci` >= 1.0.0.beta6
* `browser-sdk` >= 5.15.0

#### Playwright {#playwright}

* `playwright` >= 1.38.0
* `dd-trace-js` >= 5.46.0
* `browser-sdk` >= 5.15.0

#### WebdriverIO {#webdriverio}

* `webdriverio` >= 9.0.0 (Mocha または Jasmine フレームワークアダプターを使用)
* `dd-trace-js` >= 5.125.0 (v5 リリースライン)、または >= 6.14.0 (v6 リリースライン)
* `browser-sdk` >= 5.15.0

RUM 統合には、WebDriver BiDi ブラウザセッションが必要です。

<div class="alert alert-info">
Browser SDK v5.0.0 以降では、 <code>allowUntrustedEvents</code> クリックを正しくキャプチャするため、テスト中に初期化パラメーターを有効にします。
</div>

## ブラウザテストと RUM を関連付ける {#connect-browser-tests-and-rum}

Cypress、Playwright、WebdriverIO、または Selenium を使用してブラウザテストを実行し、テスト対象のアプリケーションが [Real User Monitoring][2] を使用してインスツルメントされている場合、テスト結果と、生成された RUM ブラウザセッションおよびセッションリプレイが自動的に関連付けられます。

テストが RUM セッションのフラッシュ前に終了すると、セッションとテストがリンクされていないように見えることがあります。セッションのフラッシュにより多くの時間を確保するには、`DD_CIVISIBILITY_RUM_FLUSH_WAIT_MILLIS` 環境変数をデフォルトの 500 ms より大きい値に設定します。

Test Optimization のテスト詳細サイドパネルに {{< ui >}}Browser Sessions{{< /ui >}} タブが表示されます。

{{< img src="ci/ci-browser-session-tab.png" alt="テスト詳細のブラウザセッションタブ" style="width:100%;">}}

RUM セッションには [RUM が通常収集する][3] すべてのデータが含まれているため、ブラウザテストで発生した予期しないエラーなどの潜在的な問題をデバッグできます。

{{< img src="ci/ci-browser-session-tab-errors.png" alt="テスト詳細のブラウザセッションタブのエラー" style="width:100%;">}}

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tests/setup/
[2]: /ja/real_user_monitoring/application_monitoring/browser/
[3]: /ja/real_user_monitoring/setup/data_collected/?platform=browser