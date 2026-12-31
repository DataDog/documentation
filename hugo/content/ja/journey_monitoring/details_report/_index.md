---
aliases:
- /ja/journey_monitoring/uptime/
description: Product Analytics、Real User Monitoring、Synthetic Monitoring & Testing、Session
  Replay のデータを組み合わせた詳細なレポートで、各ジャーニーのパフォーマンスを確認します。
further_reading:
- link: /journey_monitoring/
  tag: ドキュメント
  text: Journey Monitoring について学ぶ
- link: /journey_monitoring/map/
  tag: ドキュメント
  text: マップについて学ぶ
- link: /journey_monitoring/suggested_journeys/
  tag: ドキュメント
  text: 推奨ジャーニーについて学ぶ
- link: /journey_monitoring/variants/
  tag: ドキュメント
  text: ジャーニーバリアントについて学ぶ
- link: https://www.datadoghq.com/blog/rum-operations-monitoring/
  tag: ブログ
  text: RUM(リアルユーザーモニタリング) オペレーションを使用して、ユーザージャーニーの重要なステップのパフォーマンスを監視します
title: ジャーニー詳細レポート
---
## 概要 {#overview}

ジャーニー詳細レポートでは、[Product Analytics][3]、[Session Replay][4]、[Real User Monitoring (RUM)][1]、[Synthetic Monitoring & Testing][2] のユーザー行動データと技術的なパフォーマンスデータを組み合わせます。

{{< img src="journey_monitoring/journey-monitoring-details-report-2.png" alt="特定のジャーニーの主要業績評価指標、ユーザー行動のインサイト、技術的なパフォーマンスの測定値を示す Journey Monitoring 詳細レポートです。" style="width:100%;" >}}

### ジャーニーおよびバリアントフィルター {#journey-and-variant-filters}

ジャーニーとその[バリアント][5]は、レポートフィルターとして機能します。ジャーニーはデフォルトで選択されており、すべてのバリアントからのデータが含まれます。バリアントを選択して、レポートをそのパスに絞り込みます。

### 属性フィルター {#attribute-filters}

[属性フィルター][22]は、選択されたジャーニーまたはバリアントと組み合わせて適用されます。これらは、ジャーニーをトリガーし、選択された属性に一致するセッションにレポートを絞り込みます。

### ファネル {#funnel}

[ファネル][6]には、各ステップのトラフィック、コンバージョン率、およびコンバージョンまでの平均時間が表示されます。また、このファネルには、コンバージョンや離脱に関連する要因もリスト表示されます。[**View Details**](詳細を表示)をクリックして、離脱パターンを分析します。

### トラフィックとコンバージョンの傾向{#traffic-and-conversion-trends}

トラフィックとコンバージョンの傾向セクションには、以下の主要業績評価指標(KPI)が表示されます: 

[- **Starts volume**](開始数): ユーザーセッション全体でのジャーニー試行の合計数
[- **Conversion volume**](コンバージョン数): ユーザーセッション全体で完了したジャーニー試行の数
[- **Average time to convert**](コンバージョンまでの平均時間): ジャーニーの完了に必要な平均時間
[- **Conversion rate**](コンバージョン率): 完了したジャーニー試行の割合

各 KPI は、選択した期間と、その直前の同じ長さの期間を比較します。たとえば、1週間を選択した場合、比較には前週が使用されます。1日を選択した場合、前日が使用されます。開始数、コンバージョン数、コンバージョンまでの時間の指標には変化率が表示され、コンバージョン率にはパーセントポイントの変化が表示されます。

#### KPI のデータソースと保持期間{#kpi-source-and-retention}

KPI のデータソースと保持期間は、Product Analytics へのアクセス権によって異なります: 

[- **Preview**](プレビュー): 直近 30 日間のすべての Product Analytics データを使用します。
[- **Trial**](トライアル): トライアル期間全体のすべての Product Analytics データを使用します。
[- **Paid**](有料): 直近 15 か月間のすべての Product Analytics データを使用します。
[- **Product Analytics not enabled**](Product Analytics が有効でない場合): [RUM without Limits&trade;][18] のメトリクスを使用します。

