---
aliases:
- /ja/real_user_monitoring/mobile_and_tv_monitoring/setup/react_native/
- /ja/real_user_monitoring/mobile_and_tv_monitoring/react_native
description: React Native プロジェクトから RUM (リアルユーザーモニタリング) と Error Tracking のデータを収集します。
further_reading:
- link: /real_user_monitoring/application_monitoring/react_native/advanced_configuration
  tag: ドキュメント
  text: RUM React Native の高度な設定
- link: https://github.com/DataDog/dd-sdk-reactnative
  tag: ソースコード
  text: dd-sdk-reactnative のソースコード
- link: /real_user_monitoring
  tag: ドキュメント
  text: Datadog RUM を探索する
title: React Native モニタリング
---
## 概要 {#overview}

Datadog Real User Monitoring (RUM) を使用すると、個々のユーザーが体験するアプリケーションのリアルタイムのパフォーマンスとユーザーのアクティビティを可視化し、分析できます。

## React Native アプリケーションの監視を開始する {#start-monitoring-react-native-applications}

React Native 向け RUM を開始するには、アプリケーションを作成し、React Native SDK (ソフトウェア開発キット) を設定します。

{{< whatsnext desc="このセクションには、以下のトピックが含まれています。">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=react_native">}}<u>セットアップ</u>: React Native SDK のセットアップ方法、バックグラウンドイベントの追跡、オフライン時のデータ送信方法について説明します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/react_native/error_tracking/">}}<u>クラッシュレポート</u>: ANR (アプリケーション応答なし) の検出とクラッシュレポートを追加し、難読化を解除したスタックトレースを取得して、実装をテストします。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=react_native">}}<u>高度な設定</u>: ユーザーセッションの拡充、イベントとデータの管理、カスタムグローバル属性とウィジェットの追跡、初期化パラメータの確認、RUM イベントの変更や破棄などを行います。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=react_native">}}<u>UI (ユーザーインターフェース) レイテンシーの追跡</u>: ビューのタイミングとモバイルバイタルを監視し、ユーザーの視点からアプリのパフォーマンスを把握します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=react_native">}}<u>フラストレーションシグナル</u>: React Native アプリケーションでユーザーが最も使いにくさを感じる箇所を特定します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=react_native">}}<u>Web ビュー追跡</u>: Web ビューを監視し、モバイルアプリケーションの死角をなくします。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/integrated_libraries/?platform=react_native">}}
  <u>統合ライブラリ</u>: React Native アプリケーション用の統合ライブラリをインポートします。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=react_native">}}
  <u>トラブルシューティング</u>: React Native SDK でよくある問題の対処方法を説明します。{{< /nextlink >}}
{{< /whatsnext >}}