---
aliases:
- /ja/real_user_monitoring/mobile_and_tv_monitoring/kotlin_multiplatform
description: Kotlin Multiplatform プロジェクトから RUM (リアルユーザーモニタリング) およびエラー追跡データを収集します。
further_reading:
- link: /real_user_monitoring/application_monitoring/kotlin_multiplatform/advanced_configuration
  tag: ドキュメント
  text: RUM Kotlin Multiplatform の高度な設定
- link: https://github.com/DataDog/dd-sdk-kotlin-multiplatform
  tag: ソースコード
  text: dd-sdk-kotlin-multiplatform のソースコード
- link: /real_user_monitoring
  tag: ドキュメント
  text: Datadog RUM を探索する
- link: https://www.datadoghq.com/blog/kotlin-multiplatform-sdk/
  tag: ブログ
  text: Datadog RUM と Kotlin Multiplatform サポートでクロスプラットフォームモバイルアプリを最適化する
title: Kotlin Multiplatform の監視
---
## 概要 {#overview}

Datadog Real User Monitoring (RUM) を使用すると、アプリケーションの個々のユーザーのリアルタイムのパフォーマンスとユーザーアクティビティを可視化および分析できます。

Datadog Kotlin Multiplatform SDK (ソフトウェア開発キット) は、Android 5.0 以降 (API (アプリケーションプログラミングインターフェース) レベル 21) および iOS v12 以降をサポートしています。

## Kotlin Multiplatform アプリケーションの監視を開始する {#start-monitoring-kotlin-multiplatform-applications}

Kotlin Multiplatform で RUM の使用を開始するには、アプリケーションを作成し、Kotlin Multiplatform SDK を設定します。

{{< whatsnext desc="このセクションには、以下のトピックが含まれています。">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=kotlin_multiplatform">}}<u>セットアップ</u>: Kotlin Multiplatform SDK のセットアップ方法、バックグラウンドイベントの追跡、およびデバイスがオフラインの時のデータ送信方法について説明します。{{< /nextlink >}}
  {{< nextlink href="/error_tracking/frontend/mobile/kotlin-multiplatform">}}<u>クラッシュレポート</u>: ANR (Application Not Responding) 検出とクラッシュレポートを追加し、難読化解除されたスタックトレースを取得して、実装をテストします。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=kotlin_multiplatform">}}<u>高度な設定</u>: ユーザーセッションの拡充、イベントとデータの管理、カスタムグローバル属性とウィジェットの追跡、初期化パラメーターの確認、RUM イベントの変更や破棄などを行います。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=kotlin_multiplatform">}}<u>UI (ユーザーインターフェース) レイテンシーの追跡</u>: ビューのタイミングとモバイルバイタルを監視し、ユーザーの視点からアプリのパフォーマンスを把握します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=kotlin_multiplatform">}}<u>フラストレーションシグナル</u>: Kotlin Multiplatform アプリケーションでユーザーが最もストレスを感じる箇所を特定します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=kotlin_multiplatform">}}<u>Web ビューの追跡</u>: Web ビューを監視し、モバイルアプリケーションの死角を排除します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/integrated_libraries/?platform=kotlin_multiplatform">}}
  <u>統合ライブラリ</u>: Kotlin Multiplatform アプリケーション用の統合ライブラリをインポートします。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=kotlin_multiplatform">}}
  <u>トラブルシューティング</u>: Kotlin Multiplatform SDK でよくある問題の対処方法を説明します。{{< /nextlink >}}
{{< /whatsnext >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}