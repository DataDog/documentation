---
description: Critical Operations をセットアップして、ジャーニーの信頼性の高い可用性とレイテンシーのメトリクスを生成する方法を学びます。
further_reading:
- link: /real_user_monitoring/guide/best-practices-for-creating-slos-on-operations/
  tag: ガイド
  text: RUM オペレーションの SLO を作成するためのベストプラクティス
- link: /real_user_monitoring/track_critical_operations/?tab=browser
  tag: ドキュメント
  text: Operations Monitoring について学ぶ
- link: /journey_monitoring/
  tag: ドキュメント
  text: Journey Monitoring について学ぶ
- link: /real_user_monitoring/guide/best-practices-for-creating-slos-on-operations/
  tag: ガイド
  text: Critical Operations の SLO を作成するためのベストプラクティス
- link: https://www.datadoghq.com/blog/rum-operations-monitoring/
  tag: ブログ
  text: RUM オペレーションを使用したユーザージャーニーの重要なステップのパフォーマンス監視
title: Critical Operations をセットアップするためのベストプラクティス
---
## 概要 {#overview}

このガイドは、オペレーションを定義するための適切な方法を選択し、各 [オペレーション][1] を定義する際にベストプラクティスを適用するのに役立ちます。

適切に定義されたオペレーションは、RUM アプリケーションのすべてのセッショントラフィックから信頼性の高い [可用性とレイテンシーのメトリクス][2] を生成します。オペレーションをジャーニーにリンクすると、これらのメトリクスはジャーニーの重要なステップの評価と、ユーザーによるジャーニーの完了を妨げるパフォーマンスの問題の特定に役立ちます。

## インストルメンテーション方法を選択する {#choose-an-instrumentation-method}

フロントエンドコードを変更できるかどうか、およびオペレーションのライフサイクルをどの程度制御する必要があるかに基づいて、インストルメンテーション方法を選択します。オペレーションは次の 2 つの方法のいずれかで定義できます。

1. [RUM SDK API][3] を使用して、フロントエンドアプリケーションコードに直接インストルメンテーションを追加します。
2. Datadog UI または API を使用して、既存の RUM イベントからオペレーションを作成します。

RUM SDK API は、オペレーションをより細かく制御できます。Datadog UI および API を使用すると、フロントエンドのコード変更をデプロイせずにオペレーションを定義できます。

### RUM SDK API を使用する {#use-rum-sdk-apis}

フロントエンドのコードベースにアクセスでき、変更をデプロイできる場合は、RUM SDK API を使用します。この方法を使用すると、オペレーションの開始と終了のタイミングを定義し、成功か失敗かを指定し、エラーや中断による失敗を特定できます。また、カスタム属性を追加して、各オペレーションに関するコンテキストを提供することもできます。

### Datadog UI または API を使用する {#use-the-datadog-ui-or-api}

フロントエンドのコードベースにアクセスできない場合、またはフロントエンドのコードを変更せずにオペレーションイベントやメトリクスを生成したい場合は、Datadog UI を使用します。この方法では、ビュー、リソース、エラーなどの RUM イベントをオペレーションの開始、成功、失敗の条件にマッピングすることで、オペレーションを定義します。オペレーションは RUM によって既に収集されたイベントに依存するため、その開始と終了はこれらのイベントに限られます。

どの既存の RUM イベントが各オペレーションを定義するかを決定した後、Datadog API を使用してオペレーションを一括作成します。

<div class="alert alert-warning">1 つの RUM アプリケーションで、Datadog UI または API を使用して作成できるオペレーションは最大 1,000 個です。RUM SDK API を使用する場合、定義できるオペレーションの数に制限はありません。</div>

## オペレーションを定義する際にベストプラクティスを適用する {#apply-best-practices-when-defining-operations}

### アプリケーションが制御する作業を測定する {#measure-application-controlled-work}

