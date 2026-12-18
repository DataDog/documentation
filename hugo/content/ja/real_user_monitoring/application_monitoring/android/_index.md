---
aliases:
- /ja/real_user_monitoring/mobile_and_tv_monitoring/android
description: RUM (リアルユーザーモニタリング) を使用して Android および Android TV アプリケーションを監視し、ユーザーアクティビティの可視化、パフォーマンスの追跡、リアルタイムのユーザーエクスペリエンスの分析を行います。
further_reading:
- link: /real_user_monitoring/application_monitoring/android/advanced_configuration
  tag: ドキュメント
  text: RUM Android の高度な設定
- link: https://github.com/DataDog/dd-sdk-android
  tag: ソースコード
  text: dd-sdk-android のソースコード
- link: /real_user_monitoring
  tag: ドキュメント
  text: Datadog RUM を探索する
title: Android および Android TV の監視
---
## 概要 {#overview}

Datadog Real User Monitoring (RUM) を使用すると、アプリケーションの個々のユーザーのリアルタイムのパフォーマンスとユーザーアクティビティを可視化および分析できます。

Datadog Android SDK は、Android 6.0 以降 (API レベル 23) および Android TV をサポートしています。Java または Kotlin を使用して記述された Android アプリで動作します。

## Android アプリケーションの監視を開始する {#start-monitoring-android-applications}

Android 向け RUM を開始するには、アプリケーションを作成し、Android SDK を設定します。

{{< whatsnext desc="このセクションには、以下のトピックが含まれています。">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=android">}}<u>セットアップ</u>: Android SDK のセットアップ方法、バックグラウンドイベントの追跡方法、デバイスがオフラインのときにデータを送信する方法について学習します。{{< /nextlink >}}
  {{< nextlink href="/error_tracking/frontend/mobile/android">}}<u>クラッシュレポート</u>: ANR (アプリケーション応答なし) の検出とクラッシュレポートを追加し、難読化解除されたスタックトレースを取得して、実装をテストします。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_application_startups/?platform=android">}}<u>アプリケーション起動監視</u>: 初期表示までの時間や完全表示までの時間など、Android モバイルアプリケーションの起動パフォーマンスを測定します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android">}}<u>UI レイテンシーの追跡</u>: ビューのタイミングとモバイルバイタルを監視し、ユーザーの視点からアプリのパフォーマンスを把握します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android">}}<u>高度な設定</u>: ユーザーセッションの拡充、イベントとデータの管理、カスタムグローバル属性とウィジェットの追跡、初期化パラメータの確認、RUM イベントの変更や破棄などを行います。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=android">}}<u>フラストレーションシグナル</u>: Android アプリケーションでユーザーが最も強く不満を感じる箇所を特定します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=android">}}<u>Web View トラッキング</u>: Web View を監視し、モバイルアプリケーションの死角を排除します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/integrated_libraries/?platform=android">}}
  <u>統合ライブラリ</u>: Android および Android TV アプリケーション向けの統合ライブラリをインポートします。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=android">}}
  <u>トラブルシューティング</u>: Android SDK でよくある問題のトラブルシューティング方法を説明します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/android/jetpack_compose_instrumentation">}}<u>Jetpack Compose のインストルメンテーション</u>: Datadog Gradle Plugin を使用して、Jetpack Compose を手動または自動でインストルメントします。{{< /nextlink >}}
{{< nextlink href="/real_user_monitoring/reference/sdk_performance_impact/?platform=android">}}<u>SDK のパフォーマンスへの影響</u>: SDK がアプリケーションのパフォーマンスに与える影響について学びます。{{< /nextlink >}}
{{< /whatsnext >}}