---
aliases:
- /ja/error_tracking/standalone_frontend/
further_reading:
- link: /error_tracking/standalone_frontend/collecting_browser_errors/
  tag: ドキュメント
  text: ブラウザエラーの収集
- link: /error_tracking/explorer/
  tag: ドキュメント
  text: Error Tracking Explorer を使い始める
- link: /error_tracking/issue_states/
  tag: ドキュメント
  text: Error Tracking のイシューの状態とワークフロー
is_beta: true
private: false
title: フロントエンドの Error Tracking
---
## 概要 {#overview}

{{< img src="real_user_monitoring/error_tracking/rum-et-explorer.png" alt="Error Tracking エクスプローラーにおける課題の詳細" style="width:100%;" >}}

Datadog が収集したエラーを継続的に監視することは、システムの健全性を維持するために不可欠です。個別のエラーイベントが多数存在する場合、トラブルシューティングのためにエラーの優先順位を付けることが困難になります。

Error Tracking は、数千もの類似したエラーを 1 つのイシューにグループ化することで、デバッグを簡素化します。Error Tracking では、以下のことが可能です。

- 致命的なエラーの追跡、トリアージ、デバッグを行う
- 類似したエラーをイシューにグループ化して重要なエラーを特定し、ノイズを削減する
- Error Tracking のイベント（エラー件数が多い場合や新規のイシューなど）に monitor を設定する
- イシューを長期的に追跡し、いつ最初に発生したか、現在も継続しているか、どの程度の頻度で発生しているかを把握する
- ユーザーがエラーに至るまでの操作の詳細なタイムラインを確認し、エラーの再現と解決のプロセスを簡素化する

## セットアップ{#setup}
{{< whatsnext desc="Datadog Error Tracking を開始するには、以下のセットアップオプションのいずれかを選択してください。" >}}
    {{< nextlink href="/agentic_onboarding/" >}}Agentic Onboarding（フロントエンドのみ）{{< /nextlink >}}
    {{< nextlink href="error_tracking/frontend/browser" >}}ブラウザ{{< /nextlink >}}
    {{< nextlink href="error_tracking/frontend/mobile/android" >}}Android{{< /nextlink >}}
    {{< nextlink href="error_tracking/frontend/mobile/ios" >}}iOS{{< /nextlink >}}
    {{< nextlink href="error_tracking/frontend/mobile/expo" >}}Expo{{< /nextlink >}}
    {{< nextlink href="error_tracking/frontend/mobile/reactnative" >}}React Native{{< /nextlink >}}
    {{< nextlink href="error_tracking/frontend/mobile/flutter" >}}Flutter{{< /nextlink >}}
    {{< nextlink href="error_tracking/frontend/mobile/kotlin_multiplatform" >}}Kotlin Multiplatform{{< /nextlink >}}
    {{< nextlink href="error_tracking/frontend/logs" >}}ログ{{< /nextlink >}}
{{< /whatsnext >}}

## 参考資料 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}