RUM without Limits では、開始数、コンバージョン数、コンバージョン率に `rum.measure.journey` メトリクスを使用します。コンバージョンまでの平均時間には `rum.measure.journey.duration` を使用します。

## Product Analytics {#product-analytics}

<div class="alert alert-info">このセクションのデータは、Product Analytics の有効なトライアルまたは有料サブスクリプションがある場合にのみ利用できます。</div>

{{< img src="journey_monitoring/journey-monitoring-details-report-product-analytics.png" alt="コンバージョンしたセッションと離脱したセッションについて、特定のジャーニーの上位のパスとユーザーを表示する Journey Monitoring 詳細レポートのセクションです。" style="width:100%;" >}}

### トップパス{#top-paths}

[トップパスの可視化][12]には、選択したステップ間をユーザーがどのように移動するかが表示されます。コンバージョンしたユーザーのパスと、離脱したユーザーのパスを比較します。

この可視化では最も一般的なパスが表示されますが、完了したジャーニーの100%を表しているとは限りません。フッターには、残りのパスが占めるセッションの割合と数が表示されます。

### ユーザー{#users}

ユーザーテーブルには、ジャーニー中にコンバージョンした、または離脱したトップユーザーが一覧表示されます。ユーザーをクリックすると、そのユーザーがジャーニーを体験したセッションの Session Replay を表示できます。

## Real User Monitoring {#real-user-monitoring}

<div class="alert alert-info">このセクションのデータは、RUM without Limits&trade; の有効なトライアルまたは有料サブスクリプションがある場合にのみ利用できます。</div>

{{< img src="journey_monitoring/journey-monitoring-details-report-real-user-monitoring.png" alt="特定のジャーニーのオペレーションとフロントエンドの問題の時系列を表示する Journey Monitoring 詳細レポートのセクションです。" style="width:100%;" >}}

### オペレーション{#operations}

[オペレーション][7]テーブルには、リンクされたオペレーションとリンクされていないオペレーションが含まれます。これらは[サービスレベル目標(SLO)][19]の状態ごとにグループ化されます: 

[- **Critical**](クリティカル): ジャーニーにリンクされ、バーンレートが高い SLO が少なくとも 1 つあるオペレーション
[- **OK**](正常): ジャーニーにリンクされ、SLO が少なくとも 1 つあり、すべての SLO が OK 状態のオペレーション
[- **Matching**](一致): Datadog が時間的な相関によって識別した、リンクされていないオペレーションマッチするオペレーションには SLO がない場合があります。

[**Critical**] と [**OK**] のカテゴリにあるリンク済みオペレーションは、その SLO が[ジャーニーのステータス][15]に反映されるオペレーションと同じです。

ジャーニー中にユーザーが遭遇する、一致するオペレーションを確認してリンクします。設定のガイダンスについては、[マッチングオペレーションの確認][14]を参照してください。

一致するオペレーションに重要なアクションを表すものがない場合は、[オペレーションの作成][23]の手順に従います。テーブルからオペレーションを作成すると、Datadog はそのオペレーションをジャーニーにリンクし、目標値が 99% の可用性 SLO を作成します。

各オペレーションの行には、`rum.measure.operation` メトリクスから計算した実行回数と成功率、および `rum.measure.operation.duration` メトリクスから計算した p75 レイテンシーも表示されます。

<div class="alert alert-tip">組織で Bits AI が有効な場合は、オペレーションから <a href="/real_user_monitoring/investigate_problems/troubleshoot_with_ai/optimize_performance/#operations-monitoring">Bits Investigation</a> を開始して、障害やレイテンシーの悪化を調査します。</div>

オペレーションをクリックして、パフォーマンスサイドパネルを開きます。パネルには以下が表示されます。
- そのオペレーションに対して設定されたSLOおよびモニターのリスト
- そのオペレーションのボリューム、成功率、およびレイテンシー
- そのオペレーションがジャーニーのライフサイクル内のどこで実行されたか

RUM が[Application Performance Monitoring (APM) トレース][11]に接続されている場合、サイドパネルにはバックエンドサービスの依存関係とそのパフォーマンスメトリクスも一覧表示されます。バックエンドサービスをクリックして、APM の [Catalog](カタログ) でそのエントリを開きます。

### エラー数 {#error-count}

