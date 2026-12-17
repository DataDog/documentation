---
aliases:
- /ja/real_user_monitoring/bits_ai/investigate_regressions/
description: RUM バイタルチャートの異常から Bits Investigation を開始するか、Bits に RUM モニターのアラートを自動的に調査させます。
further_reading:
- link: /real_user_monitoring/investigate_problems/troubleshoot_with_ai/
  tag: ドキュメント
  text: RUM における Bits
- link: /bits_ai/bits_investigation/investigate_issues/
  tag: ドキュメント
  text: Bits Investigation で問題を調査
- link: /monitors/types/real_user_monitoring/
  tag: ドキュメント
  text: RUM モニター
title: Bits AI で回帰とアラートを調査
---
## 概要 {#overview}

パフォーマンスメトリックが突然低下した場合、以下の 2 つの方法で根本原因を特定できます。

- [異常を調査](#investigate-an-anomaly-on-a-vital-chart): RUM がバイタルチャートで検知した異常を対象にします。
- [自動調査を有効化](#automatically-investigate-rum-monitor-alerts): RUM モニターで有効にすると、モニターがアラートを発した直後に Bits が調査を開始します。

## バイタルチャートの異常を調査 {#investigate-an-anomaly-on-a-vital-chart}

RUM は、ブラウザアプリケーションの RUM サマリーページの Core Web Vitals チャートに対して異常検知を実行します。バイタルが予期せず低下すると、RUM はチャート上でその異常の時間範囲を強調表示し、その下に **[Anomaly · Investigate](異常 · 調査)** ボタンを表示します。

{{< img src="real_user_monitoring/bits_ai/anomaly-investigate.png" alt="ピンク色で強調表示された異常な期間と、チャートの下にある [Anomaly · Investigate] ボタンが表示された First Contentful Paint チャート。" style="width:50%;" >}}

調査を開始するには、**[Anomaly · Investigate]** をクリックします。Bits Investigation が新しいタブで開き、バイタル、アクティブなクエリとビュー、チャートの時間枠、および異常の開始と終了が表示されます。Bits は、異常が発生した期間を前後の期間と比較して、何が変化したか、またどのリリース、ページ、またはユーザーセグメントが影響を受けたかを説明します。

**注**: Largest Contentful Paint や Cumulative Layout Shift の増加など、パフォーマンスの悪化のみが強調表示されます。改善は異常としてフラグ付けされません。

## RUM モニターのアラートを自動的に調査 {#automatically-investigate-rum-monitor-alerts}

Bits Investigation は [RUM モニター][1]をサポートしています。RUM モニターで自動調査を有効にすると、モニターがアラート状態に移行するたびに Bits が調査を開始するため、オンコールエンジニアがアラートを開いた時点で根本原因とその根拠を確認できます。

RUM モニターで自動調査を有効にするには: 

1. [RUM モニター][2]を作成または編集します。
2. **[Configure notifications & automations](通知と自動化の設定)** で、**[Investigate with Bits](Bits で調査)** を **[Enabled](有効)** に切り替えます。
3. モニターを保存します。

{{< img src="real_user_monitoring/bits_ai/monitor-auto-investigate.png" alt="モニターアラートを自動的に調査するために [Enabled] に切り替えた、モニターエディターの [Investigate with Bits] 設定。" style="width:100%;" >}}

個別の RUM モニターアラートから手動で調査を開始することもできます。利用可能なすべてのエントリーポイントと自動調査をトリガーする条件については、[問題を調査する][3]を参照してください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/monitors/types/real_user_monitoring/
[2]: https://app.datadoghq.com/monitors/create/rum
[3]: /ja/bits_ai/bits_investigation/investigate_issues/#enable-automatic-investigations