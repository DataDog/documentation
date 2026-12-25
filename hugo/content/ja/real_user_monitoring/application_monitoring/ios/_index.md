---
aliases:
- /ja/real_user_monitoring/ios/mobile_and_tv_monitoring
- /ja/real_user_monitoring/mobile_and_tv_monitoring/ios
description: Apple プラットフォームのアプリケーションから RUM (Real User Monitoring) とエラー追跡のデータを収集します。
further_reading:
- link: /real_user_monitoring/application_monitoring/ios/advanced_configuration
  tag: ドキュメント
  text: RUM iOS の高度な設定
- link: https://github.com/DataDog/dd-sdk-ios
  tag: ソースコード
  text: dd-sdk-ios のソースコード
- link: /real_user_monitoring
  tag: ドキュメント
  text: Datadog RUM を探索する
title: Apple プラットフォームの監視
---
## 概要 {#overview}

Datadog Real User Monitoring (RUM) を使用すると、アプリケーションの個々のユーザーについて、リアルタイムのパフォーマンスとユーザーアクティビティを可視化して分析できます。

## Apple プラットフォームのアプリケーションの監視を開始する {#start-monitoring-apple-platform-applications}

Apple プラットフォーム向け RUM の利用を開始するには、アプリケーションを作成し、iOS SDK を設定します。Datadog iOS SDK は、[サポートされているバージョン][1]に記載されているすべてのプラットフォームに対応しています。

{{< whatsnext desc="このセクションには、以下のトピックが含まれています。">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=ios">}}<u>セットアップ</u>: iOS SDK をアプリケーションに追加して初期化し、追跡への同意を設定して、RUM を有効にします。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/ios/error_tracking">}}<u>クラッシュレポート</u>: クラッシュレポートを追加し、難読化を解除したスタックトレースを取得して、実装をテストします。{{< /nextlink >}}
   {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_application_startups/?platform=ios">}}<u>アプリケーション起動の監視</u>: 初期表示までの時間や完全表示までの時間など、Apple プラットフォームでのアプリケーション起動パフォーマンスを測定します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=ios">}}<u>UI レイテンシーの追跡</u>: ビューの表示時間とモバイルバイタルを監視し、ユーザーの視点からアプリのパフォーマンスを把握します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=ios">}}<u>高度な設定</u>: iOS SDK の初期化パラメーターを確認します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=ios">}}<u>フラストレーションシグナル</u>: Apple プラットフォームのアプリケーションで、ユーザーが最もつまずきやすい箇所を特定します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=ios">}}<u>Web ビューの追跡</u>: Web ビューを監視し、モバイルアプリケーションの死角をなくします。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/additional_plugins/?platform=ios">}}
  <u>統合ライブラリ</u>: Apple プラットフォーム向けアプリケーションで使用できる統合ライブラリをインポートします。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=ios">}}
  <u>トラブルシューティング</u>: iOS SDK の一般的な問題に対処します。{{< /nextlink >}}
{{< /whatsnext >}}

[1]: /ja/real_user_monitoring/setup/install/?platform=ios#supported-versions