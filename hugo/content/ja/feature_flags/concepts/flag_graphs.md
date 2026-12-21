---
description: 機能フラグのリストページと詳細ページにあるグラフを理解し、それらを使用してロールアウトを監視する方法を学びます。
further_reading:
- link: /feature_flags/server/
  tag: ドキュメント
  text: サーバーサイド機能フラグ
- link: /feature_flags/client/
  tag: ドキュメント
  text: クライアントサイド機能フラグ
- link: /dashboards/
  tag: ドキュメント
  text: ダッシュボード
title: 機能フラグのグラフ
---
## 概要 {#overview}

Datadog Feature Flags は 2 つのレベルでグラフを提供します。フラグリストページではすべてのフラグの状況を一目で把握でき、フラグ詳細ページでは 1 つのフラグの詳細なグラフを表示できます。

## フラグリストページ {#flags-list-page}

各サマリー行には、合計評価数とミニグラフが表示されるため、各フラグを開かなくてもフラグインベントリ全体の活動状況を評価できます。

{{< img src="feature_flags/flag_graphs/flag_list-2.png" alt="フラグごとの評価数とスパークラインを表示する機能フラグのリストページ" style="width:100%;" >}}

各行には以下が表示されます。

- **評価数**: 過去 1 時間のクライアント側とサーバー側の評価の合計数
- **ミニグラフ**: 過去 1 時間のクライアント側とサーバー側の個々の評価をバリアント別に表示
- **バリアント**: バリアントの色はミニグラフの凡例です

## フラグ詳細ページ {#flag-details-page}

フラグ詳細ページには、個々のフラグがどのように機能しているかを把握するのに役立つオブザーバビリティのインサイトが含まれています。

### ターゲティングルールの評価数 {#targeting-rule-evaluation-counts}

ページ上部で選択した期間(デフォルトは 1 時間)に、各ターゲティングルールまで到達したクライアント側とサーバー側の評価の合計を示します。

{{< img src="feature_flags/flag_graphs/targeting_rule_distribution-2.png" alt="ターゲティングルールの評価数" style="width:100%;" >}}

このカウントを使用して、ターゲティングルールが期待どおりに機能していることを確認し、指定された環境でトラフィックがターゲティングルール全体にどのように分散されているか（期間内の総トラフィックの割合を含む）を確認します。

### [ Evaluations {#evaluations}](評価)

[**Evaluations**] グラフには、クライアント側とサーバー側のフラグ評価がまとめて表示され、バリアントと SDK 別にグループ化されます。

{{< img src="feature_flags/flag_graphs/evaluations-2.png" alt="[Unique](ユニーク) ビューと [Total](合計) ビュー、[Color by](色分け) コントロール、およびバリアントと SDK 別にグループ化された凡例を備えた、クライアント側とサーバー側の統合評価グラフ" style="width:100%;" >}}

クライアント評価とサーバー評価の両方のビューを選択します。

[- **Unique**]: 各バリアント、SDK、時間バケット内の異なるターゲティングキーの数
[- **Total**]: 同じターゲティングキーの繰り返し評価を含む、すべての評価の数

[**Color by**] を使用して、系列を [**Variant**](バリアント) または [**SDK**] で色分けします。

**注**: [**Unknown SDK**](不明な SDK) はサーバー側の評価にのみ適用され、SDK 識別情報なしで評価が届いたことを意味します。これらの評価を送信するサーバー SDK を、SDK 名を報告するバージョンにアップグレードします。クライアント側の評価では、常に SDK 識別情報が報告されます。

SDK 識別情報を報告するサーバー SDK の最小バージョンは以下のとおりです。

| サーバー SDK | 最小バージョン |
| ---------- | --------------- |
| .NET | 3.57.0 |
| Go | 2.11.0 |
| Java | 1.68.0 |
| Node.js | 5.x リリースラインでは 5.131.0、6.x リリースラインでは 6.20.0 |
| PHP | 1.27.0 |
| Python | 4.16.0 |
| Ruby | 2.43.0 |

Java の場合は、`dd-java-agent` と `dd-openfeature` に同じバージョンを使用します。評価が Datadog Agent を経由する場合は、SDK 識別情報を保持できるよう、Agent バージョン 7.84.0 以降を使用します。

これらのバージョンは、[**Evaluations**] グラフでの SDK 識別に適用されます。その他の SDK 要件については、[クライアントサイド][2]および[サーバーサイド][3]のセットアップページを参照してください。

OpenTelemetry (OpenTelemetry Protocol、OTLP) の評価メトリクスを使用している場合は、ダッシュボードでグラフ化できます。[サーバーサイドフラグ評価メトリクスの設定][1]を参照してください。

### エラーとレイテンシー {#errors-and-latency}

{{< img src="feature_flags/flag_graphs/errors_latency.png" alt="エラーとレイテンシーのグラフ" style="width:100%;" >}}

エラー率とレイテンシーのグラフには、サンプリングされた Real User Monitoring (リアルユーザーモニタリング、RUM) データが使用され、クライアント側の評価でのみ利用できます。サンプリングレートや保持率を変更すると、フラグとは無関係なグラフの変動が生じる可能性があります。

## ダッシュボードにエクスポート{#export-to-a-dashboard}

{{< img src="feature_flags/flag_graphs/dashboard_export.png" alt="共有メニューからレイテンシーグラフをダッシュボードに保存" style="width:100%;" >}}

[**Errors**](エラー) または [**Latency**](レイテンシー) グラフで共有メニューを開き、[**Save to dashboard**](ダッシュボードに保存) を選択します。ダッシュボードから、データをフィルタリングおよびグループ化して、さらなる洞察を得ることができます。

[**Evaluations**] グラフはダッシュボードへのエクスポートをサポートしていません。OTLP 評価メトリクスをダッシュボードでグラフ化するには、[サーバーサイドフラグ評価メトリクスの設定][1]に従います。

## 関連資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/feature_flags/guide/server_flag_evaluation_metrics/
[2]: /ja/feature_flags/client/
[3]: /ja/feature_flags/server/