エラー数のチャートには、ジャーニー中に発生した [Error Tracking][9] のフロントエンドの問題がプロットされます。[**Investigate**](調査)をクリックして上位の問題を確認し、問題を選択して Error Tracking で開きます。

## Synthetic Monitoring & Testing {#synthetic-monitoring-testing}

<div class="alert alert-info">このセクションのデータは、<a href="/synthetics/browser_tests/">Synthetic Browser Tests</a>または<a href="/synthetics/mobile_app_testing/">Synthetic Mobile Tests</a>の有効なトライアルまたは有料サブスクリプションをお持ちの場合のみ利用可能です。</div>

{{< img src="journey_monitoring/journey-monitoring-details-report-synthetics.png" alt="特定のジャーニーの Synthetic テストを表示する Journey Monitoring の詳細レポートセクション" style="width:100%;" >}}

### テストスイートとジャーニーのカバレッジ {#test-suite-and-journey-coverage}

イベントベースのジャーニーの場合、ジャーニー作成者が Synthetic Monitoring への書き込みアクセス権を持っていると、Datadog は [テストスイート][10] を作成します。スイートの名前はジャーニーと同じになります。Synthetics のみの構成では、既存のテストスイートがジャーニーを定義します。

テストスイートウィジェットには、スイートのパフォーマンスと[アップタイム][13]が表示されます。スイートのアップタイム SLO(サービスレベル目標)はジャーニーのアップタイムを表し、ジャーニーのステータスに寄与します。この SLO で高いバーンレートが発生すると、ジャーニーは [**Degraded**](低下)状態になります。SLO には、編集可能な 99.9% のデフォルト目標が設定されています。

ジャーニーのスイートに、そのジャーニーをカバーするテストが少なくとも 1 つ含まれている場合、そのジャーニーには [Synthetic のカバレッジ][20] があります。イベントベースのジャーニーの場合、Datadog はアプリケーションの変更に合わせて、新たに[該当するテスト][21]を特定します。スイートのカバレッジをジャーニーに合わせて維持するために、テストを追加または削除します。

### テストテーブル {#tests-table}

Synthetic テストテーブルには、ジャーニーのテストスイートに属するテストと、属していない該当するテストが含まれます。これらのテストは、状態ごとにグループ化されています。

[- **Alert**](アラート): ジャーニーのテストスイート内でアラート状態にあるテスト。
[- **OK**](正常): ジャーニーのテストスイート内で OK 状態にあるテスト。
[- **Matching**](該当): Datadog がジャーニーをカバーしていると特定したものの、テストスイートには含まれていないテスト。

各テスト行には、名前、ドメイン、アップタイムも表示されます。

<div class="alert alert-tip">組織で Bits AI が有効になっている場合は、<a href="/bits_ai/bits_investigation/investigate_issues/#from-the-synthetic-test-details-page">Bits Investigation</a> を [<strong>Alert</strong>] 状態のテストから開始し、根本原因を特定します。</div>

[**Manage Tests**](テストの管理)をクリックしてスイートにテストを追加または削除するか、[**New Test**](新しいテスト)をクリックしてテストを作成します。

## 関連情報 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/
[2]: /ja/synthetics/
[3]: /ja/product_analytics/
[4]: /ja/session_replay/
[5]: /ja/journey_monitoring/variants/
[6]: /ja/product_analytics/charts/funnel_analysis/
[7]: /ja/real_user_monitoring/track_critical_operations/
[8]: /ja/internal_developer_portal/catalog/
[9]: /ja/error_tracking/
[10]: /ja/synthetics/test_suites/
[11]: /ja/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser
[12]: /ja/product_analytics/charts/journey_paths/
[13]: /ja/synthetics/test_suites/#service-level-objectives
[14]: /ja/journey_monitoring/configuring_journeys/#review-matching-operations
[15]: /ja/journey_monitoring/status/#critical-operations-slos
[18]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/
[19]: /ja/service_level_objectives/
[20]: /ja/journey_monitoring/configuring_journeys/#step-3-add-synthetic-test-coverage
[21]: /ja/journey_monitoring/configuring_journeys/#review-matching-tests
[22]: /ja/journey_monitoring/configuring_journeys/#attribute-filters
[23]: /ja/journey_monitoring/configuring_journeys/#create-operations