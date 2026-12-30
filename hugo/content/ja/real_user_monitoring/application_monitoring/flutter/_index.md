---
aliases:
- /ja/real_user_monitoring/flutter/mobile_and_tv_monitoring
- /ja/real_user_monitoring/mobile_and_tv_monitoring/flutter
description: RUM(Real User Monitoring) を使用して Flutter アプリケーションを監視し、iOS および Android
  プラットフォーム全体でパフォーマンス、ユーザーアクティビティ、エラーを追跡します。
further_reading:
- link: /real_user_monitoring/application_monitoring/flutter/advanced_configuration
  tag: ドキュメント
  text: RUM Flutter の高度な設定
- link: https://github.com/DataDog/dd-sdk-flutter
  tag: ソースコード
  text: dd-sdk-flutter のソースコード
- link: /real_user_monitoring
  tag: ドキュメント
  text: Datadog RUM を探索する
title: Flutter の監視
---
## 概要 {#overview}

Datadog Real User Monitoring (RUM) を使用すると、アプリケーションの個々のユーザーのリアルタイムのパフォーマンスとユーザーアクティビティを可視化および分析できます。

## Flutter アプリケーションの監視を開始する {#start-monitoring-flutter-applications}

Flutter 向け RUM の利用を開始するには、アプリケーションを作成し、Flutter SDK(ソフトウェア開発キット) を設定します。

{{< whatsnext desc="このセクションには、以下のトピックが含まれています。">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=flutter">}}<u>セットアップ</u>: Flutter SDK のセットアップ方法、バックグラウンドイベントの追跡、デバイスがオフラインのときのデータ送信方法について説明します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/flutter/error_tracking">}}<u>クラッシュレポート</u>: ANR(Application Not Responding) 検出とクラッシュレポートを追加し、難読化解除されたスタックトレースを取得して、実装をテストします。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=flutter">}}<u>高度な設定</u>: ユーザーセッションの拡充、イベントとデータの管理、カスタムグローバル属性とウィジェットの追跡、初期化パラメータの確認、RUM イベントの変更や削除などを行います。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=flutter">}}<u>UI(ユーザーインターフェース) レイテンシーの追跡</u>: ビューの表示時間とモバイルバイタルを監視し、ユーザーの視点からアプリのパフォーマンスを把握します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=flutter">}}<u>フラストレーションシグナル</u>: Flutter アプリケーションでユーザーが最もストレスを感じる箇所を特定します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=flutter">}}
  <u>Web ビューの追跡</u>: Web ビューを監視し、モバイルアプリケーションの死角をなくします。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/integrated_libraries/?platform=flutter">}}
  <u>統合ライブラリ</u>: Flutter アプリケーション用の統合ライブラリをインポートします。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=flutter">}}
  <u>トラブルシューティング</u>: Flutter SDK でよくある問題のトラブルシューティング。{{< /nextlink >}}
{{< /whatsnext >}}