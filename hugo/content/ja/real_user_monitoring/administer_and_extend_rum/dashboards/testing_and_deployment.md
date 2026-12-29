---
aliases:
- /ja/real_user_monitoring/dashboards/testing_coverage
- /ja/real_user_monitoring/platform/dashboards/testing_coverage
- /ja/real_user_monitoring/platform/dashboards/testing_and_deployment
description: すぐに使える RUM テストおよびデプロイメントダッシュボードについて説明します。
further_reading:
- link: /real_user_monitoring/
  tag: ドキュメント
  text: RUM とセッションリプレイについて学ぶ
- link: /synthetics/browser_tests
  tag: ドキュメント
  text: Synthetic ブラウザテストについて学ぶ
- link: https://www.datadoghq.com/blog/test-coverage-monitoring-datadog/
  tag: ブログ
  text: RUM と Synthetic モニタリングでテストカバレッジを追跡する
title: テストおよびデプロイメントダッシュボード
---
## テストカバレッジ {#testing-coverage}


[Synthetics & RUM アプリケーションテストカバレッジダッシュボード][1]は、[RUM][2]から収集されたデータと Synthetic [ブラウザテスト][3]の結果を使用して、アプリケーション全体のテストカバレッジに関する情報を提供します。

このダッシュボードを使用して、以下の質問に答えることができます。

- アプリケーション内でテストされている部分と、テストされていない部分はどこですか。
- アプリケーション内で利用頻度が高く、継続的に監視すべきセクションをどのように特定しますか。
- ブラウザテストのカバレッジを追加するために、アプリケーション内で最も頻繁に行われるユーザーアクションをどのように見つけますか。

以下が表示されます。

- {{< ui >}}Percentage of tested actions{{< /ui >}}: アプリケーション全体のテストカバレッジを確認します。
- {{< ui >}}Untested actions{{< /ui >}}: 実際のユーザーによる操作の回数とブラウザテストでカバーされているアクション数を確認しながら、テストされていない利用頻度の高いユーザーアクションを調査します。

{{< img src="synthetics/dashboards/testing_coverage-2.png" alt="すぐに使える Synthetics テストカバレッジダッシュボード" style="width:100%" >}}

{{< img src="synthetics/dashboards/testing_coverage_actions_tests-1.png" alt="Synthetics テストカバレッジダッシュボードの、テストされていない RUM アクションおよび RUM アクションをカバーする主要な Synthetic ブラウザテストセクション" style="width:100%" >}}

表示されるデータの詳細については、[RUM Browser Data Collected][2]を参照します。

## Web デプロイメントの追跡 {#web-deployment-tracking}

RUM Web App Deployment Tracking ダッシュボードを使用すると、最近のデプロイがアプリケーション内でパフォーマンスの問題や新たなエラーを引き起こした時点を特定できます。この機能を使用するには、[アプリケーションに RUM バージョンを追加][4]します。このダッシュボードには以下が表示されます。

- {{< ui >}}Core web vitals{{< /ui >}}:
  すべてのビューについて、Largest Contentful Paint、First Input Delay、Cumulative Layout Shift という 3 つのブラウザ KPI(主要業績評価指標)が強調表示されます。読み込み時間などの他のパフォーマンステレメトリも利用可能です。
- {{< ui >}}Errors{{< /ui >}}:
  エラー数やエラーが発生したビューの割合を確認し、現在発生している問題を調査します。
- {{< ui >}}Browser performance telemetry{{< /ui >}}:
読み込み時間、セッション、エラー、ロード時間などのパフォーマンステレメトリを、異なるサービスやバージョン間で比較します。

{{< img src="real_user_monitoring/dashboards/dashboard-deployment-web.png" alt="すぐに使える Web デプロイダッシュボード" style="width:100%" >}}

## モバイルデプロイ追跡 {#mobile-deployment-tracking}

RUM Mobile App Deployment Tracking ダッシュボードを使用すると、最近のデプロイやリリースがモバイルアプリケーション内でパフォーマンスの問題や新たなエラーを引き起こした時点を特定できます。バージョンを直接比較する必要がある場合は、RUM サマリーページのデプロイ追跡セクションを使用します。

デプロイ追跡を使用するには、[Datadog SDK を初期化][9]する際にアプリのバージョンを指定します。

このダッシュボードには以下が表示されます。

- {{< ui >}}Crashes{{< /ui >}}:
  バージョン別のクラッシュ数やクラッシュ率を確認し、現在発生しているクラッシュを調査します。
- {{< ui >}}Errors{{< /ui >}}:
  バージョン別のエラー数やエラー率を確認し、現在発生しているエラーを調査します。
- {{< ui >}}Mobile vitals by version{{< /ui >}}:
  すべてのバージョンについて、低速なレンダリング、フリーズしたフレーム、アプリケーションの起動時間、メモリ使用量といった追加のモバイル KPI が強調表示されます。

{{< img src="real_user_monitoring/dashboards/dashboard-deployment-mobile.png" alt="すぐに使えるモバイルデプロイダッシュボード" style="width:100%" >}}

表示されるデータの詳細については、各プラットフォームのドキュメント([iOS RUM][5]、[Android RUM][6]、[React Native RUM][7]、[Flutter RUM][8])を参照します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/dash/integration/30697/synthetics---browser-test-performance
[2]: /ja/real_user_monitoring/setup/data_collected/?platform=browser
[3]: /ja/synthetics/browser_tests/
[4]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=browser#initialization-parameters
[5]: /ja/real_user_monitoring/setup/data_collected/?platform=ios
[6]: /ja/real_user_monitoring/setup/data_collected/?platform=android
[7]: /ja/real_user_monitoring/setup/data_collected/?platform=react_native
[8]: /ja/real_user_monitoring/setup/data_collected/?platform=flutter
[9]: /ja/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=browser#initialization-parameters