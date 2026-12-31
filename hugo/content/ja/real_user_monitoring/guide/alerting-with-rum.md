---
description: RUM イベントに関するアラート作成ガイド
further_reading:
- link: /real_user_monitoring/administer_and_extend_rum/dashboards/
  tag: ドキュメント
  text: RUM ダッシュボード
- link: /monitors/create/types/real_user_monitoring/
  tag: ドキュメント
  text: RUM モニター
- link: /monitors/
  tag: ドキュメント
  text: アラート設定
title: RUM データを使用したアラート設定
---
## 概要 {#overview}

Real User Monitoring (RUM) を使用すると、アプリケーションの異常な動作に関するアラートを作成できます。[RUM without Limits™][1] では、メトリクスベースのモニターを使用して、サンプリングされていない全トラフィックに対するアラートを設定でき、データは 15 か月間保持されます。メトリクスベースのモニターは、異常検知などの高度なアラート条件をサポートしています。

## RUM モニターの作成 {#create-a-rum-monitor}

Datadog で RUM モニターを作成するには、まず [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > {{< ui >}}Real User Monitoring{{< /ui >}}][2] に移動します。

次に、以下のいずれかの方法を選択してモニターを作成します。

- **[テンプレートから開始][3]**: Datadog では、エラー率、パフォーマンスの重要指標、可用性チェックなど、一般的な RUM 監視シナリオ向けに、あらかじめ構築されたテンプレートをいくつか提供しています。[テンプレートギャラリー全体][3] を参照して開始します。
- **カスタムモニターを構築する**: すぐに使えるメトリクスまたはカスタムメトリクスから選択し、アプリケーション、特定のページ、またはビューにスコープを設定します。

[RUM モニターの作成][4] の詳細を参照してください。

## 監視対象としてのメトリクスとイベントの選択 {#choosing-between-monitoring-metrics-and-events}

ユースケースに基づいて監視対象を選択します。

- **全トラフィックメトリクス** - 可用性、読み込み時間、エラー率、ユーザー体験の傾向を監視するのに最適です。RUM without Limits™ をご利用のお客様向けに、メトリクスベースのモニターでは、サンプリングされていない全トラフィック (保持フィルター適用前) の可視化、15 か月間のデータ保持、異常検知や予測といった高度な機能を提供します。
- **保持されたイベント** - 完全なイベントコンテキストを必要とする、重要かつ低頻度の問題を検出するのに最適です。インデックス化されたデータや、メトリクスとして利用できない特定の属性に対してアラートを設定する必要がある場合は、イベントベースのモニターを使用します。関連するデータが確実に収集されるよう、保持フィルターを設定します。


  イベントベースのモニターを作成するには、[RUM Explorer][5]から検索クエリをエクスポートできます。RUM が収集する任意のファセット ([カスタムファセットおよびメジャー][6] を含む) と、読み込み時間やエラー数などのビュー関連のカウントに使用される `measure by` フィールドを使用します。

## RUMホームページからクエリをエクスポート {#export-queries-from-the-rum-homepage}

[RUM ホームページ][12] から既存のクエリをエクスポートして、すべてのクエリとコンテキストを保持したままモニターを作成できます。[RUM without Limits™][1] をご利用のお客様の場合、それらのウィジェットに使用されるクエリは [標準メトリクス][13] に基づいています。レガシーモデルをご利用のお客様の場合、それらのクエリは [イベント][14] に基づいています。

{{< img src="real_user_monitoring/guide/alerting-with-rum/create-monitor-homepage.png" alt="RUM Explorer の右上隅にあるエクスポートボタン" style="width:100%;" >}}

{{< ui >}}Export{{< /ui >}} > {{< ui >}}Create Monitor{{< /ui >}} ボタンをクリックして、ウィジェットを事前設定済みの RUM モニターにエクスポートします。詳細については、[RUM イベントのエクスポート][7] を参照してください。イベントベースのモニターは、適切に設定された保持フィルターと併用する必要があることに注意してください。

## アラートのルーティング {#route-your-alert}

アラートを作成した後、メッセージを作成してテスト通知を送信し、担当者やチャネルにルーティングします。詳細については、[通知][8] を参照してください。

## アラートの例 {#alerting-examples}

以下の例では、RUM モニターの一般的な使用例を紹介します。RUM without Limits をご利用のお客様は、これらのシナリオをメトリクスベースのモニターを使用して実装することで、トラフィック全体の可視化と高度なアラート機能を実現できます。

