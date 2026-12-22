---
description: Electron アプリケーションから RUM(リアルユーザーモニタリング) と Error Tracking のデータを収集します。
further_reading:
- link: /real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron
  tag: ドキュメント
  text: RUM Electron の高度な設定
- link: https://github.com/DataDog/electron-sdk
  tag: ソースコード
  text: electron-sdk のソースコード
- link: /real_user_monitoring
  tag: ドキュメント
  text: Datadog RUM を探索する
title: Electron モニタリング
---
## 概要 {#overview}

Datadog Real User Monitoring (RUM) を使用すると、アプリケーションの個々のユーザーのリアルタイムのパフォーマンスとユーザージャーニーを可視化および分析できます。

Electron 向け RUM は、アプリケーションの次の両方のレイヤーを監視します: 

- Electron SDK はメインプロセスを監視します。トレースを収集するために、Datadog Node.js トレーサー `dd-trace-js` を使用します。
- Browser SDK はレンダラープロセスを監視します。

## はじめに {#get-started}

Electron 向け RUM を使い始めるには、アプリケーションを作成し、Electron SDK を設定します。

{{< whatsnext desc="このセクションには、以下のトピックが含まれます: ">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=electron">}}<u>セットアップ</u>: Electron SDK のセットアップ方法と、Datadog へのデータ送信方法について説明します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/electron/error_tracking">}}<u>Error Tracking</u>: メインプロセスのエラーやクラッシュを追跡し、難読化を解除したスタックトレースを取得します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron">}}<u>高度な設定</u>: 初期化パラメーターと許可されたレンダラーホストを設定します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/data_collected/?platform=electron">}}<u>収集されるデータ</u>: RUM Electron SDK によって収集されるデータを確認します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=electron">}}<u>トラブルシューティング</u>: 一般的なセットアップおよび実行時の問題を解決します。{{< /nextlink >}}
{{< /whatsnext >}}