---
description: Datadogがジャーニーのステータスをどのように判断するかを理解します。
further_reading:
- link: /journey_monitoring/
  tag: ドキュメント
  text: Journey Monitoring について学ぶ
- link: /real_user_monitoring/operations_monitoring/
  tag: ドキュメント
  text: Critical Operations について学ぶ
- link: /journey_monitoring/details_report/#synthetic-monitoring--testing
  tag: ドキュメント
  text: Syntheticテストカバレッジについて学ぶ
title: ジャーニーのステータス
---
## 概要 {#overview}

ジャーニーのステータスは、ジャーニーの技術的な健全性を [**Healthy**](正常)、[**Degraded**](低下)、[**Missing coverage**](カバレッジ不足) のいずれかで示します。Datadog は、2 種類の[サービスレベル目標 (SLO)][10]入力からステータスを計算します: 

- ジャーニーにリンクされた [Real User Monitoring (RUM) オペレーション][1]の SLO
- ジャーニーの [Synthetic テストスイート][2]の[アップタイム SLO][11]

ジャーニーのステータスは、これらの入力の最新の状態を反映します。ステータスの履歴を提供したり、個別の目標や評価期間を定義したりするものではありません。

{{< img src="journey_monitoring/journey-monitoring-status.png" alt="テストの失敗とテストスイートの高いバーンレートによってステータスが低下しているジャーニーの概要。" style="width:100%;" >}}

## ステータスの入力 {#status-inputs}

Datadog は、各 SLO 入力の[バーンレート][3]を評価します: 

[- **High burn**](高バーンレート): SLO が目標で許容されるよりも速くエラーバジェットを消費しており、目標に違反しているか、違反に近づいています。
[- **Low burn or OK**](低バーンレートまたは正常): SLO は許容可能な速度でエラーバジェットを消費しています。
[- **No Data**](データなし): Datadog は計算からその SLO を除外します。

ジャーニーのステータスには、両方の入力タイプが必要なわけではありません。いずれかのタイプの SLO が 1 つでも高バーンレートであれば、ジャーニーのステータスは [**Degraded**] になります。

### Critical Operations SLO{#critical-operations-slos}

<div class="alert alert-info">オペレーションを作成するには、<a href="/real_user_monitoring/">RUM without Limits&trade;</a>の有効なトライアルまたは有料サブスクリプションが必要です。オペレーションをジャーニーにリンクすると、そのSLOがジャーニーのステータスに寄与するようになります。</div>

リンクされたオペレーションの少なくとも 1 つの SLO のバーンレートが高い場合、Critical Operations 入力のバーンレートは高くなります。少なくとも1つのオペレーションSLOが含まれており、含まれているすべてのSLOのバーンレートが低いか、状態がOKである場合、正常とみなされます。

リンクされたオペレーションは、ジャーニーのクリティカルパスの一部として明示的に識別されます。リンクすることで、ユーザーがジャーニー中に遭遇するオペレーションと、同時に実行される無関係なオペレーションを区別できます。

Datadogは、リンクされていないオペレーションや、SLOのないリンク済みオペレーションをステータス計算から除外します。SLOのないオペレーションをリンクすると、Datadogは目標値99%の可用性SLOを作成します。必要に応じて、この SLO をカスタマイズするか、可用性やレイテンシーの SLO を追加します。詳しくは、[Best Practices for Creating SLOs for Critical Operations][4]を参照します。

オペレーション詳細レポート、ジャーニー[詳細レポート][5]、または[RUM Operations API][7]からリンクを管理します。

### テストスイートのアップタイム SLO{#test-suite-uptime-slo}

<div class="alert alert-info">このステータス入力を提供するテストスイートおよびテストを作成または管理するには、<a href="/synthetics/browser_tests/">Synthetic Browser Tests</a>または<a href="/synthetics/mobile_app_testing/">Synthetic Mobile Tests</a>の有効なトライアルまたは有料サブスクリプションが必要です。</div>

テストスイートには、重要なテストを評価するタイムスライス・アップタイムSLOがあります。テストはデフォルトで重要（クリティカル）に設定されています。テストを重要でないものとしてマークし、スイートに残したままアップタイム SLO から除外します。

テストスイートのアップタイムSLOのバーンレートが高い場合、テストスイート入力のバーンレートも高くなります。アップタイムSLOのバーンレートが低いかOKの場合、正常とみなされます。スイートにテストデータがない場合、Datadogはこの入力を計算から除外します。

## ステータスの計算 {#status-calculation}

Datadog は、計算対象の Critical Operations 入力とテストスイート入力を組み合わせます: 

[- **Degraded**]: 計算対象の SLO のうち少なくとも 1 つのバーンレートが高い状態
[- **Healthy**]: 少なくとも 1 つの SLO が計算対象に含まれ、対象となるすべての SLO のバーンレートが低いか、状態が OK
[- **Missing coverage**]: 計算対象となる SLO 入力がない状態。これは、ジャーニーに入力が構成されていない場合、または構成済みのすべての入力が [**No Data**] を報告している場合に発生します。

ジャーニーの入力に対する変更は、そのステータスに自動的に反映されます。これには、オペレーションのリンクや、テストスイートへのテストの追加または削除が含まれます。

## ジャーニーのステータスの調査 {#investigate-journey-status}

[カタログ][12]、[マップ][13]、および詳細レポートでジャーニーのステータスを表示します。

- [**Degraded**] のジャーニーでは、Datadog はステータスに影響している [**Critical**](重大) 状態のオペレーション、または [**Alert**](アラート) 状態の Synthetic テストへのリンクを表示します。組織で Bits AI が有効になっている場合は、オペレーションまたはテストから [Bits Investigation][14]を起動し、根本原因を特定します。
- [**Missing coverage**] のジャーニーでは、[SLO を持つオペレーションをリンク][8]するか、[対象をカバーするテストを追加][9]します。カバレッジが構成されている場合は、その SLO 入力がデータを報告していることを確認します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/track_critical_operations/
[2]: /ja/journey_monitoring/details_report/#synthetic-monitoring--testing
[3]: /ja/service_level_objectives/#slo-burn-rate-indicator
[4]: /ja/real_user_monitoring/guide/best-practices-for-creating-slos-on-operations/
[5]: /ja/journey_monitoring/details_report/
[7]: /ja/api/latest/rum-operations/
[8]: /ja/journey_monitoring/configuring_journeys/#review-matching-operations
[9]: /ja/journey_monitoring/configuring_journeys/#manage-tests
[10]: /ja/service_level_objectives/
[11]: /ja/synthetics/test_suites/#service-level-objectives
[12]: /ja/journey_monitoring/overview/#journey-catalog
[13]: /ja/journey_monitoring/map/
[14]: /ja/bits_ai/bits_investigation/