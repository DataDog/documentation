---
further_reading:
- link: /integrations/azure_app_services/
  tag: ドキュメント
  text: Azure App Service
- link: /integrations/azure_app_service_environment/
  tag: ドキュメント
  text: Azure App Service Environment
title: serverless-init を使用した Azure App Service のインスツルメンテーション - Linux コンテナ
---
## 概要 {#overview}

<div class="alert alert-info">サイドカーを使用して Azure App Service コンテナをインスツルメントするには(推奨)、<a href="/serverless/azure_app_services/azure_app_services_container">Azure App Service のインスツルメンテーション</a>を参照します。</div>

このインスツルメンテーション手法は `serverless-init` を使用し、コンテナ化された Linux Azure App Service ワークロードに以下の追加監視機能を提供します。

- 自動インスツルメンテーションによる完全な分散 APM トレーシング。
- 関連する Azure App Service のメトリクスとメタデータを表示する、カスタマイズされた APM サービスとトレースビュー。
- スパンをカスタマイズするための手動 APM インスツルメンテーションのサポート。
- `Trace_ID`アプリケーションログへのインジェクション。
- DogStatsD を使用したカスタムメトリクスの送信のサポート。
- [拡張メトリクス][18]は `azure.app_services.enhanced.*` 名前空間で区別されます。

### 前提条件 {#prerequisites}

[Datadog API キー][6]を所有し、[Datadog SDK でサポートされている][2]プログラミング言語を使用していることを確認してください。

## アプリケーションのインスツルメンテーション {#instrument-your-application}

### Dockerfile {#dockerfile}

Datadog は、serverless-init コンテナイメージの新しいリリースを Azure Container Registry (ACR) に公開しています。Azure ワークロードには ACR を使用します。Docker Hubはフォールバックとして利用できます。

| レジストリ | イメージ |
| ---- | ---- |
| Azure Container Registry (推奨) | `datadoghq.azurecr.io/serverless-init` |
| Docker Hub (フォールバック) | `datadog/serverless-init` |

イメージにはセマンティックバージョニングに基づいてタグが付けられ、新しいバージョンごとに以下の 3 つの関連タグが割り当てられます。

* `1`、`1-alpine`: 破壊的変更なしで最新のマイナーリリースを追跡する場合に使用します。
* `1.x.x`、`1.x.x-alpine`: ライブラリの特定のバージョンに固定する場合に使用します。
* `latest`、`latest-alpine`: 破壊的変更が含まれる可能性のある最新のバージョンリリースを追跡する場合に使用します。

{{< programming-lang-wrapper langs="nodejs,python,java,go,dotnet,ruby,php" >}}
{{< programming-lang lang="nodejs" >}}

{{% svl-init-nodejs %}}

{{< /programming-lang >}}
{{< programming-lang lang="python" >}}

{{% svl-init-python %}}

{{< /programming-lang >}}
{{< programming-lang lang="java" >}}

{{% svl-init-java %}}

{{< /programming-lang >}}
{{< programming-lang lang="go" >}}

{{% svl-init-go %}}

{{< /programming-lang >}}
{{< programming-lang lang="dotnet" >}}

{{% svl-init-dotnet %}}

{{< /programming-lang >}}
{{< programming-lang lang="ruby" >}}

{{% svl-init-ruby %}}

{{< /programming-lang >}}
{{< programming-lang lang="php" >}}

{{% svl-init-php %}}

{{< /programming-lang >}}
{{< /programming-lang-wrapper >}}

### 2. アプリケーションの構成 {#2-configure-your-application}

コンテナをビルドしてレジストリにプッシュしたら、最後に Datadog Agent に必要な環境変数を設定します:
- `DD_API_KEY`: Datadog アカウントへのデータ送信に使用する Datadog API キー。プライバシーと安全のため、[Azure Secret][7]として構成します。
- `DD_SITE`: Datadog のエンドポイントとウェブサイト。このページの右側でサイトを選択します。お客様のサイト:{{< region-param key="dd_site" code="true" >}}.
- `DD_TRACE_ENABLED`: トレースを有効にするには `true` に設定します。

