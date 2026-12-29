---
cascade:
  site_support_id: rum_cpp
description: C および C++ アプリケーションから RUM (リアルユーザーモニタリング) と Error Tracking のデータを収集します。
further_reading:
- link: /real_user_monitoring/application_monitoring/cpp/advanced_configuration
  tag: ドキュメント
  text: RUM C / C++ の高度な設定
- link: https://github.com/DataDog/dd-sdk-cpp
  tag: ソースコード
  text: dd-sdk-cpp のソースコード
- link: /real_user_monitoring
  tag: ドキュメント
  text: Datadog RUM について詳しく見る
title: C / C++ のモニタリング
---
## 概要 {#overview}

Datadog Real User Monitoring (RUM) を使用すると、アプリケーションの各ユーザーが体験するパフォーマンスとユーザーアクティビティをリアルタイムで可視化し、分析できます。

## C / C++ アプリケーションの監視を開始する {#start-monitoring-c-c-applications}

C / C++ 向け RUM の利用を開始するには、アプリケーションを作成し、C++ SDK を設定します。

{{< whatsnext desc="このセクションには、以下のトピックが含まれています。">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=cpp">}}<u>セットアップ</u>: C++ SDK のセットアップ方法と、Datadog へのデータ送信方法について説明します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/cpp/error_tracking">}}<u>クラッシュレポート</u>: クラッシュレポートを追加し、難読化解除されたスタックトレースを取得します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=cpp">}}<u>高度な設定</u>: 追跡の同意、カスタム属性、サンプリング、イベントストレージを設定します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/data_collected/?platform=cpp">}}<u>収集されるデータ</u>: RUM C++ SDK によって収集されるデータを確認します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/cpp/advanced_build_configuration">}}<u>高度なビルド設定</u>: CMake 以外のプロジェクト向けに SDK をビルドし、ビルドオプションを設定します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=cpp">}}<u>トラブルシューティング</u>: 一般的なビルド、リンク、および実行時の問題について説明します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/cpp/supported_versions">}}<u>サポートされているバージョン</u>: サポートされているコンパイラ、オペレーティングシステム、およびアーキテクチャ。{{< /nextlink >}}
{{< /whatsnext >}}