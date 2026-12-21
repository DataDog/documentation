---
aliases:
- /ja/real_user_monitoring/bits_ai/investigate_regressions/
description: RUM バイタルチャート上の異常から Bits Investigation を開始するか、Bits に RUM モニターのアラートを自動的に調査させます。
further_reading:
- link: /real_user_monitoring/investigate_problems/troubleshoot_with_ai/
  tag: ドキュメント
  text: RUM における Bits
- link: /bits_ai/bits_investigation/investigate_issues/
  tag: ドキュメント
  text: Bits Investigation による問題の調査
- link: /monitors/types/real_user_monitoring/
  tag: ドキュメント
  text: RUM モニター
- link: https://www.datadoghq.com/blog/rum-bits-ai/
  tag: ブログ
  text: Datadog RUM の AI を活用した調査と検索によるトラブルシューティング
title: Bits AI による性能の後退とアラートの調査
---
## 概要 {#overview}

パフォーマンスメトリクスが突然低下した場合、以下の2つの方法で根本原因を特定できます。

- [RUM がバイタルチャート上で検出した異常を調査する](#investigate-an-anomaly-on-a-vital-chart)。
- [RUM モニターの自動調査を有効にする](#automatically-investigate-rum-monitor-alerts)と、モニターがアラートを発するとすぐに Bits が調査を開始します。

## バイタルチャート上の異常の調査 {#investigate-an-anomaly-on-a-vital-chart}

RUM は、ブラウザアプリケーションの RUM サマリーページにある Core Web Vitals チャートに対して異常検知を実行します。バイタルが予期せず低下すると、RUM はチャート上で異常が発生した時間範囲を強調表示し、その下に [**Anomaly · Investigate**](異常を調査) ボタンを表示します。

{{< img src="real_user_monitoring/bits_ai/anomaly-investigate.png" alt="First Contentful Paint チャートでは、異常な期間がピンク色で強調表示され、チャートの下に [Anomaly · Investigate] ボタンが表示されています。" style="width:50%;" >}}

調査を開始するには、[**Anomaly · Investigate**] をクリックします。Bits Investigation が新しいタブで開き、バイタル、アクティブなクエリとビュー、チャートの期間、および異常の開始時刻と終了時刻が表示されます。Bits は、異常が発生した期間と前後の期間を比較して、何が変化したのか、どのリリース、ページ、またはユーザーセグメントが影響を受けたのかを説明します。

**注**: Largest Contentful Paint や Cumulative Layout Shift の増加など、パフォーマンスの悪化のみが強調表示されます。改善は異常としてフラグが立てられません。

## RUM モニターのアラートの自動調査 {#automatically-investigate-rum-monitor-alerts}

Bits Investigation は [RUM モニター][1] をサポートしています。RUM モニターを Autonomous Ops スコープに含めることで、Bits がアラートをトリアージし、注意が必要な問題を調査できるようになります。

RUM モニターの自動調査を設定するには、[Autonomous Ops スコープを作成][2] します。[**Watch monitor alerts**](モニターのアラートを監視) を選択し、Bits に監視させたい RUM モニターに一致するタグまたはクエリを入力します。

<div class="alert alert-info">Autonomous Ops 以外で個別に自動調査に登録されているモニターがある場合は、<a href="/bits_ai/bits_settings/#legacy-monitor-investigations">レガシーモニター調査</a>を参照してください。</div>

個別の RUM モニターアラートから手動で調査を開始することもできます。利用可能なすべてのエントリポイントと自動調査をトリガーする条件については、[問題の調査][3]を参照してください。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/monitors/types/real_user_monitoring/
[2]: /ja/bits_ai/bits_autonomous_operations/#create-a-scope
[3]: /ja/bits_ai/bits_investigation/investigate_issues/#enable-automatic-investigations