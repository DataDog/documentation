---
aliases:
- /ja/real_user_monitoring/ai_investigations/single_view_ai_investigation/
- /ja/real_user_monitoring/bits_ai/bits_chat/
description: Bits Chat に特定のビューが遅い理由を平易な言葉で尋ね、RUM(リアルユーザーモニタリング) のチャートを分析し、RUM のタスクを完了します。
further_reading:
- link: /real_user_monitoring/investigate_problems/troubleshoot_with_ai/
  tag: ドキュメント
  text: RUM の Bits
- link: /bits_ai/bits_chat/
  tag: ドキュメント
  text: Bits Chat
- link: /real_user_monitoring/investigate_problems/explore_retained_data/events/
  tag: ドキュメント
  text: イベントサイドパネルを表示
title: RUM で Bits Chat を使用
---
## 概要 {#overview}

[Bits Chat][1] はすべての RUM ページで利用できます。Bits Chat は、現在表示しているページとその内容をコンテキストとして使用し、トレース、ログ、プロファイルと併せて RUM データをクエリできます。次のような用途に使用できます。

- [特定のビューが遅い理由を調べる](#find-out-why-a-view-is-slow)
- [チャートを分析する](#analyze-a-chart)
- [質問をしてタスクを完了する](#ask-questions-and-complete-tasks)

## ビューが遅い理由を調べる {#find-out-why-a-view-is-slow}

1. [RUM Explorer][2] または [Session Replay][3] でビューを開きます。
2. ビューサイドパネルのパフォーマンスセクションで、[**Ask Bits**](Bits に質問) をクリックします。

Bits Chat が開き、その特定のページ読み込みを調査します。[リソース][4]、[ロングタスク][5]、[エラー][6]、[ユーザーアクション][7] からビューの読み込みタイムラインを再構築し、根本原因について次の 4 つのソースを調査します。

| ソース | Bits が調査する内容 |
|---|---|
| アプリのパフォーマンス | メインスレッドの競合、コード実行、レンダリングの遅延などのクライアント側の問題。|
| サードパーティ | アプリケーションによって読み込まれるサードパーティスクリプトおよびライブラリの影響。|
| サーバーサイド | [相関する APM(アプリケーションパフォーマンスモニタリング) トレース][8] を使用して調べる、ビューに影響を与えたバックエンドのレイテンシとサーバーサイドのエラー。|
| 環境 | ユーザーのデバイスおよびネットワークの状態。|

Bits は、元となるイベントへのリンクを添えて、優先順位を付けた調査結果を返します。その後、`Is this happening to other users on this page?` や `Which backend endpoint is the slowest here?` といった追加の質問ができます。

{{< img src="real_user_monitoring/bits_ai/ask-bits-view.png" alt="[Ask Bits] をクリックした後、Bits Chat が開き、ページの読み込み遅延に関する優先順位付きの調査結果が表示されたビューサイドパネル。" style="width:100%;" >}}

## チャートを分析する {#analyze-a-chart}

RUM のサマリーページで、バイタルのチャートまたはエラー率のチャートにある [**Analyze with Bits AI**](Bits AI で分析) をクリックします。Bits Chat は、メトリクスの傾向とその要因を要約します。

{{< img src="real_user_monitoring/bits_ai/analyze-with-bits-chart.png" alt="インスペクトモードで開かれた RUM の読み込み時間チャート。Bits Chat が過去 1 か月のメトリクスの傾向を要約しています。" style="width:100%;" >}}

## 質問をしてタスクを完了する {#ask-questions-and-complete-tasks}

どの RUM ページからでも、フロントエンドについて Bits Chat に平易な言葉で質問し、RUM のタスクを代わりに完了するよう依頼できます。例: 

- `Which pages in this application have the worst INP right now, and which interactions cause it?`
- `Find sessions with 5xx errors on the checkout page in the last hour, grouped by error type.` RUM Explorer で、Bits が代わりにクエリを適用します。
- `Which functions are slowing down my LCP?`RUM プロファイリングページでこれを質問します。
- `Create a retention filter that keeps 25% of sessions with errors.`
- `Create an operation that tracks checkout from the cart page to the order confirmation page.`

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/bits_ai/bits_chat/
[2]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
[3]: /ja/session_replay/
[4]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=browser
[5]: /ja/real_user_monitoring/setup/data_collected/?platform=browser#long-task-timing-attributes
[6]: /ja/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[7]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=browser
[8]: /ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/