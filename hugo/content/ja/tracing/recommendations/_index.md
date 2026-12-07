---
algolia:
  tags:
  - apm recommendations
  - apm recommendation
  - application performance monitoring
  - performance recommendations
  - reliability recommendations
  - tracing
description: APM Recommendations を使用して、アプリケーションのパフォーマンスと信頼性を最適化する方法を学びます。
further_reading:
- link: /tracing/
  tag: ドキュメント
  text: Application Performance Monitoring (APM) について学ぶ
- link: /tracing/guide/apm_dashboard/
  tag: ドキュメント
  text: APM ダッシュボードガイド
- link: /cloud_cost_management/recommendations/
  tag: ドキュメント
  text: クラウドコストレコメンデーション
- link: /database_monitoring/recommendations/
  tag: ドキュメント
  text: DBM レコメンデーション
- link: https://www.datadoghq.com/blog/proactive-app-recommendations/
  tag: ブログ
  text: Proactive App Recommendations でパフォーマンスと信頼性を向上させる
- link: https://www.datadoghq.com/blog/apm-recommendations
  tag: ブログ
  text: APM Recommendations でパフォーマンスと信頼性を向上させる
multifiltersearch:
  data:
  - category: Performance
    recommendation_description: バックエンドアプリケーションが、クエリをバッチ処理せず、同じデータベースに対してクエリを順次実行しています。
    recommendation_prerequisite: APM
    recommendation_type: N+1 Queries on Database
    scope: Backend services
  - category: Performance
    recommendation_description: バックエンドアプリケーションが、同じダウンストリーム API に対して複数の呼び出しを並列ではなく順次実行しているため、リクエストのレイテンシーが不必要に増加し、サービス全体のパフォーマンスが低下しています。
    recommendation_prerequisite: APM
    recommendation_type: Repeated Sequential API calls
    scope: Backend services
  - category: Performance
    recommendation_description: バックエンドアプリケーションがダウンストリーム API を呼び出す際に過剰な回数の再試行を行っており、リクエストの所要時間が延び、負荷がかかった際に連鎖的な障害を引き起こすリスクがあります。
    recommendation_prerequisite: APM
    recommendation_type: Persistent Retries
    scope: Backend services
  - category: Performance
    recommendation_description: クエリの実行計画で、負荷の高いシーケンシャルスキャンが実行されています。検出された場合、Datadogではインデックスを使用してクエリを高速化することを推奨しています。
    recommendation_prerequisite: APM + DBM
    recommendation_type: Missing index
    scope: Databases
  - category: Performance
    recommendation_description: サービスが、レプリカが利用可能であるにもかかわらず、プライマリデータベースインスタンスに対して読み取り専用クエリを実行しています。これらのクエリをレプリカにルーティングすることで、プライマリの負荷を軽減し、パフォーマンスを向上させることができます。
    recommendation_prerequisite: APM + DBM
    recommendation_type: Unbalanced Read Load
    scope: Databases
  - category: Reliability
    recommendation_description: バックエンドアプリケーションが適切なバックオフを設けずに短時間で連続して再試行することで、負荷のかかっている依存先に高い負荷をかけ続け、一時的な障害からのシステムの回復を妨げ、長時間のサービス停止につながるリスクがあります。
    recommendation_prerequisite: APM
    recommendation_type: Aggressive Retries
    scope: Backend services
  - category: Reliability
    recommendation_description: バックエンドアプリケーションが制御フローに多数の例外を使用しており、CPU とメモリのオーバーヘッドが増加しています。
    recommendation_prerequisite: APM + Continuous Profiler
    recommendation_type: High Exception Volumes
    scope: Backend services
  - category: Reliability
    recommendation_description: バックエンドアプリケーションがダウンストリームの依存先を呼び出す際に、その応答が遅すぎるためにタイムアウトが発生し、リクエストの失敗がエンドユーザーに影響を与え、上流で連鎖的な障害が発生するリスクを高めています。
    recommendation_prerequisite: APM + RUM
    recommendation_type: Dependency Timeouts
    scope: Backend services
  headers:
  - filter_by: true
    id: category
    name: レコメンデーションカテゴリ
  - filter_by: true
    id: recommendation_type
    name: レコメンデーションタイプ
  - filter_by: true
    id: scope
    name: レコメンデーションの対象範囲
  - id: recommendation_description
    name: レコメンデーションの説明
  - filter_by: true
    id: recommendation_prerequisite
    name: レコメンデーションの前提条件
site_support_id: apm_recommendations
title: APM Recommendations
---
APM Recommendations は、収集されたテレメトリから最適化の機会を明らかにすることで、アプリケーションのパフォーマンスと信頼性を向上させるのに役立ちます。これらのレコメンデーションは、以下を目的としています: 

- パフォーマンスのボトルネックの特定と解決
- サービスの信頼性と稼働率の向上
- エンドユーザーエクスペリエンスの向上

{{< img src="/tracing/recommendations/apm_recommendations-3.png" alt="信頼性とパフォーマンスの問題に関するサマリーカードと、確認するレコメンデーションのリストを表示した APM Recommendations ページ" style="width:100%;" >}}

{{< callout url="https://www.datadoghq.com/product-preview/apm-recommendations-code-aware/" header="Code Aware プレビューに参加" >}}
Code Aware はソースコードに基づいてレコメンデーションを検証するため、サービスに適用可能なレコメンデーションのみが表示されます。
{{< /callout >}}

