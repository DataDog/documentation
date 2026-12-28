---
algolia:
  tags:
  - error tracking
aliases:
- /ja/real_user_monitoring/error_tracking/
description: Webアプリケーションやモバイルアプリケーションから収集されたエラーを検索および管理する方法を学びます。
further_reading:
- link: https://www.datadoghq.com/blog/error-tracking/
  tag: ブログ
  text: Datadog Error Tracking でアプリケーションの問題を把握する
- link: https://www.datadoghq.com/blog/ios-crash-reporting-datadog
  tag: ブログ
  text: Datadog RUM で iOS のクラッシュを効率的にデバッグする
- link: https://www.datadoghq.com/blog/how-datadogs-tech-solutions-team-rum-session-replay/
  tag: ブログ
  text: Datadog の Technical Solutions チームが、RUM、Session Replay、Error Tracking を使用して顧客の問題を解決する方法
- link: https://www.datadoghq.com/blog/error-tracking-logs/
  tag: ブログ
  text: Datadog Error Tracking を使用してログ内のエラーを追跡し、トリアージする
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer
  tag: ドキュメント
  text: Error Tracking Explorer について学ぶ
- link: /monitors/types/error_tracking/
  tag: ドキュメント
  text: Error Tracking モニターを作成する
title: Web およびモバイルアプリケーション向け Error Tracking
---
## 概要 {#overview}

{{< img src="real_user_monitoring/error_tracking/rum-error-tracking-explorer-1.png" alt="Error Tracking Explorer での問題の詳細" style="width:100%;" >}}

{{% error-tracking-description %}}

RUM エラーによる問題には、スタックトレース、ユーザーセッションのタイムライン、およびメタデータ(ユーザーの場所、バージョン、クラッシュレポートに含めたカスタム属性など)が含まれます。

[Error Tracking Explorer][3] のドキュメントで、Error Tracking の主要機能を確認します。RUM の Error Tracking Explorer を表示するには、[{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Error Tracking{{< /ui >}}][1] に移動します。

## セットアップ {#setup}

{{< whatsnext desc="RUM 向け Datadog Error Tracking を開始するには、対応するドキュメントを参照します。" >}}
    {{< nextlink href="real_user_monitoring/setup/enable_rum/track_errors/?platform=browser" >}}ブラウザ{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/setup/enable_rum/track_errors/?platform=electron" >}}Electron{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/setup/enable_rum/track_errors/?platform=android" >}}Android{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/setup/enable_rum/track_errors/?platform=ios" >}}iOS{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/setup/enable_rum/track_errors/?platform=flutter" >}}Flutter{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/setup/enable_rum/track_errors/?platform=react_native" >}}React Native{{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_errors/?platform=react_native" >}}Expo{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/setup/enable_rum/track_errors/?platform=kotlin_multiplatform" >}}Kotlin Multiplatform{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/setup/enable_rum/track_errors/?platform=cpp" >}}C++{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/setup/enable_rum/track_errors/?platform=roku" >}}Roku{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/setup/enable_rum/track_errors/?platform=unity" >}}Unity{{< /nextlink >}}
    {{< nextlink href="real_user_monitoring/setup/enable_rum/track_errors/?platform=maui" >}}.NET MAUI{{< /nextlink >}}
{{< /whatsnext >}}

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/error-tracking
[3]: /ja/error_tracking/explorer