アプリケーションが実行し、ユーザーが確実に完了することを期待する技術的なステップをオペレーションとして定義します。例えば、オペレーションは検索結果の読み込みやフォームの送信にかかる時間を測定する場合があります。オペレーションが遅延したり失敗したりすると、ユーザーは不満を感じ、ジャーニーを完了できなくなる可能性があります。

コンテンツを読んだり、何を選ぶか決めたりするなど、ユーザーの入力を待っている時間は除外します。ユーザーが制御する時間は、アプリケーションが期待通りに動作している場合でも測定されたレイテンシーを増加させるため、アプリケーションのパフォーマンス問題を特定することが困難になります。

### タイムアウト率を1%以下に維持する {#keep-the-timeout-rate-at-or-below-1}

各オペレーションには、開始と終了の記録が必要です。終了の記録は、オペレーションが成功したか失敗したかを示します。RUM が開始を記録しても対応する終了を記録しない場合、[オペレーションがタイムアウト][4] し (**並列化**の注記を参照)、Datadog はその結果を判断できません。

タイムアウトしたオペレーションは、意味のある結果データを持つオペレーションのサンプル数を減らし、エラーやユーザーの離脱を見えにくくする可能性があります。タイムアウト率を 1% 以下に維持することで、Datadog は開始されたオペレーションの少なくとも 99% を成功または失敗として分類できます。タイムアウト率が高いと、オペレーションのパフォーマンスメトリクスの代表性が低下し、インストルメンテーションが不完全であることを示している可能性があります。

### オペレーションをジャーニーにリンクする {#link-operations-to-journeys}

オペレーションを作成する際にジャーニーにリンクして、そのオペレーションの結果がジャーニーのステータスに反映されるようにします。オペレーションの作成時にリンクすることは任意であり、後からオペレーションを他のジャーニーにリンクしたり、既存のリンクを削除したりできます。

### ジャーニーの SLO を作成する {#create-slos-for-your-journey}

詳細については、[Critical Operations の SLO を作成するためのベストプラクティス][7] を参照します。

### ジャーニーの最終オペレーションを優先する {#prioritize-the-final-operation-in-a-journey}

ジャーニーの最終ステップを表すオペレーションを優先します。その結果によって、ユーザーがジャーニーを完了したかどうかが決まることが多いためです。その最終ステップを基準に、オペレーションの開始と成功条件を定義します。例:

- **チェックアウトジャーニー**: ユーザーが [**Pay now**](今すぐ支払う) をクリックしたときに最終オペレーションを開始し、支払いが完了したときに成功としてマークします。
- **ログインジャーニー**: ユーザーが有効な資格情報を使って [**Sign in**](サインイン) をクリックしたときに最終オペレーションを開始し、アプリケーションがユーザーを認証したときに成功としてマークします。
- **検索ジャーニー**: ユーザーが有効な検索クエリを送信したときに最終オペレーションを開始し、結果ページに一致するアイテムが表示されたときに成功としてマークします。

## オペレーションのインストルメンテーションをトラブルシューティングする {#troubleshoot-operation-instrumentation}

予期しないオペレーションの結果を調査したり、オペレーションのインストルメンテーションが正しいことを確認したりするには、以下のツールを使用します。

- オペレーション詳細ページのレコメンデーションカードから [Bits Investigation][5] を開始し、エラー、離脱、タイムアウト、クラッシュ、低速化を分析します。
- 調査したい結果について、オペレーション詳細ページのセッション例を確認します。
- [RUM Explorer][6] でオペレーションイベントをクエリし、その属性と周辺のセッションコンテキストを調査します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/track_critical_operations/?tab=browser
[2]: /ja/real_user_monitoring/track_critical_operations/?tab=browser#monitor-your-availability-on-datadog
[3]: /ja/real_user_monitoring/track_critical_operations/?tab=browser#start-an-operation
[4]: /ja/real_user_monitoring/track_critical_operations/?tab=browser#parallelization
[5]: /ja/real_user_monitoring/investigate_problems/troubleshoot_with_ai/optimize_performance/#operations-monitoring
[6]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
[7]: /ja/real_user_monitoring/guide/best-practices-for-creating-slos-on-operations/