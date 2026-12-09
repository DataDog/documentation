---
aliases:
- /ja/graphing/widgets/funnel/
description: ファネル分析の可視化を使用して、コンバージョン率を追跡し、ユーザーワークフローのボトルネックを特定します。
further_reading:
- link: https://docs.datadoghq.com/product_analytics/journeys/funnel_analysis/
  tag: ドキュメント
  text: ファネル分析の詳細はこちら
- link: https://www.datadoghq.com/blog/reduce-customer-friction-funnel-analysis/
  tag: ブログ
  text: ファネル分析を使用して、主要なユーザーフローを理解し、最適化します
title: ファネルウィジェット
widget_type: funnel
---
ファネル分析は、主要なワークフロー全体のコンバージョン率を追跡し、エンドツーエンドのユーザージャーニーにおけるボトルネックを特定して対処するのに役立ちます。ファネルウィジェットは、ユーザーワークフローおよびエンドツーエンドのユーザージャーニー全体のコンバージョン率を可視化します。

{{< img src="dashboards/widgets/funnel/funnel.png" alt="E コマースサイトにおけるユーザーの離脱率を可視化するファネルウィジェット" >}}

## セットアップ {#setup}

{{< img src="dashboards/widgets/funnel/funnel_setup.png" alt="ファネルウィジェットのセットアップ画面" >}}

### 構成 {#configuration}

1. グラフ化するデータを選択します: 
    * RUM(リアルユーザーモニタリング): RUM クエリを構成するには、[RUM イベントの検索に関するドキュメント][1]を参照します。
2. {{< ui >}}View{{< /ui >}} または {{< ui >}}Action{{< /ui >}} を選択し、ドロップダウンメニューからクエリを選択します。
3. {{< ui >}}\+{{< /ui >}} ボタンをクリックし、ドロップダウンメニューから別のクエリを選択してファネルを可視化します。ファネル分析の可視化の詳細については、[RUM Visualize のドキュメント][2]を参照します。

### オプション {#options}

#### グローバル時間 {#global-time}

スクリーンボードやノートブックで、ウィジェットにカスタム期間を設定するか、グローバル期間を使用するかを選択します。

## API {#api}

このウィジェットは [Dashboards API][3] で使用できます。[ウィジェット JSON スキーマ定義][4]については、以下の表を参照します。

{{< dashboards-widgets-api >}}

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/search/
[2]: /ja/product_analytics/journeys/funnel_analysis
[3]: /ja/api/latest/dashboards/
[4]: /ja/dashboards/graphing_json/widget_json/