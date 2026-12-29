---
algolia:
  tags:
  - rum logs
aliases:
- /ja/real_user_monitoring/correlate_with_other_telemetry/logs/
description: RUM(リアルユーザーモニタリング) イベントとログを関連付けることで、アプリケーションスタック全体のフロントエンドおよびバックエンドの問題を完全に可視化できます。
further_reading:
- link: https://www.datadoghq.com/blog/real-user-monitoring-with-datadog/
  tag: ブログ
  text: リアルユーザーモニタリング
- link: /logs/guide/ease-troubleshooting-with-cross-product-correlation/
  tag: ガイド
  text: 製品横断の関連付けでトラブルシューティングを容易に
title: RUM とフロントエンドログの関連付け
---
## 概要 {#overview}

RUM とログの統合により、アプリケーションの状態を完全に可視化できます。

{{< img src="real_user_monitoring/correlate_rum_and_logs/rum_browser_logs.png" alt="RUM アクション内のブラウザログ" style="width:100%;" >}}

RUM からのフロントエンドデータに加え、バックエンド、インフラストラクチャ、ログ情報を活用して、スタック内のあらゆる場所で問題を特定し、ユーザーがどのような体験をしているかを把握します。

RUM イベントを Datadog に送信し始めるには、[RUM のセットアップ][1]を参照します。

## RUM とログの関連付け{#how-is-rum-correlated-with-logs}

ログと RUM イベントは自動的に関連付けられます。`session_id`や `view.id`などの[共有属性][2]により、サンプリングやフィルタリングの設定が異なる場合でも、ログと RUM イベントの関連付けが維持されます。

詳細については、[RUM と Session Replay の請求][3]を参照します。
**Browser Logs** を関連付けるには、[RUM Browser SDK と Logs SDK の設定を一致させます][4]。

## セットアップ手順 {#setup-instructions}

ログのセットアップページにアクセスするには、プラットフォームに応じて以下のリンクを選択します。

{{< card-grid card_width="200" >}}
  {{< image-card href="/logs/log_collection/javascript" src="integrations_logos/javascript_large.svg" alt="browser" >}}
  {{< image-card href="/logs/log_collection/android" src="integrations_logos/android_large.svg" alt="Android" >}}
  {{< image-card href="/logs/log_collection/ios" src="integrations_logos/ios_large.svg" alt="iOS" >}}
  {{< image-card href="/logs/log_collection/flutter/" src="integrations_logos/flutter_large.svg" alt="flutter" >}}
  {{< image-card href="/logs/log_collection/reactnative" src="integrations_logos/react-native_large.svg" alt="React Native" >}}
  {{< image-card href="/logs/log_collection/kotlin_multiplatform" src="integrations_logos/kotlin-multiplatform_large.svg" alt="Kotlin Multiplatform" >}}
  {{< image-card href="/logs/log_collection/cpp" src="integrations_logos/cpp_large.svg" alt="C++" >}}
  {{< image-card href="/logs/log_collection/roku" src="integrations_logos/roku_large.svg" alt="Roku" >}}
  {{< image-card href="/logs/log_collection/unity" src="integrations_logos/rum-unity_large.svg" alt="Unity" >}}
  {{< image-card href="/logs/log_collection/maui" src="integrations_logos/maui_large.svg" alt=".NET MAUI" >}}
{{< /card-grid >}}

## 参考文献 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/setup/
[2]: /ja/logs/guide/ease-troubleshooting-with-cross-product-correlation/#correlate-frontend-products
[3]: /ja/account_management/billing/rum/#how-do-you-view-logs-from-the-browser-collector-in-rum
[4]: /ja/logs/log_collection/javascript/#initialization-parameters