### 異常検知によるトラフィック監視 {#traffic-monitoring-with-anomaly-detection}

セッション数の監視は、問題や機会を示す可能性のある異常なトラフィックパターンをチームが検出するのに役立ちます。しきい値ベースのアラートとは異なり、異常検知では通常のトラフィックパターンを自動的に学習し、動作が大幅に逸脱するとアラートを発します。

この例は、異常検知を使用してセッション数を経時的に追跡する RUM モニターを示しています。モニターの対象を特定のアプリケーションやサービスに限定できるため、ユーザートラフィックの予期しない減少や急増を検出できます。異常検知は、日次および週次のパターンに適応し、予想されるトラフィック変動による誤ったアラートを減らすため、トラフィック監視に特に役立ちます。

{{< img src="real_user_monitoring/guide/alerting-with-rum/traffic-anomaly.png" alt="アプリケーション名ごとに合計したセッション数のメトリクスと、値が予想されるパターンから逸脱した場合に発動するよう設定された異常検知アラートの条件を示す RUM モニタークエリ" style="width:100%;" >}}

### クラッシュフリーセッション {#crash-free-sessions}

クラッシュフリー率は、モバイルセッションがエラーなしで完了する頻度をチームが追跡するのに役立ちます。

この例では、モバイルRUMを使用して、リリースバージョン間でアプリケーションの安定性を評価します。このモニターは特定のアプリケーション (例: `Shop.ist iOS`) に絞り込まれ、`version` でグループ化されるため、特定のリリースに関連するリグレッションを特定するのに役立ちます。このクエリは、クラッシュフリーセッションと合計セッションを組み合わせて、クラッシュフリー率をパーセンテージで算出します。

{{< img src="real_user_monitoring/guide/alerting-with-rum/crash-free-sessions.png" alt="Shop.ist iOS アプリで絞り込み、バージョンごとにグループ化した、クラッシュフリーセッションと非アクティブセッションの 2 つの RUM メトリクスクエリを示し、数式で組み合わせてクラッシュフリー率を算出するクエリビュー" style="width:100%;" >}}

### パフォーマンスバイタル {#performance-vitals}

Real User Monitoring は、アプリケーションのパフォーマンスを [Core Web Vitals][10] および [Mobile Vitals][11] として測定、計算、スコアリングします。例えば、Interaction to Next Paint (INP) は、ユーザーの操作から次の描画までの時間を追跡することで応答性を測定します。良好な応答性の基準として、200 ms 以下が広く用いられています。

この例は、特定のアプリケーション (例: `Shop.ist`) に絞り込み、`view name` でグループ化した INP メトリクスの RUM モニターを示しており、ページごとのパフォーマンスを追跡します。ビュー名でグループ化すると、どのページにパフォーマンスの問題があるかを特定するのに役立ちます。
 
{{< img src="real_user_monitoring/guide/alerting-with-rum/core-web-vital-1.png" alt="ビュー名でグループ化した p75 集計による Interaction to Next Paint (INP) メトリクスと、警告レベルおよびアラートレベルに設定されたしきい値アラート条件を示す RUM モニタークエリ" style="width:100%;" >}}

この例のモニターは、INP が 200 ms を超えると警告を発し、500 ms を超えるとアラートを通知します。メトリクスベースのモニターでは、異常検知を使用してパフォーマンスメトリクスが通常のパターンから逸脱したことを特定したり、予測アラートを使用してしきい値がいつ超過される可能性があるかを予測したりすることもできます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/
[2]: https://app.datadoghq.com/monitors/create/rum
[3]: https://app.datadoghq.com/monitors/templates?q=real%20user%20monitoring&origination=installed&p=1
[4]: /ja/monitors/types/real_user_monitoring/#create-a-rum-monitor
[5]: https://app.datadoghq.com/rum/explorer
[6]: /ja/real_user_monitoring/guide/send-rum-custom-actions/#create-facets-and-measures-on-attributes
[7]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/export/
[8]: /ja/monitors/notify/
[9]: /ja/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes
[10]: /ja/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#all-performance-telemetry
[11]: /ja/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#mobile-vitals
[12]: https://app.datadoghq.com/rum/performance-monitoring
[13]: /ja/real_user_monitoring/measure_health_with_metrics/out_of_the_box_metrics/
[14]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/events/