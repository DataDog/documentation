---
description: 変更イベントをグラフにオーバーレイして、パフォーマンスの異常とアプリケーションの変更を関連付けます。
further_reading:
- link: /tracing/services/deployment_tracking/
  tag: ドキュメント
  text: APM Deployment Tracking の開始方法
- link: https://www.datadoghq.com/blog/datadog-deployment-tracking/
  tag: ブログ
  text: Datadog APM の Deployment Tracking でコードのデプロイメントを監視
- link: https://www.datadoghq.com/blog/faulty-deployment-detection/
  tag: ブログ
  text: Automatic Faulty Deployment Detection で問題のあるデプロイメントを検出し、安心してコードをリリース
- link: /real_user_monitoring/guide/setup-rum-deployment-tracking/?tab=npm
  tag: ドキュメント
  text: RUM Deployment Tracking の開始方法
- link: https://www.datadoghq.com/blog/datadog-rum-deployment-tracking/
  tag: ブログ
  text: RUM の Deployment Tracking で問題のあるフロントエンドのデプロイメントを調査
- link: https://www.datadoghq.com/blog/change-overlays/
  tag: ブログ
  text: Change Overlays で問題のあるデプロイメントをすばやく発見して元に戻す
title: Change Overlays
---
## 概要 {#overview}

チームが反復開発を行い、コードをデプロイし、アプリケーションやサービスに変更を加える際、エラーの急増、レイテンシーの増加、ページの読み込み速度の低下を引き起こした変更を正確に特定することは困難な場合があります。Change Overlays を使用して、デプロイメントやフィーチャーフラグなどの変更をダッシュボード上に可視化し、パフォーマンスの問題とすばやく関連付けます。

## グラフに変更をオーバーレイする {#overlay-changes-on-graphs}

開始するには、ダッシュボードの右上隅にある {{< ui >}}Show Overlays{{< /ui >}} をクリックします。これで、[Change Tracking][16] タイムラインと時系列ウィジェット上の変更オーバーレイを有効にできます。

{{< img src="dashboards/change_overlays/show_overlays_button.png" alt="ダッシュボードのヘッダーにある [Overlays](オーバーレイ) ボタン" style="width:100%;">}}

有効にすると、{{< ui >}}Service{{< /ui >}} 検索バーにデフォルトで {{< ui >}}Most Relevant{{< /ui >}} サービスが表示されます。Datadogは、ダッシュボード上のウィジェットで使用されるクエリで最も頻繁に参照されるサービスを自動的に選択します。

検索バーを使用して目的のサービスを検索し、自動サービス検出を上書きします。

変更タイムラインおよびオーバーレイとして表示されるすべての変更は、選択したサービスに関連付けられています。
{{< ui >}}Show On{{< /ui >}}ドロップダウンを使用して、変更オーバーレイを関連するウィジェットに限定するか、ダッシュボード上のすべてのウィジェットに表示します。

詳細を表示したり、追加のアクションを実行したりするには、変更オーバーレイまたは変更タイムライン内の変更をクリックします。

### デプロイメントの変更の対象を絞り込む {#scope-deployment-changes}

APMデプロイメントの場合は、`env` を指定する必要があります。ダッシュボードに `env` または `datacenter` テンプレート変数が設定されている場合、デプロイメントは選択内容に合わせてフィルタリングされます。それ以外の場合、`env` はデフォルトで `prod` になります。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/services/deployment_tracking/
[2]: /ja/watchdog/faulty_deployment_detection/
[3]: /ja/dashboards/widgets/
[4]: https://app.datadoghq.com/metric/explorer
[5]: https://app.datadoghq.com/notebook/list
[6]: https://app.datadoghq.com/metric/catalog
[7]: /ja/metrics/advanced-filtering/
[8]: /ja/getting_started/tagging/
[9]: /ja/metrics/#time-aggregation
[10]: /ja/dashboards/functions/rollup/#rollup-interval-enforced-vs-custom
[11]: /ja/dashboards/functions/rollup/
[12]: /ja/dashboards/functions/#apply-functions-optional
[13]: /ja/metrics/advanced-filtering/#boolean-filtered-queries
[14]: /ja/logs/explorer/search_syntax/
[15]: /ja/dashboards/widgets/timeseries/#event-overlay
[16]: /ja/change_tracking/