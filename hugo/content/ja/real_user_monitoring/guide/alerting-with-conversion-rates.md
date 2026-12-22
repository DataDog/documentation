---
description: コンバージョン率に関するアラート作成ガイド
further_reading:
- link: /monitors/create/types/real_user_monitoring/
  tag: ドキュメント
  text: RUM モニターについて学ぶ
private: true
title: コンバージョン率によるアラート設定
---
## 概要 {#overview}

コンバージョン率は、ユーザーワークフローの成功を監視する上で非常に重要です。このガイドでは、[Product Analytics funnel][1] の可視化でコンバージョン率を生成する方法と、コンバージョン率が特定のしきい値を下回ったときに通知するアラートを作成する方法について説明します。

## RUM エクスプローラーでファネルを作成する {#create-a-funnel-in-the-rum-explorer}

Datadog で、[Digital Experience > Product Analytics > Funnels][1] に移動します。

{{< img src="real_user_monitoring/funnel_analysis/rum-funnel-creation-2.png" alt="主要なアクションが強調表示されたファネル作成ページ" style="width:100%;" >}}

{{< ui >}}Define steps for measuring conversion{{< /ui >}} セクションで、ビューとアクションからステップを作成します。棒グラフをクリックすると、ユーザーのコンバージョンと離脱に関する分析が表示されたサイドパネルを確認できます。ファネルに後続のビューやアクションを追加するには、{{< ui >}}\+{{< /ui >}} をクリックし、次によく行われるステップから選択します。

## コンバージョン率グラフのエクスポート {#export-the-conversion-rate-graph}

ファネルには、全体的なコンバージョン率と離脱率、コンバージョンまたは離脱したセッション数、およびコンバージョンまたは離脱したセッションの割合が表示されます。 

{{< ui >}}Save to Dashboard{{< /ui >}} ボタンをクリックし、ドロップダウンメニューから既存のダッシュボードを選択してグラフをエクスポートします。必要に応じて、{{< ui >}}New Dashboard{{< /ui >}} をクリックしてダッシュボードを作成します。

## コンバージョン率クエリの編集 {#edit-the-conversion-rate-query}

ダッシュボードでは、ウィジェットを編集し、{{< ui >}}Graph your data{{< /ui >}} の下にあるコンバージョン率のクエリにアクセスできます。

{{< img src="real_user_monitoring/guide/alerting-with-conversion-rates/conversion-rate-formula.png" alt="RUM エクスプローラーでコンバージョン率クエリにアクセスする" style="width:100%;" >}}

## RUM モニターの更新 {#update-the-rum-monitor}

別のタブで、[{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}}][3] に移動し、{{< ui >}}Real User Monitoring{{< /ui >}} を選択します。

{{< img src="real_user_monitoring/guide/alerting-with-conversion-rates/copy-paste-query-into-rum-monitor.mp4" alt="ファネルウィジェットを既存または新規のダッシュボードにエクスポート" video=true >}}

ダッシュボードからクエリをコピーして RUM モニターのクエリエディタに貼り付け、`(a / b) * 100` を使用して数式を追加します。

## 高度なモニター設定 {#advanced-monitor-configuration}

適用したクエリを使ってアラート条件をカスタマイズし、適切な担当者やチャネルにアラートが届くよう通知を設定できます。詳細については、[Real User Monitoring Monitor][4]を参照してください。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/funnels
[2]: https://app.datadoghq.com/rum/explorer?viz=timeseries
[3]: https://app.datadoghq.com/monitors/create/rum
[4]: /ja/monitors/types/real_user_monitoring/