## 前提条件 {#prerequisites}

一部のレコメンデーションは、特定の Datadog 製品に依存しています。[{{< ui >}}Recommendation Prerequisite{{< /ui >}}] ドロップダウンを使用して、環境内の Datadog 製品ごとにレコメンデーションをフィルタリングします。

[Bits Code][3] を使用してレコメンデーションを実装する場合は、[セットアップを完了][4]する必要があります。

Code Aware (Preview) を使用するには、サービスに対して [Source Code Integration][6] を設定する必要があります。

## 仕組み {#how-it-works}

レコメンデーションは、スタックのさまざまな部分から収集されたデータに基づいています: 

- Application Performance Monitoring (APM) からの分散トレース
- Database Monitoring (DBM) からのデータベーステレメトリ
- Real User Monitoring (RUM) からのセッションおよびユーザーのジャーニー

Datadogはこれらのソースを関連付け、パフォーマンス、信頼性、およびユーザーエクスペリエンスを向上させる機会を特定します。

Datadog は、問題の潜在的な影響を相対的なリクエスト量やパフォーマンスの傾向などのテレメトリシグナルと照らし合わせて優先度スコアを計算し、レコメンデーションに優先順位を付けます。サービスの信頼性とパフォーマンスを向上させるための最も重要なインサイトが最初に表示されます。

Code Aware (Preview) を使用すると、Datadog はソースコードに基づいてレコメンデーションを検証します。Datadog は、コードに適用されないレコメンデーションを非表示にし、残りのレコメンデーションに [{{< ui >}}Validated{{< /ui >}}] バッジを付けます。

## レコメンデーションの使用 {#using-recommendations}

対応が必要なレコメンデーションを確認するには: 

1. [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Recommendations{{< /ui >}}][1] に移動します。
2. ステータスまたはタイプでレコメンデーションをフィルタリングします。
3. リストからレコメンデーションを選択して、問題の詳細な説明を確認します。
4. 問題とその影響、および解決に向けた Datadog のレコメンデーションを確認します。
5. (オプション) [Bits Code][3] を使用してコード修正を生成するには、[{{< ui >}}Next Steps{{< /ui >}}] の下にある [{{< ui >}}Fix with Bits{{< /ui >}}] をクリックします。
6. (オプション) Jira または Work Management で修正を追跡するには、[{{< ui >}}Triage{{< /ui >}}] の下にある [{{< ui >}}Add Jira Ticket{{< /ui >}}] または [{{< ui >}}Add Work Item{{< /ui >}}] をクリックします。

レコメンデーションを確認した後、[{{< ui >}}FOR REVIEW{{< /ui >}}] ドロップダウンを使用して、レコメンデーションのステータスを [{{< ui >}}REVIEWED{{< /ui >}}]、[{{< ui >}}IGNORED{{< /ui >}}]、または [{{< ui >}}RESOLVED{{< /ui >}}] に変更できます。

**注**: [APM Home page][5] では、[{{< ui >}}Watchdog{{< /ui >}}] および [{{< ui >}}Error Tracking{{< /ui >}}] セクションにも選択したサービスフィルター(フィルターが設定されていない場合はパーソナライズされたサービス)が適用され、レコメンデーションと同じ範囲の情報が表示されます。サービスが選択されており、一致するアラートや問題がない場合、セクションには [{{< ui >}}Clear filter{{< /ui >}}] ボタンを含む空の状態が表示され、Error Tracking の [{{< ui >}}View all{{< /ui >}}] リンクにはそのサービスのフィルターがあらかじめ適用されます。

## ダッシュボードでのレコメンデーションの表示 {#viewing-recommendations-on-a-dashboard}

APM Recommendations をデータソースとするリストウィジェットを追加して、チームのパフォーマンスメトリクスと並べてレコメンデーションを確認します。

{{< img src="tracing/recommendations/apm_recommendations_dashboard_widget.png" alt="APM Recommendations をデータソースとして設定し、レコメンデーションの優先度、サービス、概要、問題、ステータスを表示するリストウィジェット" style="width:100%;" >}}

1. 任意のダッシュボードでウィジェットを作成し、可視化として [{{< ui >}}List{{< /ui >}}] を選択します。
2. データソースとして [{{< ui >}}APM Recommendations{{< /ui >}}] を選択します。
3. 環境、サービス、チーム、レコメンデーションタイプ、ステータスでフィルタリングします。

## サポートされているレコメンデーション {#supported-recommendations}

<!-- The table below is auto-generated. Add new entries in multifiltersearch with new recommendations as they become available. -->

{{< multifilter-search >}}

**注**: APM と Database Monitoring (DBM) の両方を使用している場合、ここに表示される Missing Index レコメンデーションは [DBM Recommendations page][2] より少ないことがあります。APM Recommendations には、Datadog が計装済みのアプリケーションサービスに関連付けられる Missing Index の問題のみが表示されます。特定のサービスにリンクできない Missing Index レコメンデーションは、DBM にのみ表示されます。

## 詳細はこちら {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/apm/recommendations
[2]: /ja/database_monitoring/recommendations/
[3]: /ja/bits_ai/bits_code/
[4]: /ja/bits_ai/bits_code/setup/
[5]: https://app.datadoghq.com/apm/home
[6]: /ja/source_code/