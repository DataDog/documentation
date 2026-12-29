---
description: 強化された Lambda メトリクス、トレース、ログを使用してサーバーレスアプリケーションを監視し、パフォーマンスやエラーのトラブルシューティングを行います。
further_reading:
- link: agent/
  tag: ドキュメント
  text: Datadog Agent
- link: https://dtdg.co/fe
  tag: 基盤の有効化
  text: サーバーレスモニタリングの詳細を学ぶインタラクティブなセッション
title: AWS Lambda サーバーレスモニタリングの開始方法
---
## 概要 {#overview}

_サーバーレス_とは、開発者がインフラストラクチャを自ら管理するのではなく、クラウドプロバイダーを使用してアプリケーションやサービスを構築および実行するモデルです。Datadog [Serverless Monitoring][1] は、サーバーレスインフラストラクチャからメトリクス、ログ、トレースを収集し、アプリケーションの健全性とパフォーマンスを監視できるようにします。

このガイドでは、使い慣れたプログラミング言語と Infrastructure as Code (IaC) ツールを使用して起動できる、サーバーレスの [サンプルアプリ][2] を使用します。このアプリには、Serverless Monitoring が事前設定されています。このガイドに従って、サンプルアプリの問題をトラブルシューティングする方法と、Serverless Monitoring によってどのような可視性が得られるかを確認します。

### サンプルアプリのデプロイ {#deploy-the-sample-app}

1. [サンプルアプリ][3] リポジトリをローカルマシンにクローンします。
2. 任意のランタイムと IaC ツールを選択し、リンク先にあるそれぞれのデプロイ手順に従います。
3. [Datadog API キー][4] と [Datadog サイト][5] を確認します ({{< region-param key="dd_site" code="true" >}}).次のステップでこれらが必要になります。
4. ランタイムと IaC ツールに固有の手順に従って、サンプルアプリケーションをデプロイします。
5. デプロイが完了したら、リポジトリのルートにある Postman コレクションを使用するか、[負荷テスト][6] を実行します。

[Serverless View でサンプルアプリの関数を確認][7] できます。

{{< img src="getting_started/serverless/serverless_view_2024_2.png" alt="Serverless Monitoring: Serverless View (エクスプローラーページ)" style="width:80%;">}}

## Serverless View {#serverless-view}

Serverless View には、AWS 環境内のすべてのサーバーレスリソースからのテレメトリが表示されます。このページは、アプリケーションの監視、デバッグ、最適化を開始する際の起点として利用できます。

Serverless View は、リソースを `SERVICE_NAME` ごとにグループ化します。関数を少なくとも 1 回呼び出していれば、個々のバックエンドサービスごとに個別のサービスグループが表示されます。

{{< img src="getting_started/serverless/functions_view_2.png" alt="2 つの関数のクローズアップ" style="width:80%;">}}

### Serverless Insights {#serverless-insights}
Serverless View では、一番右の列の見出しは {{< ui >}}Insights{{< /ui >}} です。Datadog は、[エラー率の高さ][8] や [実行時間の長さ][9] など、サーバーレスアプリケーションにおける潜在的な問題を自動的に強調表示し、これらの問題は {{< ui >}}Insights{{< /ui >}} 列に表示されます。

サーバーレスサンプルアプリケーションについて、Datadog はおそらく [コールドスタート][10] を検出しています。コールドスタートは、サーバーレスアプリケーションへのトラフィックが急増したときに発生します。これは、関数が以前は比較的一定数のリクエストを受けていたのに突然増加し始めた場合や、今回のように、関数が以前は非アクティブで初めて呼び出された場合に発生する可能性があります。

## エラーの調査 {#investigate-errors}

サンプルアプリケーションは定期的にエラーを生成し、応答が遅くなっています。これが原因で、製品価格設定サービスで Lambda のタイムアウトが発生します。

{{< img src="getting_started/serverless/dd_serverless_view_error_2.png" alt="2 つの関数のクローズアップ" style="width:80%;">}}

`product-pricing-service` の下にある両方のサービスにエラーがあることに注目してください。上部にある {{< ui >}}Issues & Insights{{< /ui >}} セクションでも、いずれかのサービスでタイムアウトの問題が発生していることが確認できます。

