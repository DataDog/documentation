---
description: .NET MAUI プロジェクトから RUM およびエラー追跡データを収集します。
further_reading:
- link: /real_user_monitoring/application_monitoring/maui/advanced_configuration
  tag: ドキュメント
  text: RUM .NET MAUI の高度な構成
- link: /real_user_monitoring
  tag: ドキュメント
  text: Datadog RUM を探索する
- link: https://www.datadoghq.com/blog/monitor-dotnet-maui-apps-datadog-rum/
  tag: ブログ
  text: Datadog RUM で .NET MAUI アプリを監視する
- link: https://github.com/DataDog/dd-sdk-maui
  tag: ソースコード
  text: dd-sdk-maui のソースコード
title: .NET MAUI の監視
---
## 概要 {#overview}

Datadog Real User Monitoring (RUM) を使用すると、アプリケーションの個々のユーザーのリアルタイムのパフォーマンスとユーザーアクティビティを可視化および分析できます。

Datadog .NET MAUI SDK は、.NET 9.0 および .NET 10.0 をサポートしており、iOS 15.0 以降および Android API レベル 23 以降に対応しています。

## .NET MAUI アプリケーションの監視を開始する {#start-monitoring-net-maui-applications}

.NET MAUI で RUM の使用を開始するには、アプリケーションを作成し、.NET MAUI SDK を構成します。

{{< whatsnext desc="このセクションには、以下のトピックが含まれています。">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=maui">}}<u>セットアップ</u>: .NET MAUI SDK のセットアップ方法と、デバイスがオフラインのときにデータを送信する方法について説明します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/maui/error_tracking">}}<u>クラッシュレポート</u>: クラッシュレポートを追加し、難読化を解除したスタックトレースを取得してから、実装をテストします。{{< /nextlink>}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=maui">}}<u>高度な構成</u>: ユーザーセッションの強化、イベントとデータの管理、カスタムグローバル属性の追跡、RUM イベントの変更や破棄などを行います。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/data_collected/?platform=maui">}}<u>収集されるデータ</u>: RUM .NET MAUI SDK が収集するデータを確認します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=maui">}}<u>UI レイテンシーの追跡</u>: モバイルアプリケーションに関するインサイトを計算するのに役立つモバイルバイタルを表示します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=maui">}}<u>フラストレーションシグナル</u>: .NET MAUI アプリケーションでユーザーが最もストレスを感じている箇所を特定します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=maui">}}<u>トラブルシューティング</u>: .NET MAUI SDK でよくある問題のトラブルシューティング。{{< /nextlink >}}
{{< /whatsnext >}}

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}