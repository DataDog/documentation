---
aliases:
- /ja/continuous_integration/guides/rum_swift_integration
- /ja/continuous_integration/integrate_tests/swift_tests
- /ja/continuous_integration/tests/swift_tests
- /ja/tests/swift_tests/
description: Test Optimization と RUM を使用して、Swift のテスト結果をアプリケーションセッションやセッションリプレイに紐付ける方法を学びます。
further_reading:
- link: /tests
  tag: ドキュメント
  text: Test Optimization について学ぶ
- link: /real_user_monitoring/ios
  tag: ドキュメント
  text: RUM による iOS および tvOS のモニタリングについて学ぶ
title: RUM を使用した Swift テストのインストルメンテーション
---
## 概要 {#overview}

[Test Optimization][3] が Swift 用にすでに設定されていることを確認してください。

### 互換性 {#compatibility}

Test Optimization と RUM の統合は、`dd-sdk-swift-testing` と `dd-sdk-ios` の以下のバージョンで利用できます: 

* `dd-sdk-swift-testing` >= 2.0.0
* `dd-sdk-ios` >= 1.10.0

## Swift テストと RUM を紐付ける {#connect-swift-tests-and-rum}

UI テストバンドル用に `dd-sdk-swift-testing` をリンクし、テスト対象のアプリケーションが [Real User Monitoring][1] を使用してインストルメント化されている場合、テスト結果と、それによって生成された RUM アプリケーションセッションおよびセッションリプレイが自動的にリンクされます。

Test Optimization のテスト詳細サイドパネルに {{< ui >}}RUM Sessions{{< /ui >}} タブが表示されます。

{{< img src="ci/ci-swift-rum-session-tab.png" alt="テスト詳細のブラウザセッションタブ" style="width:100%;">}}

RUM セッションには、[RUM が通常収集する][2]すべてのデータが含まれています。これにより、ユーザー名や予期しないエラーなどを確認して、iOS テストで発生しうる問題をデバッグできます。

{{< img src="ci/ci-swift-rum-session-tab-errors.png" alt="テスト詳細のブラウザセッションタブのエラー" style="width:100%;">}}

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/setup/install/?platform=ios
[2]: /ja/real_user_monitoring/setup/data_collected/?platform=ios
[3]: /ja/tests/setup/swift/