その他の環境変数とその機能については、[追加設定](#additional-configurations)を参照してください。

### 3. 結果 {#3-results}

デプロイが完了すると、メトリクスとトレースが Datadog に送信されます。Datadog で {{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Serverless{{< /ui >}} に移動し、サーバーレスのメトリクスとトレースを確認します。

## デプロイ {#deployment}

{{% aas-workflow-linux %}}

## 追加設定 {#additional-configurations}

- **高度なトレーシング:** Datadog Agent は、一般的なフレームワーク向けに基本的なトレーシングをすでに提供しています。詳細については、[高度なトレーシングガイド][2]に従ってください。

- **ログ:** [Azure インテグレーション][1]を使用している場合、ログはすでに収集されています。または、`DD_LOGS_ENABLED` 環境変数を `true` に設定して、サーバーレスインスツルメンテーションを通じてアプリケーションログを直接キャプチャすることもできます。

- **カスタムメトリクス:** [DogStatsD クライアント][3]を使用してカスタムメトリクスを送信できます。Cloud Run やその他のサーバーレスアプリケーションを監視するには、[ディストリビューション][8]メトリクスを使用します。ディストリビューションは、デフォルトで `avg`、`sum`、`max`、`min`、および `count` の集計を提供します。{{< ui >}}Metrics Catalog{{< /ui >}} ページでは、パーセンタイル集計 (p50、p75、p90、p95、p99) を有効にしたり、タグを管理したりできます。ゲージメトリクスタイプでディストリビューションを監視するには、[時間および空間集計][9]の両方に `avg` を使用します。カウントメトリクスタイプでディストリビューションを監視するには、時間および空間集計の両方に `sum` を使用します。

- **トレースサンプリング:**   サーバーレスアプリケーションの APM でトレースされるリクエストのサンプリングレートを管理するには、関数の DD_TRACE_SAMPLE_RATE 環境変数を 0.000 (Container App のリクエストをトレースしない) から 1.000 (Container App のすべてのリクエストをトレースする) までの値に設定します。

メトリクスはアプリケーションのトラフィックの 100% に基づいて計算され、サンプリング設定に関係なく正確なままです。

### 環境変数 {#environment-variables}

| 変数 | 説明 |
| -------- | ----------- |
|`DD_API_KEY`| [Datadog API キー][6] - **必須**|
| `DD_SITE` | [Datadog サイト][4] - **必須** |
| `DD_LOGS_ENABLED` | true に設定すると、ログ (stdout および stderr) が Datadog に送信されます。デフォルトは false です。|
| `DD_LOGS_INJECTION`| [Java][10]、[Node.js][11]、[.NET][12]、[PHP][13] でサポートされているロガーのすべてのログにトレースデータを追加します。[Python][14]、[Go][15]、[Ruby][16] の追加ドキュメントを参照します。|
| `DD_TRACE_SAMPLE_RATE`|  トレースインジェストのサンプルレートを `0.0` から `1.0` の間で制御します。|
| `DD_SERVICE`      | [統合サービスタグ付け][5]をご覧ください。                                      |
| `DD_VERSION`      | [統合サービスタグ付け][5]をご覧ください。                                      |
| `DD_ENV`          | [統合サービスタグ付け][5]をご覧ください。                                      |
| `DD_SOURCE`       | [統合サービスタグ付け][5]をご覧ください。                                      |
| `DD_TAGS`         | [統合サービスタグ付け][5]をご覧ください。                                      |

## トラブルシューティング {#troubleshooting}

トレースやカスタムメトリクスデータを期待どおりに受信できない場合は、{{< ui >}}App Service logs{{< /ui >}} を有効にしてデバッグログを取得します。

{{< img src="serverless/azure_app_service/app-service-logs.png" style="width:100%;" >}}

{{< ui >}}Log stream{{< /ui >}} の内容を [Datadog サポート][17]と共有してください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ja/integrations/azure/#log-collection
[2]: /ja/tracing/trace_collection/library_config
[3]: /ja/metrics/custom_metrics/dogstatsd_metrics_submission/
[4]: /ja/getting_started/site/
[5]: /ja/getting_started/tagging/unified_service_tagging/
[6]: /ja/account_management/api-app-keys/
[7]: https://learn.microsoft.com/en-us/azure/container-apps/manage-secrets
[8]: /ja/metrics/distributions/
[9]: /ja/metrics/#time-and-space-aggregation
[10]: /ja/tracing/other_telemetry/connect_logs_and_traces/java/?tab=log4j2
[11]: /ja/tracing/other_telemetry/connect_logs_and_traces/nodejs
[12]: /ja/tracing/other_telemetry/connect_logs_and_traces/dotnet?tab=serilog
[13]: /ja/tracing/other_telemetry/connect_logs_and_traces/php
[14]: /ja/tracing/other_telemetry/connect_logs_and_traces/python
[15]: /ja/tracing/other_telemetry/connect_logs_and_traces/go
[16]: /ja/tracing/other_telemetry/connect_logs_and_traces/ruby
[17]: /ja/help
[18]: /ja/integrations/azure-app-services/#metrics