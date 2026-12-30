---
description: 重要なユーザーフローを監視・分析し、ユーザーエクスペリエンスや技術的な問題をトラブルシューティングします。
further_reading:
- link: https://www.datadoghq.com/blog/journey-monitoring/
  tag: ブログ
  text: Datadog Journey Monitoring で重要なユーザージャーニーを監視する
- link: https://www.datadoghq.com/blog/coordinate-product-launches-with-datadog/
  tag: ブログ
  text: Datadog で製品リリースを調整する
title: Journey Monitoring
---
## Journey Monitoring とは？{#what-is-journey-monitoring}

Journey Monitoring を使用すると、サインイン、チェックアウト、メディアストリーミングなどの重要なユーザーフローの健全性を一元的に追跡できます。あらゆるフローに対して、以下の疑問に答えることができます。

- ユーザーは操作上の問題に直面しているか？
- パフォーマンスの速度と信頼性はどの程度か？
- 問題の原因はフロントエンド、ネットワーク、バックエンドのどこにあるか？

*ジャーニー*とは、定義された開始点から終了点までのユーザーフローです。Journey Monitoring は、[Real User Monitoring (RUM)][1]、[Synthetic Monitoring & Testing][2]、[Product Analytics][3]、および [Session Replay][4] からのデータを統合し、エンジニアリング、プロダクト、運用チーム向けの共有ビューで表示します。

{{< img src="journey_monitoring/journey-monitoring-map-3.png" alt="左側にトラフィックとコンバージョンの指標を含むジャーニーのカタログ、右側にアプリケーションのビューとアクションの間のユーザーパスを示すフローマップが表示された Journey Monitoring マップ。" style="width:100%;" >}}

## 前提条件 {#prerequisites}

Journey Monitoring を利用するには、以下の製品の少なくとも 1 つに対する有効なトライアルまたは有料サブスクリプションが必要です。

- **[Product Analytics][3]**: 開始数、コンバージョン数、コンバージョン率、平均コンバージョン時間を提供します。
- **[RUM without Limits&trade;][5]**: [フロントエンドエラー][17]と [Critical Operations][11] からのパフォーマンスデータを提供します。
- **[Synthetic Browser Tests][6] または [Synthetic Mobile Tests][7]**: [Synthetic テストスイート][12] からの稼働状況データを提供します。

<div class="alert alert-info">RUM が有効なアプリケーションでは、Product Analytics Preview がデフォルトで有効になっています。Product Analytics Preview では、Product Analytics イベントが直近 30 日間保持されます。Product Analytics を無効にすると、Product Analytics Preview も無効になります。ご不明な点は、Datadog Support の <a href="mailto:support@datadoghq.com">support@datadoghq.com</a> までお問い合わせください。</div>

## ジャーニーの構成方法{#how-journeys-are-structured}

### RUM と Product Analytics {#rum-and-product-analytics}

RUM が有効で、Product Analytics のプレビュー、トライアル、または有料アクセス権がある場合は、アクションイベントまたはビューイベントを使用してジャーニーを定義します。ジャーニーには、開始イベントと終了イベントの間の特定の中間イベントシーケンスを表す [バリアント][8] を含めることができます。バリアントには、Product Analytics のトライアルまたは有料サブスクリプションが必要です。

{{< img src="journey_monitoring/journey-monitoring-explainer-diagram-final.png" alt="開始イベント、終了イベント、3 つのバリアントで構成され、ライブ環境では RUM と Product Analytics、Synthetic 環境では Synthetic テストによって監視されるジャーニーの図。" style="width:100%;" >}}

### Syntheticsのみ{#synthetics-only}

RUM と Product Analytics が有効になっていない場合、Synthetic テストスイートが自動的にジャーニーとして表示されます。この構成では、テストスイートがジャーニーを定義します。別のテストスイートを作成して、ジャーニーを追加します。

## 開始する{#get-started}

[ジャーニーの構成][13] に従って、イベントベースのジャーニーの定義、バリアントの追加、Critical Operations のリンク、および [Synthetic テストカバレッジ][16] の追加を行います。ジャーニーを手動で作成するか、[推奨ジャーニー][9] から開始します。

## 主要業績評価指標{#key-performance-indicators}

イベントベースのジャーニーでは、[開始数、コンバージョン数、コンバージョン率、およびコンバージョンまでの時間][10] がレポートされます。Synthetic カバレッジを持つジャーニーでは、[稼働率][15] もレポートされます。各 KPI(主要業績評価指標) のデータソース、保持期間、および計算方法は、製品へのアクセス権によって決まります。

## API {#api}

[Journey Monitoring API][14] を使用して、ジャーニーのクエリ、作成、更新、削除を行います。

## 次のステップ {#whats-next}

{{< whatsnext desc="Journey Monitoring を詳しく見る: " >}}
   {{< nextlink href="/journey_monitoring/configuring_journeys/" >}}<strong>ジャーニーの構成</strong>: ジャーニーを定義し、技術的なカバレッジを追加します。{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/variants/" >}}<strong>バリアント</strong>: ユーザーがジャーニー内でたどるさまざまな経路を追跡・比較します。{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/overview/" >}}<strong>ジャーニーの概要</strong>: ジャーニーの健全性と、上流および下流のジャーニーとの関係を把握します。{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/map/" >}}<strong>マップ</strong>: すべてのジャーニーと、そのトラフィックおよびコンバージョンの指標を可視化します。{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/suggested_journeys/" >}}<strong>推奨ジャーニー</strong>: アプリケーションにおける実際のユーザー行動に基づいて、自動生成されたジャーニーの提案を取得します。{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/status/" >}}<strong>ステータス</strong>: Critical Operations と Synthetic テストスイートのサービスレベル目標 (SLO) に基づいて、ジャーニーの技術的な健全性を把握します。{{< /nextlink >}}
   {{< nextlink href="/journey_monitoring/details_report/" >}}<strong>詳細レポート</strong>: ジャーニーのトラフィック、コンバージョン、エラー、稼働率を統合レポートで分析します。{{< /nextlink >}}
{{< /whatsnext >}}

[1]: /ja/real_user_monitoring/
[2]: /ja/synthetics/
[3]: /ja/product_analytics/
[4]: /ja/session_replay/
[5]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/
[6]: /ja/synthetics/browser_tests/
[7]: /ja/synthetics/mobile_app_testing/
[8]: /ja/journey_monitoring/variants/
[9]: /ja/journey_monitoring/suggested_journeys/
[10]: /ja/journey_monitoring/details_report/#traffic-and-conversion-trends
[11]: /ja/real_user_monitoring/track_critical_operations/
[12]: /ja/synthetics/test_suites/
[13]: /ja/journey_monitoring/configuring_journeys/
[14]: /ja/api/latest/dem/
[15]: /ja/journey_monitoring/details_report/#test-suite-and-journey-coverage
[16]: /ja/journey_monitoring/configuring_journeys/#step-3-add-synthetic-test-coverage
[17]: /ja/error_tracking/

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}