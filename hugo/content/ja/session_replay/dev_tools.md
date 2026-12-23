---
aliases:
- /ja/session_replay/browser/dev_tools
- /ja/session_replay/mobile/dev_tools
- /ja/real_user_monitoring/session_replay/dev_tools
- /ja/real_user_monitoring/session_replay/mobile/dev_tools
- /ja/product_analytics/session_replay/mobile/dev_tools
description: Session Replay Dev Tools を使用して、セッション記録をデバッグし、調査します。
further_reading:
- link: /session_replay/
  tag: ドキュメント
  text: Session Replay
- link: https://www.datadoghq.com/blog/default-privacy-session-replay/
  tag: ブログ
  text: Session Replay のデフォルトのプライバシー設定によるユーザーデータの難読化
title: Session Replay Dev Tools
---
## 概要 {#overview}

Dev Tools は、アプリケーションの問題のトラブルシューティングに役立つ、Session Replay に組み込まれたデバッグパネルです。これを使用して、問題を自分で再現することなく、問題の特定、リクエストの追跡、パフォーマンスのボトルネックの把握を行うことができます。Dev Tools は、保持されている [RUM][1](リアルユーザーモニタリング) セッションでのみ利用できます。Dev Tools を使用するために設定を行う必要はありません。

## Dev Tools {#dev-tools}

Dev Tools にアクセスするには、Session Replay ビューの [{{< ui >}}Dev Tools{{< /ui >}}] ボタンをクリックします。[{{< ui >}}</> Dev Tools{{< /ui >}}] ボタンは、[{{< ui >}}Share{{< /ui >}}] ボタンの右側に表示されます。リプレイに関するパフォーマンスデータ、コンソールログ、エラー、属性を表示できます。

### パフォーマンス {#performance}

[{{< ui >}}Performance{{< /ui >}}] タブには、セッション内のイベント (アクション、エラー、リソース、長時間タスクなど) のウォーターフォールとタイムスタンプが表示されます。

[{{< ui >}}Action Name{{< /ui >}}] や [{{< ui >}}Resource Type{{< /ui >}}] などのフィルターを選択して適用し、表示されるリソースとイベントタイプの範囲を変更します。ウォーターフォールのスライダーをドラッグ＆ドロップして、時間範囲を拡大することもできます。

{{< img src="real_user_monitoring/session_replay/dev_tools/performance-filters-2.mp4" alt="パフォーマンスフィルター" video="true" style="width:60%;">}}

### コンソール {#console}

[{{< ui >}}Console{{< /ui >}}] タブには、各ビューの [Web ブラウザから収集されたログ][2] とエラーがすべて表示されます。

[{{< ui >}}Error{{< /ui >}}]、[{{< ui >}}Warn{{< /ui >}}]、[{{< ui >}}Info{{< /ui >}}]、[{{< ui >}}Debug{{< /ui >}}] をクリックして、重大度に基づいてログをフィルタリングします。[Log Explorer][3] でこれらのログを検索するには、[{{< ui >}}View in Log Explorer{{< /ui >}}] をクリックします。

{{< img src="real_user_monitoring/session_replay/dev_tools/dev-tools-console-1.png" alt="コンソールの [View in Log Explorer](ログエクスプローラーで表示) ボタン" style="width:50%;">}}

Log Explorer が別のタブで開き、検索クエリが事前に入力されます。

### エラー {#errors}

[{{< ui >}}Errors{{< /ui >}}] タブには、セッションに関連する [RUM エラー][4] と [Error Tracking][5] の問題が表示されます。

{{< img src="real_user_monitoring/session_replay/dev_tools/dev-tools-errors.png" alt="エラータブ" style="width:100%;">}}

### 属性 {#attributes}

[{{< ui >}}Attributes{{< /ui >}}] タブには、セッションに関連するすべての属性が表示されます。詳細については、[デフォルト属性][6] を参照してください。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
[2]: /ja/logs/log_collection/javascript/
[3]: /ja/logs/explorer/
[4]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser
[5]: /ja/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[6]: /ja/real_user_monitoring/setup/data_collected/?platform=browser#default-attributes