{{< img src="getting_started/serverless/insights_and_issues.png" alt="Serverless View におけるインサイトと問題の表示" style="width:80%;">}}

## 関数の詳細 {#function-details}
関数をクリックすると、呼び出しや最近のデプロイに関する詳細を確認できます。

{{< img src="getting_started/serverless/details_error_2.png" alt="2 つの関数のクローズアップ" style="width:80%;">}}

上記のように、詳細ビューには 3 つのグラフが含まれています。これらは利用可能な任意のメトリクスを表示するように設定できますが、デフォルトでは、呼び出し、エラー、実行時間という 3 つの [拡張 Lambda メトリクス][11] が表示されます。

Datadog は、低レイテンシ、数秒単位の粒度、コールドスタートやカスタムタグの詳細なメタデータを備えた拡張 Lambda メトリクスをすぐに生成します。デフォルトの [拡張 Lambda メトリクスダッシュボード][12] を表示することもできます。


### 呼び出し {#invocations}
{{< ui >}}Invocations{{< /ui >}} タブには、関数の最新の呼び出しが表示されます。

各呼び出しはトレースに関連付けられています。{{< ui >}}Open Trace{{< /ui >}} をクリックすると、各呼び出しのトレースが表示されます。

{{< img src="getting_started/serverless/dd_flame_graph_2.png" alt="2 つの関数のクローズアップ" style="width:80%;">}}

{{< ui >}}Flame Chart{{< /ui >}} タブには、実行時間全体に占める割合が最も高かったサービスなど、この呼び出しの実行中に何が起きたかが正確に表示されます。フレームチャートには、APIGateway から `create-product-function` を経由するリクエストの流れが表示されます。

ズームアウトすると、すべてのダウンストリームサービスを通じたエンドツーエンドのトレース全体も確認できます。

{{< img src="getting_started/serverless/trace_map_2.png" alt="2 つの関数のクローズアップ" style="width:80%;">}}

{{< ui >}}Trace Map{{< /ui >}} タブは、サービスのフローとそれらがどのように相互接続されているかを可視化します。

エラーを含むトレースを表示している場合、詳細トレースビューの下半分にエラーの詳細が表示されます: 

```
Error: Failure generating prices
  at PricingService.calculate (/var/task/index.js:94382:13)
  at ProductUpdatedEventHandler.handle (/var/task/index.js:95826:51)
  at handler (/var/task/index.js:95854:34)
```

その下で、Lambda のリクエストおよびレスポンスのペイロードを確認することもできます。Datadog は、すべての Lambda 呼び出しのイベントペイロードを収集します。

### ログ {#logs}

サーバーレスサンプルアプリでは、デフォルトでログが有効になっています。各関数のログは、その {{< ui >}}Logs{{< /ui >}} タブで確認できます。

{{< img src="getting_started/serverless/dd_logs_view_2.png" alt="2 つの関数のクローズアップ" style="width:80%;">}}

これらのログをフィルタリングしてエラーのみを表示したり、[Log Explorer][13] で表示したりできます。


[1]: /ja/serverless
[2]: https://github.com/DataDog/serverless-sample-app
[3]: https://github.com/DataDog/serverless-sample-app?tab=readme-ov-file#implementations
[4]: https://app.datadoghq.com/organization-settings/api-keys
[5]: https://docs.datadoghq.com/ja/getting_started/site
[6]: https://github.com/DataDog/serverless-sample-app/tree/main?tab=readme-ov-file#load-tests
[7]: https://app.datadoghq.com/functions?cloud=aws&text_search=product
[8]: https://docs.datadoghq.com/ja/serverless/guide/insights/#high-errors
[9]: https://docs.datadoghq.com/ja/serverless/guide/insights/#high-duration
[10]: https://docs.datadoghq.com/ja/serverless/guide/insights/#cold-starts
[11]: https://docs.datadoghq.com/ja/serverless/enhanced_lambda_metrics
[12]: https://app.datadoghq.com/screen/integration/30306?_gl=1*19700i3*_ga*OTk0Mjg4Njg4LjE2NDIwOTM2OTY.*_ga_KN80RDFSQK*MTY0OTI3NzAyMC4xNTAuMS4xNjQ5MjgzMjI1LjA.
[13]: https://docs.datadoghq.com/ja/logs/explorer/