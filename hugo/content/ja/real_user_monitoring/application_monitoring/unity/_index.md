---
aliases:
- /ja/real_user_monitoring/mobile_and_tv_monitoring/setup/unity/
- /ja/real_user_monitoring/mobile_and_tv_monitoring/unity
description: Unity プロジェクトから RUM と Error Tracking のデータを収集します。
further_reading:
- link: /real_user_monitoring/reference/troubleshooting/?platform=unity
  tag: ドキュメント
  text: RUM Unity のトラブルシューティング
- link: https://github.com/DataDog/unity-package
  tag: ソースコード
  text: Datadog SDK Unity パッケージのソースコード
- link: /real_user_monitoring
  tag: ドキュメント
  text: Datadog RUM を詳しく見る
- link: https://www.datadoghq.com/blog/datadog-rum-unity-sdk/
  tag: ブログ
  text: Datadog RUM の Unity サポートでゲームアプリのパフォーマンスを向上させる
title: Unity モニタリング
---
## 概要 {#overview}

Datadog Real User Monitoring (RUM) を使用すると、アプリケーションの個々のユーザーのリアルタイムのパフォーマンスとユーザーアクティビティを可視化および分析できます。

## Unity アプリケーションの監視を開始する {#start-monitoring-unity-applications}

Unity 向け RUM の利用を開始するには、アプリケーションを作成し、Unity SDK を構成します。

{{< whatsnext desc="このセクションには、以下のトピックが含まれています。">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=unity">}}<u>セットアップ</u>: Unity SDK のセットアップ、バックグラウンドイベントの追跡、デバイスがオフラインのときのデータ送信の方法について説明します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/unity/error_tracking">}}<u>クラッシュレポート</u>: ネイティブのクラッシュレポート機能を追加し、難読化が解除されたスタックトレースを取得して、実装をテストします。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=unity">}}<u>高度な構成</u>: ユーザーセッションのエンリッチメント、イベントとデータの管理、カスタムグローバル属性とウィジェットの追跡、初期化パラメーターの確認、RUM イベントの変更や破棄などを行います。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/data_collected/?platform=unity">}}<u>収集されるデータ</u>: Unity SDK が収集するデータを確認します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=unity">}}<u>UI レイテンシーの追跡</u>: モバイルアプリケーションに関するインサイトを得るのに役立つモバイルバイタルを表示します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=unity">}}<u>トラブルシューティング</u>: Unity SDK でよくある問題のトラブルシューティング。{{< /nextlink >}}
{{< /whatsnext >}}